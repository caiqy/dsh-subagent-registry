import type { Context } from '@deepseek-ai/cordis'
import type { ToolDefinition } from '@deepseek-ai/dsh-tools'
import type {} from '@deepseek-ai/dsh-system-prompt'
import type { RegistryPolicy } from './policy.ts'
import { canUseTeamBoard } from './team.ts'
import { programView } from './program-tools.ts'
import type { Agent } from '@deepseek-ai/dsh-agent'

// Match only the host's generated delegation section, not arbitrary persona text.
const HOST_GUIDANCE = /^Start independent (?:delegations with (`[^`\r\n]+`(?: or `[^`\r\n]+`)*)|([^`\s]+) delegations) together in one assistant message and continue useful work while they run\.(?=$| The concurrency limit of all the subagents is \d+\.)/

function hostDelegationNames(text: string): string[] {
  const match = HOST_GUIDANCE.exec(text)
  if (match === null) return []
  return match[2] === undefined ? [...match[1].matchAll(/`([^`]+)`/g)].map(item => item[1]) : [match[2]]
}

// A captured step pins definitions, not just names. A roster refresh can
// replace a registration between capture and prompt assembly.
type ToolLister = {
  getAll?: (scope?: unknown) => readonly ToolDefinition[]
  schemas?: (scope?: unknown, toolSet?: unknown) => readonly { name: string }[]
}

type StepContext = {
  scope?: unknown
  toolSet?: unknown
  toolStep?: { agent: unknown; declares(tool: ToolDefinition): boolean }
}

function visibleToolNames(ctx: Context, context: StepContext, presented?: readonly { name: string }[]): Set<string> | undefined {
  const tools = ctx.tools as unknown as ToolLister
  try {
    const { scope, toolSet, toolStep } = context
    if (toolStep !== undefined) {
      if (toolStep.agent !== scope || !tools.getAll) return undefined
      return new Set(tools.getAll(scope).filter(tool => toolStep.declares(tool)).map(tool => tool.name))
    }
    // Older hosts expose native declarations directly; run_code is only a transport.
    if (presented && !presented.some(tool => tool.name === 'run_code')) return new Set(presented.map(tool => tool.name))
    if (tools.schemas) return new Set(tools.schemas(scope, toolSet).map(tool => tool.name))
    if (toolSet === undefined && tools.getAll) return new Set(tools.getAll(scope).map(tool => tool.name))
  } catch {
    return undefined
  }
  return undefined
}

type Mode = RegistryPolicy['delegationMode']
type GuidanceOptions = { mode?: () => Mode; roster?: ToolDefinition }

function strategy(mode: Mode, teamAvailable: boolean, canMessage: boolean): string {
  switch (mode) {
    case 'solo': return 'Do the work yourself. Delegate only on explicit request.'
    case 'parallel': return 'Split independent tasks by role. Share inputs and acceptance checks, assign disjoint write scopes, serialize overlapping edits and integrate verified results.'
    case 'panel': return 'Give different experts the same evidence and question in fresh, read-only assignments. Do not share initial conclusions. Compare independent findings, dissent and supporting evidence before deciding.'
    case 'review': return 'Give the developer acceptance tests. Hand the diff and test results to a different read-only reviewer; return findings to the developer for fixes and have the reviewer recheck. Report unresolved issues.'
    case 'economy': return 'Prefer a capable role explicitly configured as low-cost. Do not infer prices or promise savings; escalate only with approval.'
    case 'team': return teamAvailable
      ? 'Use shared tasks with dependencies and disjoint write scopes. Pass team_task_id and team_revision from `team_task_get` to claim before dispatch. The lead transfers background work by instance name. On conflict reread; release or reassign failed work and verify before completing. Readiness never wakes agents.' +
        (canMessage ? ' Use `send_message` with the returned instance name to notify an idle teammate.' : '')
      : 'Shared Team tasks unavailable in this step. Use ordinary delegation without team fields; serialize overlapping writes and track dependencies yourself. Do not claim board updates.'
    default: return 'Handle simple tasks directly. Delegate complex work only when a specialist or independent workstream adds value.'
  }
}

/** Preserve the host's settlement and concurrency rules, even in solo mode. */
export function registerDelegationGuidance(
  ctx: Context, dispatch: ToolDefinition, ask: ToolDefinition, options: GuidanceOptions = {},
): () => void {
  return ctx.on('system-prompt/assemble', async (_assembly, context, next) => {
    const assembly = await next()
    const step = (context as StepContext).toolStep
    const program = step && context.scope && step.agent === context.scope
      ? programView(ctx, context.scope as Agent, step)?.bindings : undefined
    // New hosts attach declarations only after the presentation waterfall.
    const presented = 'tools' in assembly && Array.isArray(assembly.tools) ? assembly.tools : undefined
    const visible = program ? new Set(program.keys()) : visibleToolNames(ctx, context, presented)
    const lookup = (name: string) => program ? program.get(name) : ctx.tools.get(name, context.scope)
    if (!visible?.has(dispatch.name) || lookup(dispatch.name) !== dispatch) return assembly

    const originals = assembly.sections.filter(section =>
      hostDelegationNames(section.text).some(name => section.name === `tool:${name}`),
    )
    const nativeNames = [...new Set(originals.flatMap(section =>
      hostDelegationNames(section.text).filter(name => visible.has(name)),
    ))]
    const isVisible = (tool: ToolDefinition) => visible.has(tool.name) && lookup(tool.name) === tool
    const native = (name: string) => {
      const definition = visible.has(name) ? program ? program.get(name) : ctx.tools.get(name) : undefined
      return definition !== undefined && isVisible(definition)
    }
    const fork = nativeNames.includes('subagent_fork') && native('subagent_fork')
      ? ' Use `subagent_fork` only when inheriting the current conversation is necessary.' : ''
    const role = `When delegating, use a matching role from the \`${dispatch.name}\` roster with a self-contained prompt.`
    const start = 'Start independent calls together; use `background=true` for custom agents and continue useful work. Wait in the foreground only when your next step depends on the result.'
    const followUp = isVisible(ask) ? [`Use \`${ask.name}\` to follow up with a background custom agent and wait for its reply.`] : []
    let mode: Mode
    try { mode = options.mode?.() ?? 'smart' } catch { return assembly }
    const text = mode === 'legacy' ? [role + fork, start, ...followUp].join('\n\n') : [
      strategy(mode, mode === 'team' && canUseTeamBoard(ctx, context.scope, (context as StepContext).toolStep),
        mode === 'team' && native('send_message')),
      role + (options.roster && isVisible(options.roster) ? ` Check \`${options.roster.name}\` for effective roles, models and limits.` : ''),
      'Honor explicit roles, workspace model overrides, reasoning effort and cross-model choices. Report unavailable roles, models or collaborators; never silently substitute.' +
        (nativeNames.includes('subagent') && native('subagent') ? ' Only if no role is specified and none matches, consider `subagent`.' : '') + fork,
      ...(mode === 'solo' ? [] : [start]),
      ...followUp,
    ].join('\n\n')

    // Preserve every tool schema, runtime context and unrelated prompt section.
    let replaced = false
    const sections = assembly.sections.map(section => {
      if (!originals.includes(section)) return section
      // Keep the host's live capacity, settlement and concurrent-write rules.
      const replacement = { ...section, text: section.text.replace(HOST_GUIDANCE, () => replaced ? '' : text) }
      replaced = true
      return replacement
    })
    if (!replaced) {
      const order = ctx.systemPrompt.getSectionOrder('TOOL_SUBAGENT')
      const guidance = { name: `tool:${dispatch.name}:delegation`, order, text }
      sections.push(guidance)
    }
    return { ...assembly, sections }
  })
}
