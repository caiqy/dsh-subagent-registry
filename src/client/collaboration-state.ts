import type { DashboardRun, PolicyRevision, RegistryPolicy, RolePolicy } from '../preset-contract.ts'

/** Preserve unsubmitted text (including separators) and distinguish omitted from empty allow lists. */
export interface RoleDraft {
  restrictTools: boolean
  allowTools: string
  denyTools: string
  budgetEnabled: boolean
  maxRounds: string
  timeoutMs: string
}

export interface PolicyDraft extends Omit<RegistryPolicy, 'roles'> {
  version: string
  roles: Record<string, RoleDraft>
}

export function roleDraft(policy: RolePolicy = {}): RoleDraft {
  return {
    restrictTools: policy.allowTools !== undefined,
    allowTools: policy.allowTools?.join('\n') ?? '',
    denyTools: policy.denyTools?.join('\n') ?? '',
    budgetEnabled: policy.budgetEnabled === true,
    maxRounds: policy.maxRounds?.toString() ?? '',
    timeoutMs: policy.timeoutMs?.toString() ?? '',
  }
}

export function policyDraft({ version, policy }: PolicyRevision): PolicyDraft {
  const roles = Object.fromEntries(Object.entries(policy.roles).map(([id, value]) => [id, roleDraft(value)]))
  return { version, ...policy, roles }
}

export function policyRequest(draft: PolicyDraft): PolicyRevision {
  const { version, depthPolicy, delegationMode } = draft
  const roles: RegistryPolicy['roles'] = Object.create(null)
  const tools = (text: string) => text.split(/\r?\n/).map(item => item.trim()).filter(Boolean)
  for (const [id, row] of Object.entries(draft.roles)) {
    const role: RolePolicy = {}
    if (row.restrictTools) role.allowTools = tools(row.allowTools)
    const denied = tools(row.denyTools)
    if (denied.length) role.denyTools = denied
    if (row.budgetEnabled) role.budgetEnabled = true
    if (row.maxRounds) role.maxRounds = Number(row.maxRounds)
    if (row.timeoutMs) role.timeoutMs = Number(row.timeoutMs)
    if (Object.keys(role).length) roles[id] = role
  }
  return { version, policy: { depthPolicy, delegationMode, roles } }
}

interface Sample { total: number; count: number }
interface RoleSummary {
  count: number
  completed: number
  failed: number
  cancelled: number
  interrupted: number
  resumed: number
  durationMs: Sample
  tokens: Sample
  costUsd: Sample
}

export function summarizeRuns(runs: DashboardRun[]): Map<string, RoleSummary> {
  const summaries = new Map<string, RoleSummary>()
  // A single model step can consume several receipts, including during the
  // initial activation. Count observed rows for coverage, but bill each event once.
  const seen = new Map<string, Set<number>>()
  for (const run of runs) {
    const row = summaries.get(run.role) ?? {
      count: 0, completed: 0, failed: 0, cancelled: 0, interrupted: 0, resumed: 0,
      durationMs: { total: 0, count: 0 }, tokens: { total: 0, count: 0 }, costUsd: { total: 0, count: 0 },
    }
    row.count++
    if (run.resumed) row.resumed++
    if (run.status === 'completed' || run.status === 'failed' || run.status === 'cancelled' || run.status === 'interrupted') row[run.status]++
    for (const key of ['durationMs', 'tokens', 'costUsd'] as const) {
      const value = run[key]
      if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) continue
      row[key].count++
      if (key !== 'tokens' || !run.tokenEvents) {
        row[key].total += value
        continue
      }
      const offsets = seen.get(run.agentId) ?? new Set<number>()
      for (const [offset, tokens] of run.tokenEvents) {
        if (offsets.has(offset)) continue
        offsets.add(offset)
        row.tokens.total += tokens
      }
      seen.set(run.agentId, offsets)
    }
    summaries.set(run.role, row)
  }
  return summaries
}
