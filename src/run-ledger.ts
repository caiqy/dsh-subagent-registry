import { createHash, randomUUID } from 'node:crypto'
import { lstatSync, mkdirSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import type { RunOwner, dashboardScope } from './workspace-scope.ts'
import type { Context } from '@deepseek-ai/cordis'
import type { SessionId } from '@deepseek-ai/dsh-session'
import type { AgentFile } from './agents-dir.ts'
import type { Dashboard, DashboardRun } from './preset-contract.ts'
import { atomicJson, readJson } from './policy.ts'
import { validateId } from './preset-store.ts'
import { readStoredEvents, type MinimalSessionEvent } from './resume.ts'

type Row = DashboardRun & { key: string; boundary: number; followUp?: boolean }
export interface Binding {
  agentId: string; parentId: string; workspace: string; role: string; background: boolean
  revision: string; limit?: string; requestDeep?: number; rows: Row[]
}
const hash = (data: unknown) => createHash('sha256').update(JSON.stringify(data)).digest('hex')
const legacySpace = (id: string, cwd?: string) => hash(cwd ?? ['session', id])
const workspaceKey = (id: string) => `workspace:${hash(id)}`
function space(parent: RunOwner) {
  if (parent.workspaceId) return workspaceKey(parent.workspaceId)
  return `session:${hash([parent.id, parent.session.header.cwd])}`
}

// Child IDs are opaque. Never interpolate either them or model input into a path.
function folder(dir: string, create = false) {
  const root = join(dir, '.registry-runs')
  if (create) mkdirSync(root, { recursive: true, mode: 0o700 })
  const stat = lstatSync(root, { throwIfNoEntry: false })
  if (stat && !stat.isDirectory()) throw new Error('Unsafe registry state directory')
  return root
}
const pathFor = (dir: string, id: string) => join(folder(dir), `${hash(id)}.json`)
export function prepareLedger(dir: string) { folder(dir, true) }

export function revision(agent: AgentFile, effective: unknown): string {
  // Replacement of a deleted role under the same name is not proof of continuity.
  const stat = lstatSync(agent.path, { bigint: true })
  if (!stat.isFile()) throw new Error('Expected a regular role file')
  return hash([agent.meta.name, String(stat.ino), String(stat.birthtimeNs), agent.body, effective])
}

function decode(raw: unknown): Binding {
  const data = raw as Binding & { checksum: string }
  const { checksum, ...binding } = data
  if (checksum !== hash(binding) || !Array.isArray(binding.rows) || !binding.rows.length ||
      typeof binding.revision !== 'string' || typeof binding.agentId !== 'string' || typeof binding.background !== 'boolean') {
    throw new Error('Damaged registry binding; do not resume or resend')
  }
  validateId(binding.role)
  if (binding.requestDeep !== undefined && (!Number.isSafeInteger(binding.requestDeep) || binding.requestDeep < 0)) throw new Error('Damaged depth binding')
  const validStates = ['received', 'running', 'partial', 'completed', 'interrupted', 'cancelled', 'failed', 'unknown']
  for (const row of binding.rows) {
    if (!row || row.agentId !== binding.agentId || row.role !== binding.role || !validStates.includes(row.status)
      || !Number.isSafeInteger(row.startedAt) || !Number.isSafeInteger(row.boundary) || row.boundary < 0
      || (row.tokenEvents !== undefined && (!Array.isArray(row.tokenEvents) || !row.tokenEvents.length
        || row.tokenEvents.some(pair => !Array.isArray(pair) || pair.length !== 2 || pair.some(v => !Number.isSafeInteger(v) || v < 0))
        || row.tokenEvents.reduce((sum, pair) => sum + pair[1], 0) !== row.tokens))
      || [row.receiptId, row.team, row.result].some(v => v !== undefined && typeof v !== 'string')
      || [row.durationMs, row.tokens, row.costUsd].some(v => v !== undefined && (!Number.isFinite(v) || v < 0))) {
      throw new Error('Damaged registry activation record')
    }
  }
  return binding
}
function save(dir: string, binding: Binding) {
  // Never let optional metrics make the identity ledger unreadable (1 MiB).
  if (Buffer.byteLength(JSON.stringify(binding)) > 1024 * 1024 - 128) {
    for (const row of binding.rows) {
      if (!row.tokenEvents) continue
      delete row.tokenEvents
      delete row.tokens
      if (Buffer.byteLength(JSON.stringify(binding)) <= 1024 * 1024 - 128) break
    }
  }
  atomicJson(pathFor(dir, binding.agentId), { ...binding, checksum: hash(binding) })
}
export function lookup(dir: string, id: string): Binding | undefined {
  const raw = readJson(pathFor(dir, id))
  if (raw === undefined) return undefined
  const binding = decode(raw)
  if (binding.agentId !== id) throw new Error('Registry identity mismatch')
  return binding
}
export function owned(dir: string, parent: RunOwner, id: string): Binding {
  const binding = lookup(dir, id)
  const legacy = !parent.unaccounted && binding?.workspace === legacySpace(parent.id, parent.session.header.cwd)
  if (!binding || binding.parentId !== parent.id || (!legacy && binding.workspace !== space(parent))) {
    throw new Error('Cannot verify registry instance for this parent and workspace; no message sent')
  }
  return binding
}
export function verifyBinding(binding: Binding, role: string, revision: string, background: boolean) {
  if (binding.role !== role || binding.revision !== revision || binding.background !== background) {
    throw new Error('Role identity, route or restrictions changed; cannot safely restore this instance. Use a fresh dispatch explicitly.')
  }
  if (binding.limit) throw new Error(`Budget exhausted (${binding.limit}); automatic continuation disabled`)
}

export function begin(dir: string, parent: RunOwner, agentId: string, role: string, revision: string, background: boolean, boundary?: number, requestDeep?: number) {
  const binding: Binding = boundary === undefined ? { agentId, role, parentId: parent.id, workspace: space(parent),
    background, revision, requestDeep, rows: [] } : owned(dir, parent, agentId)
  verifyBinding(binding, role, revision, background)
  // Only upgrade a legacy digest on a verified activation, never on a read.
  binding.workspace = space(parent)
  const key = randomUUID()
  binding.rows.push({ key, boundary: boundary ?? 0, agentId, role, startedAt: Date.now(), status: 'running',
    followUp: background && boundary !== undefined, resumed: !background && boundary !== undefined })
  binding.rows = binding.rows.slice(-100)
  save(dir, binding)
  return key
}
export function updateRun(dir: string, id: string, patch: Partial<DashboardRun>, key?: string) {
  const binding = lookup(dir, id)
  const row = key ? binding?.rows.find(r => r.key === key) : binding?.rows.at(-1)
  if (!binding || !row) return
  Object.assign(row, patch)
  if (binding.limit) { row.status = 'cancelled'; row.result = binding.limit }
  save(dir, binding)
}
export function limited(dir: string, id: string, reason: string) {
  const binding = lookup(dir, id)
  if (!binding) return
  binding.limit = reason.slice(0, 180)
  save(dir, binding)
  updateRun(dir, id, {})
}
export function statusFor(reason: string): DashboardRun['status'] {
  switch (reason) {
    case 'completed': return 'completed'
    case 'aborted': return 'cancelled'
    case 'max-tokens': case 'interrupted': return 'interrupted'
    case 'error': case 'refusal': case 'blocked': return 'failed'
    default: return 'unknown'
  }
}
export function tokenWindow(events: readonly MinimalSessionEvent[], offset: number): Pick<DashboardRun, 'tokens' | 'tokenEvents'> {
  const tokenEvents: [number, number][] = []
  let tokens = 0
  for (const [index, event] of events.entries()) {
    if (event.type !== 'assistant/message') continue
    const usage = (event.data as { usage?: Record<string, number> })?.usage
    if (!usage) return {}
    const n = usage.totalTokens ?? (usage.inputTokens + usage.outputTokens + (usage.cacheReadTokens ?? 0) + (usage.cacheWriteTokens ?? 0))
    if (!Number.isSafeInteger(n) || n < 0 || !Number.isSafeInteger(tokens + n)) return {}
    tokens += n
    tokenEvents.push([offset + index, n])
  }
  return tokenEvents.length ? { tokens, tokenEvents } : {}
}

export function countTokens(events: readonly MinimalSessionEvent[]) {
  return tokenWindow(events, 0).tokens
}

// Persist only metrics. Text is looked up through the parent-authorized result tool.
export async function finish(ctx: Context, dir: string, id: SessionId, key: string, reason: string, output: readonly unknown[] = []) {
  const row = lookup(dir, id)?.rows.find(r => r.key === key)
  if (!row) return
  const durationMs = Math.max(0, Date.now() - row.startedAt)
  const result = `${reason}: ${output.length} output block(s)`
  updateRun(dir, id, { status: statusFor(reason), durationMs, result }, key)
  if (!output.length) return
  const events = await readStoredEvents(ctx, id, { offset: row.boundary })
  if (events) updateRun(dir, id, tokenWindow(events, row.boundary), key)
}

export function readDashboard(dir: string, scope: ReturnType<typeof dashboardScope>): Dashboard {
  const expected = workspaceKey(scope.id)
  const root = folder(dir)
  if (!lstatSync(root, { throwIfNoEntry: false })) return { runs: [] }
  const runs: DashboardRun[] = []
  for (const file of readdirSync(root)) {
    if (!/^[a-f0-9]{64}\.json$/.test(file)) continue
    try {
      const b = decode(readJson(join(root, file)))
      if (!scope.included.has(b.parentId) || `${hash(b.agentId)}.json` !== file) continue
      if (b.workspace !== expected && (!scope.legacy.has(b.parentId)
        || b.workspace !== legacySpace(b.parentId, scope.legacy.get(b.parentId)))) continue
      for (const { key, boundary, followUp, ...row } of b.rows) runs.push(b.background ? { ...row, resumed: false } : row)
    } catch { /* A corrupt record cannot authorize a display. */ }
  }
  const recent = runs.sort((a, b) => b.startedAt - a.startedAt).slice(0, 500)
  const team = recent.find(row => row.team)?.team
  return { runs: recent, ...(team && { team }) }
}
