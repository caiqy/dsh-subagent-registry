import type { Context } from '@deepseek-ai/cordis'
import type { Agent } from '@deepseek-ai/dsh-agent'
import type { SessionId } from '@deepseek-ai/dsh-session'
import type { SubagentRunInfo } from '@deepseek-ai/dsh-subagent'
import { readPolicy } from './policy.ts'
import { isAgentDisabled, loadAgent, type RunAgentConfig } from './tool-run-agent.ts'
import { composeAgentRuntime } from './profile-resolution.ts'
import { planGuard } from './guard.ts'
import { lookup, owned, revision, verifyBinding, limited } from './run-ledger.ts'
import { runOwner } from './workspace-scope.ts'

/** The same derivation runs for dispatch, explicit follow-up and cold activation. */
export function prepareRole(ctx: Context, cfg: RunAgentConfig, parent: Agent, name: string, toolStep?: unknown, requestDeep?: number, cold = false) {
  const dir = cfg.agentsDir
  const agent = loadAgent(dir, name, [])
  const runtime = composeAgentRuntime(name, agent.meta, { startDir: parent.session.header.cwd })
  const policy = readPolicy(dir)
  let childId: string | undefined
  let limit: string | undefined
  const guard = planGuard(ctx, parent, { policy, agentName: name, deep: agent.meta.deep, requestDeep,
    maxRounds: agent.meta.maxRounds, toolName: cfg.toolName, askToolName: cfg.askToolName,
    leafDenyTools: cfg.leafDenyTools, provider: cfg.provider, toolStep, cold,
    onLimit(reason: string) {
      limit = reason
      if (childId) limited(dir, childId, reason)
    },
  })
  const version = revision(agent, { runtime, provider: cfg.provider, deep: agent.meta.deep,
    depth: policy.depthPolicy, maxDepth: guard.maxDepth, tools: guard.toolFilter, budget: guard.budget })
  return { agent, runtime, guard, version, composition: { persona: agent.body, toolFilter: guard.toolFilter, guard },
    attach(id: string) { childId = id; if (limit) limited(dir, id, limit) },
  }
}

export function restoreRole(ctx: Context, cfg: RunAgentConfig, parent: Agent, id: SessionId, name?: string, step?: unknown, cold = false) {
  const binding = owned(cfg.agentsDir, runOwner(ctx, parent), id)
  if (!binding.background || (name && name !== binding.role)) throw new Error('Only background dispatches of this role accept follow-ups')
  if (isAgentDisabled(binding.role, cfg.disabledAgents)) throw new Error(`Agent ${binding.role} is disabled`)
  const current = prepareRole(ctx, cfg, parent, binding.role, step, binding.requestDeep, cold)
  verifyBinding(binding, binding.role, current.version, true)
  current.attach(id)
  return current
}

export function resolveCold(ctx: Context, cfg: RunAgentConfig, info: SubagentRunInfo) {
  const binding = lookup(cfg.agentsDir, info.id)
  if (!binding) return undefined // Other providers share this host event.
  const parentId = ctx.agents.get(info.id)?.session.header.parentSession
  const parent = parentId && ctx.agents.get(parentId)
  if (!parent || binding.parentId !== parent.id) throw new Error('Unavailable registry parent')
  return restoreRole(ctx, cfg, parent, info.id, undefined, undefined, true).composition
}
