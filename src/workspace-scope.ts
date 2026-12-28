import type { Context } from '@deepseek-ai/cordis'
import type { Agent } from '@deepseek-ai/dsh-agent'
import type { DashboardWorkspace } from './preset-contract.ts'

interface Workspace extends DashboardWorkspace {
  readonly sessionIds: readonly string[]
  readonly path?: string
  getSessionHeaders?(): readonly { id: string; cwd?: string }[]
}
interface Registry {
  list(): Workspace[]
  get(id: string): Workspace | undefined
}

function unavailable(): never {
  throw Object.assign(new Error('Workspace membership unavailable'), { code: 'workspace_unavailable' })
}

function registryOf(ctx: Context): Registry | undefined {
  const registry = ctx.get?.('workspaceRegistry') as Registry | undefined
  if (!registry) return undefined
  if (typeof registry.list !== 'function' || typeof registry.get !== 'function') unavailable()
  return registry
}

export function listWorkspaces(ctx: Context): DashboardWorkspace[] {
  return (registryOf(ctx) ?? unavailable()).list().map(({ id, title }) => ({ id, title }))
}

// sessionIds is public on every supported host. Unlike cwd or a default
// environment, it proves membership even when directories overlap.
function members(workspace: Workspace): readonly string[] {
  const ids = workspace.sessionIds
  if (!Array.isArray(ids)) unavailable()
  return ids
}

export type RunOwner = Pick<Agent, 'id' | 'session'> & { workspaceId?: string; unaccounted?: boolean }

export function runOwner(ctx: Context, parent: Agent): RunOwner {
  const { id, session } = parent
  const registry = registryOf(ctx)
  if (!registry) return { id, session } // CLI without workspace service
  const matches = registry.list().filter(w => members(w).includes(id))
  if (!matches.length) return { id, session, unaccounted: true }
  const workspace = registry.get(matches[0].id)
  if (matches.length !== 1 || !workspace?.id || workspace.id !== matches[0].id || !members(workspace).includes(id)) unavailable()
  return { id, session, workspaceId: workspace.id }
}

export function dashboardScope(ctx: Context, id: string) {
  const registry = registryOf(ctx) ?? unavailable()
  const workspace = registry.get(id)
  const all = registry.list()
  const listed = all.filter(w => w.id === id)
  if (workspace?.id !== id || listed.length !== 1) unavailable()
  const included = new Set(members(workspace))
  if (listed[0] !== workspace) {
    const visible = new Set(members(listed[0]))
    for (const session of included) if (!visible.has(session)) included.delete(session)
  }
  for (const other of all) {
    if (other.id !== id) for (const session of members(other)) included.delete(session)
  }
  // A legacy path digest must match the original session header, not the
  // environment selected today. Older SDKs filter sessionIds by workspace.path.
  const legacy = new Map<string, string | undefined>()
  if (workspace.getSessionHeaders) {
    for (const header of workspace.getSessionHeaders()) legacy.set(header.id, header.cwd)
  } else if (typeof workspace.path === 'string') {
    for (const session of included) legacy.set(session, workspace.path)
  }
  return { id, included, legacy }
}
