// Modified by caiqy: selectively integrated upstream v0.20.0 compatibility and roster controls; no PTC or new presets.
/**
 * The `use_agent` tool: delegates to a locally-defined custom agent by name.
 *
 * The roster (available agent names + sanitized descriptions) is read once at
 * tool-definition time so the tool's static description lets the main
 * conversation model pick an agent by name. At execute time the target
 * `<agents-dir>/<name>.md` is re-read, its frontmatter `model` (a
 * `provider/model` route) is split into `agentOptions`, and its body is
 * passed as the child's `persona`. The effective model/thinking are the
 * COMPOSED runtime (see ./profile-resolution.ts): the frontmatter is the
 * baseline, and a workspace profile pin may override it per agent. The
 * delegation runs through the already-assembled `spawn` subagent provider
 * (same single-instance realm dsh uses), so the child is a real dsh
 * subagent with its own system prompt.
 *
 * When the same agent was already run in this conversation and that run was
 * interrupted (error, cancellation, crash, token limit), the tool instead
 * resumes the persisted child session and continues it from its partial work
 * (see `./resume.ts`), unless the caller passes `fresh: true`.
 *
 * @module dsh-subagent-registry/tool-run-agent
 */

import { readFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { join } from 'node:path'
import { defineTool } from '@deepseek-ai/dsh-tools'
import type { Context } from '@deepseek-ai/cordis'
// Type-only (erased at emit): alpha.3 moved JsonValue out of dsh-session to
// dsh-util-values — the same module dsh-tools itself sources it from.
import type { JsonValue } from '@deepseek-ai/dsh-util-values'
import type { ContentBlock, ReasoningEffortId } from '@deepseek-ai/dsh-llm'
import type { Agent } from '@deepseek-ai/dsh-agent'
import { resolveChildDepth, finalAssistantOutput, type SubagentResult, type SubagentStartRequest, type SubagentActivation, type SubagentActivationSpec } from '@deepseek-ai/dsh-subagent'
import type { SessionId } from '@deepseek-ai/dsh-session'

import { createLegacyDescendantJoin, drainRunDescendants, legacySubagents, rc2ChildSurface, reserveChildComposition, releaseChildComposition, type ChildComposition, type DispatchRequest } from './host-compat.ts'
import { expandHome, listAgentFiles, parseAgentMarkdown, type AgentFile, type ThinkingLevel } from './agents-dir.ts'
import { lstatSync } from 'node:fs'
import { validateId } from './preset-store.ts'
import { prepareRole } from './binding.ts'
import { prepareLedger, begin, finish, owned, lookup, verifyBinding, updateRun } from './run-ledger.ts'
import { runOwner } from './workspace-scope.ts'
import { checkRoute } from './route-check.ts'
import { guardFailure, type GuardPlan } from './guard.ts'
import { teamTaskParameters, withTeamTask } from './team.ts'
import { decideBackgroundMode } from './interactive.ts'
import { boundedOutput, failureText, textOf } from './run-output.ts'
export { boundedOutput, stopReasonError, textOf } from './run-output.ts'
type VolatileRef<T> = { get(): T }
import {
  buildContinuationPrompt,
  decideResume,
  driveResumedRun,
  findResumableRun,
  foregroundLabel,
  accountingTurnEnd,
  readStoredEvents,
  toStopReason,
  type ResumeMode,
} from './resume.ts'

/**
 * The `disabledAgents` config value in either shape it arrives in: the live
 * volatile reference the loader hands `apply` (hot-swapped on a settings
 * write), or a plain array (tests, hand-built configs). Absent = nothing
 * disabled.
 */
export type DisabledAgentsInput = VolatileRef<readonly string[]> | readonly string[] | undefined

/** Read the current disabled-agent list out of either input shape. */
export function currentDisabledAgents(input: DisabledAgentsInput): readonly string[] {
  if (input === undefined) return []
  const ref = input as VolatileRef<readonly string[]>
  if (typeof ref.get === 'function') return ref.get() ?? []
  return input as readonly string[]
}

/** Whether one agent name is toggled off through the `disabledAgents` key. */
export function isAgentDisabled(name: string, input: DisabledAgentsInput): boolean {
  return currentDisabledAgents(input).includes(name)
}

/** The writable knob surface for this plugin (a subset of the Config schema). */
export interface RunAgentConfig {
  agentsDir: string
  provider: string
  toolName: string
  /**
   * When `use_agent` continues a prior interrupted run of the same agent:
   * `auto` (default) resumes whenever one exists, `opt-in` only when the
   * caller passes `resume: true`, `off` never (an explicit `resume: true`
   * still overrides the deployment default).
   */
  resume?: ResumeMode
  /**
   * Optional explicit deny list installed on a `deep: 0` (leaf) agent's child.
   * An empty/absent list means the computed default: every agent-spawning tool
   * in the dsh base distribution plus this plugin's own `toolName` (so a
   * customized tool name is still denied). A non-empty list replaces the
   * default entirely — the caller then owns it, including our tool name.
   */
  leafDenyTools?: readonly string[]
  /**
   * The follow-up tool's registered name (`ask_agent` by default), referenced
   * in the background dispatch's guidance text. Informational only.
   */
  askToolName?: string
  /**
   * Agent names excluded from the roster (`disabledAgents` config key, the
   * `/registry-config` command's toggle). A pure configuration filter: a disabled
   * agent's `<name>.md` stays on disk untouched — it just disappears from the
   * tool description roster, and an execute-time re-check refuses to run it
   * even when the model names it directly.
   */
  disabledAgents?: DisabledAgentsInput
}

/**
 * Every tool in the stock dsh base distribution that can start agents,
 * excluding this plugin's own configurable `use_agent` tool name (registered
 * separately through `RunAgentConfig.toolName`). `dsh-tool-workflow` fans work
 * out across many subagents and `dsh-tool-ralph` starts a fresh child every
 * round, so both are agent-spawning even though they are not `subagent`-named;
 * `send_message`/`interrupt_agent`/`list_agents` only address already-running
 * children, so a leaf cannot abuse them to spawn and they stay visible.
 */
export const SPAWN_TOOL_NAMES = [
  // dsh-base patch: dsh-tool-subagent registered twice with these toolNames.
  'subagent',
  'subagent_fork',
  // dsh-base patch: dsh-tool-workflow (toolName default 'workflow', spawn).
  'workflow',
  // dsh-base patch: dsh-tool-ralph (fixed tool name 'ralph', fresh children).
  'ralph',
] as const

/**
 * The deny list installed on a `deep: 0` (leaf) agent's child, both at fresh
 * dispatch and again at resume: an explicit non-empty `leafDenyTools` replaces
 * the default (every agent-spawning tool in the dsh base distribution plus
 * this plugin's own `toolName`).
 *
 * `hostKnown` is the optional registered tool-name snapshot. The DEFAULT list is intersected
 * with it. The stock spawn-tool names are a static enumeration over a
 * distribution whose composition moves — dsh 0.1.7-rc.1 stopped registering
 * `dsh-tool-ralph` while its `tools.restrict()` became fail-fast on unknown
 * names, so passing a stale default verbatim aborts the whole spawn. An
 * explicit `leafDenyTools` is NOT intersected: the caller owns that list and
 * the host's strict validation is the right feedback for a stale entry.
 */
export function leafDenyList(
  toolName: string,
  leafDenyTools?: readonly string[],
  hostKnown?: ReadonlySet<string>,
): readonly string[] {
  if (leafDenyTools !== undefined && leafDenyTools.length > 0) return leafDenyTools
  const defaults = [...SPAWN_TOOL_NAMES, toolName]
  return hostKnown ? defaults.filter(name => hostKnown.has(name)) : defaults
}

/**
 * Sanitize a frontmatter `description` into clean display prose:
 * 1. drop the leading run of backslashes left by an escaped-quote residue
 *    (`\\\\"…"`), 2. peel one pair of surrounding quotes, 3. drop any stray
 *    backslashes, 4. drop a `>` wedged between two CJK characters (markdown
 *    blockquote artifact, e.g. `稳>定性`), 5. collapse whitespace.
 */
export function sanitizeDescription(raw: string): string {
  let s = raw ?? ''
  s = s.replace(/^\\+/, '')
  s = s.trim()
  if (s.length >= 2) {
    const first = s[0]
    const last = s[s.length - 1]
    if ((first === '"' && last === '"') || (first === "'" && last === "'")) s = s.slice(1, -1)
  }
  s = s.replace(/\\/g, '')
  s = s.replace(/([\u4e00-\u9fff]|[\u3400-\u4dbf])>([\u4e00-\u9fff]|[\u3400-\u4dbf])/g, '$1$2')
  s = s.replace(/\s+/g, ' ').trim()
  return s
}

/** One roster entry for the tool description. */
interface Roster {
  rosterText: string
  nameList: string
}

/**
 * Build the static roster (agents already sorted by listAgentFiles).
 * `disabledAgents` names are excluded entirely — the toggle is a roster
 * filter, never a file operation (see {@link RunAgentConfig.disabledAgents}).
 */
function buildRoster(dir: string, disabledAgents?: DisabledAgentsInput): Roster {
  const { agents, broken } = listAgentFiles(dir)
  const lines = agents
    .filter((agent) => !isAgentDisabled(agent.meta.name, disabledAgents))
    .map((agent) => {
      const label = agent.meta.displayName !== undefined
        ? `${agent.meta.name} (${agent.meta.displayName})`
        : agent.meta.name
      return `- ${label}: ${sanitizeDescription(agent.meta.description ?? '')}`
    })
  const nameList = agents
    .filter((agent) => !isAgentDisabled(agent.meta.name, disabledAgents))
    .map((agent) => agent.meta.name)
    .join(', ')
  if (broken.length > 0) {
    lines.push(`- (unparsable agents excluded: ${broken.map((b) => b.path).join(', ')})`)
  }
  const clip = (value: string) => value.length <= 2048 ? value : value.slice(0, 2000) + '… (roster truncated)'
  return { rosterText: clip(lines.join('\n')), nameList: clip(nameList) }
}

/**
 * Split a dsh model route (`provider/model`) into `agentOptions`. Tolerant of
 * suffixes and unusual shapes (e.g. `deepseek-v4-flash（正式版）`): the first
 * slash splits provider from model and trailing parenthetical notes are kept
 * in the model string. A value without a slash yields provider-only routing.
 */
export function splitModel(model: string): { provider?: string; model?: string } {
  const value = model?.trim() ?? ''
  if (value === '') return {}
  const slash = value.indexOf('/')
  if (slash < 0) return { provider: value }
  return {
    provider: value.slice(0, slash).trim(),
    model: value.slice(slash + 1).trim(),
  }
}

/** Inputs of the request builder, factored apart from the tool's execute closure. */
export interface BuildStartRequestInput {
  agentName: string
  prompt: string
  /** The delegating agent; only its delegation depth is read. */
  parent: { options: { subagentDepth?: number }; session: { header: { delegationDepth?: number } } }
  /** The agent file body, passed through verbatim as the child's persona. */
  persona: string
  /** The parsed frontmatter `deep` (default 1); 0 = leaf. */
  deep: number
  /** This plugin's registered tool name (denied on leaves). */
  toolName: string
  /** Optional explicit replacement for the default leaf deny list. */
  leafDenyTools?: readonly string[]
  /**
   * The host's registered global tool names, used to
   * intersect the DEFAULT leaf deny list — see `leafDenyList`.
   */
  hostKnownTools?: ReadonlySet<string>
  /** Optional dsh `provider/model` route from the agent frontmatter. */
  model?: string
  /** Optional display name used as the running child's display label (falls back to agentName). */
  displayName?: string
  /**
   * Optional frontmatter `thinking` level of the agent, projected verbatim
   * into `SubagentStartRequest.agentOptions.reasoningEffort` — the host's
   * native carrier (requires the provider's `agentOptions` capability, which
   * the in-process `spawn` provider declares; the start service rejects
   * loudly on a provider without it instead of dropping the value).
   */
  thinking?: ThinkingLevel
}

/**
 * Legacy relative-depth request builder. Dispatch replaces maxDepth and toolFilter with planGuard.
 *
 * - `deep === 0` (leaf): the child must run but must not start any subagent.
 *   `maxDepth` is OMITTED (an absolute `maxDepth: 0` would fail the child's
 *   own start — `resolveChildDepth` rejects child depth 1 > 0), and a
 *   `toolFilter` deny list removes every agent-spawning tool from the child's
 *   registry (the in-process driver applies it as a scoped `tools.restrict()`
 *   in the creation window, so the tools vanish from the prompt AND refuse to
 *   execute). The child keeps its full non-spawn tool set.
 *
 * - `deep >= 1` (default 1): the child may start subagents. No `toolFilter`;
 *   `maxDepth` is set to the child's own absolute depth plus `deep`, a
 *   relative budget that can never reject the start (`childDepth <=
 *   childDepth + deep` always holds), while keeping the "deep = generations
 *   of spawns" reading: a `deep: 1` agent's children may themselves sit one
 *   level deeper before their own per-request caps take over as the
 *   recursion backstop. The host's native default — `3` in dsh ≤ 0.1.5,
 *   lowered to `1` from 0.1.6-alpha.1 (upstream B-04) — is never binding
 *   here, since this plugin always passes an explicit `maxDepth`.
 */
export function buildStartRequest(input: BuildStartRequestInput): Omit<SubagentStartRequest, 'signal'> & ChildComposition {
  const { agentName, prompt, parent, persona, deep, toolName, leafDenyTools, hostKnownTools, model, displayName, thinking } = input
  // The child's absolute delegation depth, computed by the same authoritative
  // resolver the in-process driver uses (parent depth + 1, monotone floor).
  const childDepth = resolveChildDepth(
    parent as Parameters<typeof resolveChildDepth>[0],
    undefined,
  )
  const modelOptions = model !== undefined ? splitModel(model) : {}
  // TODO(alpha): expose a frontmatter `maxTokens` → `agentOptions.maxTokens`
  //   (native since v0.1.2-alpha) alongside model/thinking.
  const routeOptions: { provider?: string; model?: string; reasoningEffort?: ReasoningEffortId } = {
    ...modelOptions,
    ...(thinking !== undefined ? { reasoningEffort: thinking as ReasoningEffortId } : {}),
  }
  // The inline `persona`/`toolFilter` composition is read by the 0.2.0 line's
  // start request; the 0.2.1 line's dispatch strips it back off and reserves
  // it out-of-band (see `activateWithReservedComposition`).
  const request: Omit<SubagentStartRequest, 'signal'> & ChildComposition = {
    label: displayName ?? agentName,
    prompt: [{ type: 'text', text: prompt }],
    parent: parent as Parameters<typeof resolveChildDepth>[0],
    persona,
    ...(deep === 0
      ? {
          // Leaf: strip every spawn capability; no maxDepth at all.
          toolFilter: {
            deny: [...leafDenyList(toolName, leafDenyTools, hostKnownTools)],
          },
        }
      : {
          // Relative depth budget: childDepth + deep, never a start blocker.
          maxDepth: childDepth + deep,
        }),
    ...(Object.keys(routeOptions).length > 0 ? { agentOptions: routeOptions } : {}),
  }
  return request
}

interface ForegroundRun {
  readonly childId: SessionId
  readonly result: Promise<SubagentResult>
  cancel?(): void
  dispose(): Promise<void>
}

/** Caller cancellation owns accepted foreground work until teardown finishes. */
async function settleForegroundRun(ctx: Context, run: ForegroundRun, agentName: string, signal: AbortSignal): Promise<readonly ContentBlock[]> {
  let disposal: Promise<void> | undefined
  const dispose = () => disposal ??= Promise.resolve().then(() => run.dispose())
  const onAbort = () => {
    if (run.cancel) run.cancel()
    else void dispose().catch(() => {})
  }
  signal.addEventListener('abort', onAbort, { once: true })
  if (signal.aborted) onAbort()
  const [execution] = await Promise.allSettled([
    run.result.then(async (result) => {
      if (result.stopReason !== 'completed') {
        let diagnostic = result.diagnostic
        if (!diagnostic && result.stopReason === 'error') {
          try {
            const events = await readStoredEvents(ctx, run.childId, { signal })
            const end = events && accountingTurnEnd(events)
            diagnostic = (end?.data as { reason?: { error?: { message?: string } } } | undefined)?.reason?.error?.message
          } catch {
            // Best-effort detail must not replace the original run failure.
          }
        }
        throw new Error(failureText(String(result.stopReason), `agent "${agentName}"`, run.childId, result.output, diagnostic))
      }
      return result.output
    }),
  ])
  signal.removeEventListener('abort', onAbort)
  const [released] = await Promise.allSettled([dispose()])
  if (execution.status === 'rejected') {
    if (released.status === 'rejected') throw new AggregateError(
      [execution.reason, released.reason],
      `subagent run failed: ${String(execution.reason)}; dispose failed: ${String(released.reason)}`,
    )
    throw execution.reason
  }
  if (released.status === 'rejected') throw released.reason
  return execution.value
}

/** rc.2's one-shot result precedes descendant settlement; read the live final suffix before release. */
async function startLegacyForeground(
  ctx: Context,
  provider: string,
  request: SubagentStartRequest & ChildComposition,
): Promise<ForegroundRun> {
  const join = createLegacyDescendantJoin(ctx, request.signal)
  try {
    const run = await legacySubagents(ctx).start(provider, request)
    const child = run.localAgent
    if (!child) {
      join.dispose()
      return { childId: run.id, result: run.result, dispose: () => run.dispose() }
    }
    let drain: Promise<void> | undefined
    const drainDescendants = () => drain ??= Promise.resolve().then(() => drainRunDescendants(ctx, child))
    const cancel = () => {
      child.cancel({ kind: 'parent' })
      void drainDescendants().catch(() => {})
    }
    // Keep diagnostics live: cancellation stops/drains now, but disposal waits for the result read.
    const result = run.result.then(async (early) => {
      try { await join.wait(child) } catch (error) {
        if (!request.signal.aborted) throw error
        await child.whenIdle()
      }
      const own = child.session.snapshotEvents(child.session.inheritedEventCount)
      const end = accountingTurnEnd(own)
      const reason = (end?.data as { reason?: { kind?: string; error?: { message?: string } } } | undefined)?.reason
      return {
        ...early,
        output: finalAssistantOutput(own) ?? [],
        stopReason: request.signal.aborted ? 'aborted' : toStopReason(reason?.kind),
        ...(reason?.error?.message ? { diagnostic: reason.error.message } : {}),
      }
    }).finally(() => join.dispose())
    return {
      childId: run.id,
      result,
      cancel,
      async dispose() {
        const [descendants] = await Promise.allSettled([drainDescendants()])
        const [released] = await Promise.allSettled([Promise.resolve().then(() => run.dispose())])
        const errors = [descendants, released].flatMap(r => r.status === 'rejected' ? [r.reason] : [])
        if (errors.length > 0) throw new AggregateError(errors, 'subagent cleanup failed: ' + errors.map(String).join('; '))
      },
    }
  } catch (error) {
    join.dispose()
    throw error
  }
}

/**
 * Start one fresh child on an activation host (the 0.2.1 line). The start
 * request no longer carries `persona`/`toolFilter` — the composition rides
 * out-of-band: the child's durable id is reserved up front, the inline fields
 * are parked under it (`reserveChildComposition`), and the id rides the spec;
 * the `subagent/start` listener (`installChildCompositionListener`) installs
 * them on the child scope at the start edge, before the first prompt is
 * queued. A dispatch that never reaches the start edge releases the
 * reservation.
 */
async function activateWithReservedComposition(
  ctx: Context,
  provider: string,
  label: string,
  request: DispatchRequest,
  signal: AbortSignal,
  delivery: 'parent' | 'caller',
  parent: Agent,
  guard: GuardPlan,
): Promise<SubagentActivation> {
  const childId = randomUUID() as SessionId
  reserveChildComposition(childId, parent.id, {
    persona: request.persona, guard,
    ...(request.toolFilter !== undefined ? { toolFilter: request.toolFilter } : {}),
  })
  try {
    // 0.2.2-rc.2 flattened `SubagentActivationSpec`: the start-request fields
    // ride the spec itself; pre-rc.2 lines read the nested `request`. The
    // dispatch object carries this plugin's `ChildComposition` extras either
    // way — every host generation ignores what it does not know — and the
    // reserved `childId` reaches the spec on both shapes. The cast is the
    // cross-generation wire contract, not a narrowing dodge.
    const spec = (rc2ChildSurface(ctx)
      ? { provider, label, childId, signal, delivery, ...request }
      : { provider, label, childId, signal, delivery, request }) as SubagentActivationSpec
    return await ctx.subagents.startActivation(spec)
  } catch (error) {
    releaseChildComposition(childId)
    throw error
  }
}

/** Read + parse one agent file, throwing a friendly, roster-aware error. */
export function loadAgent(dir: string, name: string, available: string[]): AgentFile {
  validateId(name)
  const target = join(dir, `${name}.md`)
  const stat = lstatSync(target, { throwIfNoEntry: false })
  if (stat && !stat.isFile()) throw new Error('Expected a regular role file')
  let text: string
  try {
    text = readFileSync(target, 'utf8')
  } catch {
    const hint = available.length > 0 ? `available agents: ${available.join(', ')}` : 'no agents defined in this directory'
    throw new Error(`unknown agent "${name}" — no ${name}.md in ${dir} (${hint})`)
  }
  const parsed = parseAgentMarkdown(text, target)
  if (!parsed.ok) {
    throw new Error(`agent "${name}": ${parsed.error}`)
  }
  if (parsed.agent.meta.name !== name) throw new Error('Role identity differs from file name')
  return parsed.agent
}

/** The cordis `ctx.tools.register`-ready definition for the `use_agent` tool. */
export function runAgentTool(ctx: Context, cfg: RunAgentConfig) {
  const dir = expandHome(cfg.agentsDir)
  // Roster snapshot for the static description: disabled agents are excluded
  // at build time (refreshRoster rebuilds the definition when the toggle
  // changes). The execute-time check below re-reads the live value, so a
  // hot-swap takes effect immediately even before the description refreshes.
  const { rosterText, nameList } = buildRoster(dir, cfg.disabledAgents)
  const description =
    `Call one of the locally-defined custom agents by name. These are your own ` +
    `custom sub-agents (defined in ${dir}/<name>.md); each runs as its own ` +
    `subagent with its own system prompt and returns its result. ` +
    `Pass the exact agent name and a self-contained prompt (the subagent does ` +
    `not see this conversation, so include everything it needs). ` +
    `If a previous run of the same agent in this conversation was interrupted ` +
    `(error, cancellation, crash, or token limit), the call automatically resumes ` +
    `it from its saved partial work instead of restarting; on a resume the prompt is ` +
    `only shown to the subagent as the reworded request (the original task is already ` +
    `in its context). Pass fresh=true to force a clean restart, or resume=true to ` +
    `require a resume.\n` +
    `Set background=true to start the agent as a durable background conversation ` +
    `instead: the call returns the subagent's id immediately, the agent keeps its ` +
    `session across turns. Keep the returned instance ID for follow-ups. The runtime reports settlement. Background dispatch always opens a new ` +
    `conversation and cannot be combined with resume=true.\n` +
    `Available agents:\n${rosterText}`

  return defineTool({
    name: cfg.toolName,
    description,
    parameters: {
      ...teamTaskParameters,
      deep: { type: 'integer', description: 'Optional nonnegative cap on further generations. Zero makes the child a leaf. Never raises the role or host limit.' },
      agent: {
        type: 'string',
        required: true,
        description: `The name of the local agent to run. One of: ${nameList}`,
      },
      prompt: {
        type: 'string',
        required: true,
        description: 'The complete, self-contained task for the selected agent.',
      },
      resume: {
        type: 'boolean',
        description:
          'Require continuing this agent\'s previous interrupted run from its saved partial work; fails if none exists. Mutually exclusive with fresh.',
      },
      fresh: {
        type: 'boolean',
        description: 'Force a clean start, ignoring any interrupted previous run of this agent.',
      },
      background: {
        type: 'boolean',
        description:
          'Start a durable conversation and return its instance ID immediately. Defaults to the role setting. Mutually exclusive with resume.',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          kind: { type: 'string', required: true },
          output: { type: 'array', required: true, items: { type: 'json' } },
          subagentId: { type: 'string' },
          subagentName: { type: 'string' },
          label: { type: 'string' },
        },
      },
      render: (_args, value) => [{ type: 'text', text: textOf(value.output) }],
    },
    isConcurrencySafe: args => args.team_task_id === undefined,
    async execute(args, exec) {
      const parent = exec.agent
      if (parent === undefined) {
        throw new Error(`${cfg.toolName} requires a calling agent (exec.agent was undefined)`)
      }

      if (args.resume === true && args.fresh === true) {
        throw new Error(`${cfg.toolName}: "resume" and "fresh" are mutually exclusive — pass at most one`)
      }

      // Re-check the toggle at execute time against the LIVE disabledAgents
      // value: the description's roster snapshot may lag a hot-swap, and a
      // model that hard-names a disabled agent must be refused here — the
      // file stays on disk, only the call is rejected.
      if (isAgentDisabled(args.agent, cfg.disabledAgents)) {
        throw new Error(
          `agent "${args.agent}" is disabled by the disabledAgents plugin config ` +
          `(roster toggle; the ${args.agent}.md file is untouched) — enable it via the /registry-config command ` +
          `or remove it from the disabledAgents list in the plugin entry config`,
        )
      }
      const step = (exec as { toolStep?: unknown }).toolStep
      const prepare = (deep?: number) => prepareRole(ctx, { ...cfg, agentsDir: dir }, parent, args.agent, step, deep)
      const role = prepare(args.deep)
      const { agent, runtime, guard, version } = role
      await checkRoute(ctx, runtime, exec.signal)
      prepareLedger(dir)
      const label = agent.meta.displayName ?? args.agent

      // Background dispatch: a durable continuable conversation on the same
      // provider (the alpha.4 interaction model). The call resolves at inbox
      // acceptance with the child's durable id instead of the run result;
      // follow-ups ride ask_agent / send_message and the runtime's settlement
      // notice reports how the conversation ended. The resume machinery stays
      // foreground-only: a background dispatch always opens the agent's NEW
      // conversation (foreground calls keep resuming interrupted one-shot
      // runs of the same agent).
      const wantsBackground = decideBackgroundMode(args.background, agent.meta.background)
      if (wantsBackground && args.resume === true) {
        throw new Error(
          `${cfg.toolName}: "background" and "resume" are mutually exclusive — a background dispatch always starts the agent's new conversation`,
        )
      }
      const { label: _label, ...base } = buildStartRequest({
        agentName: args.agent, prompt: args.prompt, parent, persona: agent.body, deep: agent.meta.deep,
        toolName: cfg.toolName, leafDenyTools: cfg.leafDenyTools, model: runtime.model,
        displayName: agent.meta.displayName, thinking: runtime.thinking as ThinkingLevel | undefined,
      })
      const request = { ...base, maxDepth: guard.maxDepth, toolFilter: guard.toolFilter }
      const dispatch = async () => {
        if (wantsBackground) {
          const owner = runOwner(ctx, parent)
          const activation = typeof ctx.subagents.startActivation === 'function'
            ? await activateWithReservedComposition(ctx, cfg.provider, label, request, exec.signal, 'parent', parent, guard)
            : await legacySubagents(ctx).startContinuable({
                provider: cfg.provider,
                label,
                request,
                signal: exec.signal,
              })
          const { childId } = activation
          let key: string
          try {
            key = begin(dir, owner, childId, args.agent, version, true, undefined, args.deep)
            role.attach(childId)
          } catch (cause) {
            throw new Error(`Already started ${childId}; cannot persist identity. Do not dispatch again.`, { cause })
          }
          if ('result' in activation) {
            void activation.result.then(
              value => finish(ctx, dir, childId, key, String(value.stopReason), value.output),
              () => finish(ctx, dir, childId, key, 'error'),
            ).catch(error => ctx.logger?.warn(String(error)))
          }
          const name = 'name' in activation && typeof activation.name === 'string' ? activation.name : undefined

          return {
            kind: 'agent-start' as const,
            subagentId: String(childId),
            ...(name ? { subagentName: name } : {}),
            label,
            output: [
              {
                type: 'text',
                text:
                  `Started background agent "${label}" (durable subagent id ${String(childId)}). ` +
                  `It is now working on the task in its own conversation, so continue your own work in parallel. ` +
                  `Instance reference: agent_id=${JSON.stringify(String(childId))}. ` +
                  (name ? `Delivery address: agent=${JSON.stringify(name)}. ` : '') +
                  `A runtime notice will report how this run settled.`,
              },
            ] as unknown as JsonValue[],
          }
        }

        // Resume decision: continue the parent's latest interrupted run of this
        // agent from its persisted partial log (see ./resume.ts). An explicit
        // resume=true overrides a deployment-level 'off'; everything else
        // follows the configured mode. Lookup is skipped entirely when it
        // cannot change the outcome.
        const configuredMode: ResumeMode = cfg.resume ?? 'auto'
        const effectiveMode: ResumeMode =
          configuredMode === 'off' && args.resume === true ? 'opt-in' : configuredMode
        const candidate =
          effectiveMode === 'off' || args.fresh === true
            ? undefined
            : await findResumableRun(ctx, parent, label, exec.signal, entry => {
                const binding = lookup(dir, String(entry.id))
                return binding ? !binding.background && binding.role === args.agent : undefined
              })
        const decision = decideResume(effectiveMode, {
          explicitResume: args.resume === true,
          explicitFresh: args.fresh === true,
          hasCandidate: candidate !== undefined,
        })
        if (decision === 'explicit-resume-unavailable') {
          throw new Error(
            `${cfg.toolName}: resume requested, but no interrupted prior run of agent "${args.agent}" was found for this conversation ` +
            `(a prior run only counts while its last turn ended abnormally) — call again without "resume" to start fresh`,
          )
        }

        if (decision === 'resume' && candidate !== undefined) {
          const id = candidate.childId
          const owner = runOwner(ctx, parent)
          const previous = owned(dir, owner, id)
          const restored = args.deep === undefined && previous.requestDeep !== undefined ? prepare(previous.requestDeep) : role
          const { guard, version, agent, runtime } = restored
          verifyBinding(previous, args.agent, version, false)
          const key = begin(dir, owner, id, args.agent, version, false, candidate.boundary ?? 0)
          restored.attach(id)
          const modelOptions = splitModel(runtime.model ?? '')
          const resumeOptions = {
            ...modelOptions,
            ...(runtime.thinking !== undefined
              ? { reasoningEffort: runtime.thinking as ReasoningEffortId }
              : {}),
          }
          const resumed = await driveResumedRun({
              ctx,
              parent,
              childId: candidate.childId,
              persona: agent.body,
              toolFilter: guard.toolFilter, guard,
              agentOptions: Object.keys(resumeOptions).length > 0 ? resumeOptions : undefined,
              continuationPrompt: buildContinuationPrompt(candidate.classification.endedAs, args.prompt),
              noticeSummary: `resume interrupted "${args.agent}" subagent run`,
              signal: exec.signal,
          }).catch(async error => {
            await finish(ctx, dir, id, key, 'error')
            throw error
          })
          await finish(ctx, dir, id, key, resumed.stopReason, resumed.output)
          if (guardFailure(guard)) throw new Error(guardFailure(guard))
          if (resumed.stopReason !== 'completed') {
            throw new Error(failureText(resumed.stopReason, `agent "${args.agent}", resumed from interrupted run`,
              id, resumed.output, resumed.diagnostic))
          }
          const provenance =
            `Resumed from the interrupted prior run of agent "${args.agent}" ` +
            `(session ${String(candidate.childId)}; ${candidate.classification.endedAs}); ` +
            `the subagent kept its earlier partial work and continued from there.`
          return {
            kind: 'agent-result' as const, subagentId: String(id),
            output: [{ type: 'text', text: provenance }, ...boundedOutput(resumed.output, id)] as unknown as JsonValue[],
          }
        }

        const owner = runOwner(ctx, parent)
        const signal = exec.signal
        const run = typeof ctx.subagents.startActivation === 'function'
          ? await activateWithReservedComposition(ctx, cfg.provider, foregroundLabel(label), request, signal, 'caller', parent, guard)
          : await startLegacyForeground(ctx, cfg.provider, { ...request, label, signal })
        const id = run.childId
        let key: string
        try {
          key = begin(dir, owner, id, args.agent, version, false, undefined, args.deep)
          role.attach(id)
        } catch (cause) {
          await run.dispose()
          throw new Error(`Started ${id} but could not save its identity; do not repeat`, { cause })
        }
        const settled = run.result.then(r => String(r.stopReason), () => 'error')
        const output = await settleForegroundRun(ctx, run, args.agent, signal).catch(async error => {
          const reason = await settled
          await finish(ctx, dir, id, key, reason === 'completed' ? 'error' : reason)
          if (guardFailure(guard)) throw new Error(guardFailure(guard), { cause: error })
          throw error
        })
        await finish(ctx, dir, id, key, 'completed', output)
        if (guardFailure(guard)) throw new Error(guardFailure(guard))
        return { kind: 'agent-result' as const, subagentId: String(id), output: boundedOutput(output, id) }
      }
      const result = await withTeamTask(ctx, args, exec, dispatch, (id, team) => updateRun(dir, id, { team }))
      if (guard.opaquePTC) result.output.push({ type: 'text', text: 'Parent PTC bindings are opaque; this role ran without tools.' })
      return result
    },
  })
}
