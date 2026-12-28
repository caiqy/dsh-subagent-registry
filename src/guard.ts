/** Admission is planned before start/send/resume. Only the serializable boundary goes into a binding. */
import type { Context } from '@deepseek-ai/cordis'
import type { Agent } from '@deepseek-ai/dsh-agent'
import { resolveChildDepth } from '@deepseek-ai/dsh-subagent'
import type { ToolRestriction } from '@deepseek-ai/dsh-tools'
import type { RegistryPolicy, RolePolicy } from './policy.ts'
import { programParent } from './program-tools.ts'

export interface GuardPlan {
  readonly maxDepth: number
  readonly opaquePTC?: boolean
  readonly toolFilter?: ToolRestriction
  readonly budget?: { readonly maxRounds?: number; readonly timeoutMs?: number }
}

interface GuardInput {
  policy: RegistryPolicy
  agentName: string
  deep: number
  requestDeep?: number
  maxRounds?: number
  provider: string
  toolName: string
  askToolName?: string
  leafDenyTools?: readonly string[]
  toolStep?: unknown
  cold?: boolean
  toolSet?: unknown
  onLimit?: (reason: string) => void
}

interface Entry {
  name: string
  execute?: unknown
  origin?: Entry
  guidance?: { section?: string }
  parameters?: Record<string, unknown>
}
interface Step { agent: Agent; declares(entry: Entry): boolean; readonly declarations?: readonly Entry[] }
interface ToolSurface {
  getAll?(scope: Agent): readonly Entry[]
  getRegistration?(name: string, scope?: Agent): Entry | undefined
  get?(name: string, scope?: Agent): Entry | undefined
  schemas?(scope?: Agent, toolSet?: unknown): readonly Entry[]
}

// A reconstructed binding must be re-planned against the live parent: never
// serialize definition references, callbacks or an Agent as authority.
const installed = new WeakMap<Agent, GuardPlan>()
const live = new WeakMap<GuardPlan, { entries?: Map<string, Entry>; transport?: Entry; onLimit?: GuardInput['onLimit']; failure?: string }>()

export function guardFailure(plan: GuardPlan): string | undefined {
  return live.get(plan)?.failure
}

export function rejectGuard(plan: GuardPlan, error: unknown): void {
  const state = live.get(plan)
  if (state) state.failure = `subagent guard unavailable: ${String(error)}`
}

function nonnegative(value: number, field: string): number {
  if (!Number.isSafeInteger(value) || value < 0 || Object.is(value, -0)) throw new Error(`invalid ${field}`)
  return value
}

function budgetOf(role: RolePolicy, inherited?: number): GuardPlan['budget'] {
  if (!role.budgetEnabled) return undefined
  const maxRounds = role.maxRounds ?? inherited
  const timeoutMs = role.timeoutMs
  if (maxRounds === undefined && timeoutMs === undefined) throw new Error('enabled budget requires maxRounds or timeoutMs')
  if (maxRounds !== undefined && !nonnegative(maxRounds, 'maxRounds')) throw new Error('invalid maxRounds')
  if (timeoutMs !== undefined && (!nonnegative(timeoutMs, 'timeoutMs') || timeoutMs > 2_147_483_647)) throw new Error('invalid timeoutMs')
  return { ...(maxRounds !== undefined && { maxRounds }), ...(timeoutMs !== undefined && { timeoutMs }) }
}

/** Pin live definitions AND the step that authorized this dispatch, never just the names in a prompt. */
function parentEntries(ctx: Context, tools: ToolSurface, parent: Agent, input: GuardInput, role: RolePolicy): {
  entries?: readonly Entry[]; identities?: readonly Entry[]; opaquePTC?: boolean; transport?: Entry
} {
  const step = input.toolStep as Step | undefined
  if (step && (step.agent !== parent || typeof step.declares !== 'function')) throw new Error('invalid parent tool step')
  if (tools.getAll && input.toolSet === undefined) {
    const roots = tools.getAll(parent)
    if (roots.some(t => t.name === 'run_code')) return programParent(ctx, parent, step, input, role, input.cold)
    // Grant from the intersection, but find forbidden identities in either view.
    // A renamed alias may be present even when the original moved between steps.
    return { entries: roots.filter(t => !step || step.declares(t)), identities: [...roots, ...step?.declarations ?? []] }
  }
  if (!tools.schemas || !tools.get || step) return {}
  // Old hosts reject unknown and scope-local names in restrict(). Only
  // propagate a public global definition still visible unchanged to parent.
  const entries: Entry[] = []
  const globalNames = new Set(tools.schemas().map(t => t.name))
  for (const { name } of tools.schemas(parent, input.toolSet)) {
    if (name === 'run_code' || !globalNames.has(name)) continue
    const current = tools.get(name, parent)
    if (current && tools.get(name) === current) entries.push(current)
  }
  return { entries }
}

const NATIVE_SPAWN = ['subagent', 'subagent_fork', 'workflow', 'ralph']

function canonical(entry: Entry): Entry {
  while (entry.origin) entry = entry.origin
  return entry
}

function nativeSpawn(entry: Entry): boolean {
  const tool = canonical(entry)
  const params = tool.parameters
  return NATIVE_SPAWN.includes(tool.name) || tool.guidance?.section === 'tool:subagent'
    || !!(params && (('prompt' in params && 'description' in params) || ('script' in params && 'meta' in params)))
}

export function planGuard(ctx: Context, parent: Agent, input: GuardInput): GuardPlan {
  const { policy, agentName, toolName, askToolName = 'ask_agent' } = input
  const role = Object.hasOwn(policy.roles, agentName) ? policy.roles[agentName] : {}
  const previous = installed.get(parent)
  const childDepth = resolveChildDepth(parent, undefined)
  const deep = Math.min(nonnegative(input.deep, 'deep'), nonnegative(input.requestDeep ?? input.deep, 'request deep'))
  const relative = nonnegative(childDepth + deep, 'child depth budget')
  const strict = policy.depthPolicy !== 'relative'
  const host = strict ? nonnegative(ctx.subagents.resolveMaxDepth?.() ?? 1, 'host maxDepth') : relative
  const maxDepth = Math.min(relative, host, policy.depthPolicy === 'root' ? 1 : Infinity,
    strict ? previous?.maxDepth ?? Infinity : Infinity)
  if (childDepth > maxDepth) throw new Error(`subagent depth ${childDepth} exceeds maxDepth ${maxDepth}`)
  const leaf = maxDepth === childDepth
  const budget = budgetOf(role, input.maxRounds)
  const restricted = !!(role.allowTools || role.denyTools?.length || input.leafDenyTools?.length && leaf)
  const tools = ctx.tools as unknown as ToolSurface | undefined
  const { entries, opaquePTC, identities, transport } = tools ? parentEntries(ctx, tools, parent, input, role) : {}
  if (opaquePTC && restricted) throw new Error('cannot verify parent PTC tool bindings for role restrictions')
  if (restricted || budget) {
    const provider = ctx.subagents.getProvider?.(input.provider) as
      { continuable?: boolean; prepareContinuable?: unknown } | undefined
    if (typeof ctx.subagents.startActivation !== 'function' || typeof ctx.agents?.get !== 'function'
      || typeof ctx.on !== 'function' || typeof parent.ctx?.on !== 'function'
      || (!provider?.continuable && typeof provider?.prepareContinuable !== 'function')) {
      throw new Error('host cannot enforce a restricted activation or budget')
    }
    if (budget && (typeof parent.cancel !== 'function' || typeof parent.ctx.effect !== 'function')) {
      throw new Error('host cannot enforce activation budget cancellation')
    }
    if (restricted && (!entries || typeof ctx.tools?.restrict !== 'function' || typeof ctx.tools.guard !== 'function')) {
      throw new Error('host cannot enforce role tool restrictions')
    }
  }

  // Native spawners cannot propagate our absolute ceiling or allow-list. In
  // strict mode only registry dispatch can spend a child's remaining depth.
  const deny = new Set<string>(strict || restricted || leaf ? NATIVE_SPAWN : [])
  if (leaf) for (const name of [toolName, 'use_agent', ...input.leafDenyTools ?? []]) deny.add(name)
  for (const name of role.denyTools ?? []) deny.add(name)
  if (deny.has('run_code') || role.allowTools?.includes('run_code')) throw new Error('restrict PTC bindings, not the run_code transport')
  const expand = (set: Set<string>) => {
    for (const [alias, standard] of [[toolName, 'use_agent'], [askToolName, 'ask_agent']]) {
      if (set.has(standard)) set.add(alias)
    }
  }
  expand(deny)
  const wanted = role.allowTools && new Set(role.allowTools)
  if (wanted) expand(wanted)
  const inherited = previous?.toolFilter?.allow && new Set(previous.toolFilter.allow)
  const permitted = new Map<string, Entry>()
  const blocked = new Set<unknown>()
  const candidates = new Set(identities ?? entries)
  if (entries && !opaquePTC && tools?.get) {
    for (const name of deny) {
      const global = transport ? tools.getRegistration?.(name) : tools.get(name)
      if (global) candidates.add(global)
    }
  }
  for (const entry of candidates) {
    const origin = canonical(entry)
    if (deny.has(entry.name) || deny.has(origin.name) || ((strict || restricted || leaf) && nativeSpawn(entry))) {
      if (origin.execute) blocked.add(origin.execute)
      deny.add(entry.name)
    }
  }
  for (const entry of entries ?? []) {
    if (!deny.has(entry.name) && !blocked.has(canonical(entry).execute) && (!wanted || wanted.has(entry.name))
      && (!inherited || inherited.has(entry.name))) permitted.set(entry.name, entry)
  }
  const toolFilter = entries ? { allow: [...permitted.keys()].sort() } : deny.size ? { deny: [...deny] } : undefined
  const plan: GuardPlan = { maxDepth, ...(opaquePTC && { opaquePTC }), ...(toolFilter && { toolFilter }), ...(budget && { budget }) }
  live.set(plan, { transport, entries: entries && permitted, onLimit: input.onLimit })
  return plan
}

/** Keep the monotonic execution guard even for own registrations exempt from restrict(). */
export function installGuard(child: Agent, plan: GuardPlan): void {
  const state = live.get(plan)
  if (!state) throw new Error('restore requires a freshly verified guard plan')
  installed.set(child, plan)
  if (state.entries) {
    const allowed = state.entries
    child.ctx.tools.guard(exec => {
      if (exec.name === 'run_code' && !plan.opaquePTC && allowed.size > 0) {
        const actual = (exec as { definition?: Entry }).definition
        if (state.transport) {
          if (actual && canonical(actual) === canonical(state.transport)) return undefined
        } else if (!actual && !(child.ctx.tools as unknown as ToolSurface).getAll) return undefined // legacy SDK
      }
      const entry = allowed.get(exec.name)
      if (!entry) return `role policy denied tool ${exec.name}`
      const actual = (exec as { definition?: Entry }).definition ?? child.ctx.tools.get(exec.name, child)
      if (!actual || canonical(actual) !== canonical(entry)) return `role policy denied tool ${exec.name}`
      return undefined
    })
  }
  const budget = plan.budget
  if (!budget) return
  let rounds = 0
  let timer: ReturnType<typeof setTimeout> | undefined
  const stop = (reason: string) => {
    if (state.failure) return
    state.failure = reason
    clearTimeout(timer)
    try { state.onLimit?.(reason) } catch { /* reporting must not prevent cancellation */ }
    child.cancel({ kind: 'parent' })
  }
  child.ctx.on('agent/request', async ({ agent }, next) => {
    if (agent !== child) return next()
    if (budget.maxRounds !== undefined && ++rounds > budget.maxRounds) stop(`agent budget exceeded: maxRounds=${budget.maxRounds}`)
    if (state.failure) throw new Error(state.failure)
    return next()
  })
  if (budget.timeoutMs !== undefined) {
    child.ctx.effect(() => {
      timer = setTimeout(() => stop(`agent budget exceeded: timeoutMs=${budget.timeoutMs}`), budget.timeoutMs)
      return () => clearTimeout(timer)
    })
  }
}
