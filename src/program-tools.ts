import type { Context } from '@deepseek-ai/cordis'
import type { Agent } from '@deepseek-ai/dsh-agent'
import type { ToolDefinition } from '@deepseek-ai/dsh-tools'
import { readPolicy, type RolePolicy } from './policy.ts'
import type { RunAgentConfig } from './tool-run-agent.ts'

interface Step { agent: Agent; declares(definition: ToolDefinition): boolean }
interface Registrations { getRegistration?(name: string, agent?: Agent): ToolDefinition | undefined }
type Names = Pick<RunAgentConfig, 'toolName' | 'askToolName' | 'leafDenyTools'>

// The public scoped lookup is by name, not an enumeration. Extra bindings are
// opt-in per role; neither a schema nor generated SDK text grants authority.
function candidates(cfg: Names, roles: RolePolicy[]) {
  const names = new Set(['read', 'read_image', 'glob', 'grep', 'write', 'edit', 'apply_patch', 'pwsh', 'bash',
    'job_list', 'job_output', 'job_kill', 'skill', 'web_search', 'web_fetch',
    'list_custom_agents', 'get_agent_result', 'use_agent', 'ask_agent', cfg.toolName, cfg.askToolName ?? 'ask_agent',
    'subagent', 'subagent_fork', 'workflow', 'ralph', ...cfg.leafDenyTools ?? []])
  for (const role of roles) {
    for (const name of role.allowTools ?? []) names.add(name)
    for (const name of role.denyTools ?? []) names.add(name)
  }
  names.delete('run_code')
  return names
}

interface Snapshot { transport: ToolDefinition; bindings: Map<string, ToolDefinition> }
const snapshots = new WeakMap<Step, Snapshot>()

// Prompt providers run synchronously in the same assembly that pins the PTC
// SDK. Never take the first snapshot at dispatch, or overwrite it on a retry.
export function registerProgramSnapshot(ctx: Context, cfg: RunAgentConfig): void {
  const tools = ctx.tools as unknown as Registrations
  if (!tools.getRegistration) return
  ctx.systemPrompt.tools(context => {
    const step = (context as { toolStep?: Step }).toolStep
    if (step && step.agent === context.scope && !snapshots.has(step)) {
      try {
        const transport = ctx.tools.get('run_code', step.agent)
        if (transport && step.declares(transport)) {
          const bindings = new Map<string, ToolDefinition>()
          for (const name of candidates(cfg, Object.values(readPolicy(cfg.agentsDir).roles))) {
            const def = tools.getRegistration!(name, step.agent)
            if (def) bindings.set(name, def)
          }
          snapshots.set(step, { transport, bindings })
        }
      } catch { /* No snapshot means no verified program permissions. */ }
    }
    return { schemas: [] }
  })
}

export function programView(ctx: Context, agent: Agent, toolStep: unknown, cold?: { cfg: Names; role: RolePolicy }) {
  const tools = ctx.tools as unknown as Registrations
  if (!tools.getRegistration) return
  const step = toolStep as Step | undefined
  const transport = ctx.tools.get('run_code', agent)
  if (!transport) return
  const snapshot = step && snapshots.get(step)
  if (step ? step.agent !== agent || snapshot?.transport !== transport || !step.declares(transport) : !cold) return
  // Cold restoration has no model step; restoreRole also verifies the saved
  // boundary fingerprint. A changed set is a refusal, never a wider grant.
  const names = snapshot ? snapshot.bindings.keys() : candidates(cold!.cfg, [cold!.role])
  const bindings = new Map<string, ToolDefinition>()
  const identities = [...snapshot?.bindings.values() ?? []]
  for (const name of names) {
    const def = tools.getRegistration(name, agent)
    if (!def) continue
    identities.push(def)
    if (!snapshot || snapshot.bindings.get(name) === def) bindings.set(name, def)
  }
  return { transport, bindings, identities }
}

export function programParent(ctx: Context, agent: Agent, step: unknown, cfg: Names, role: RolePolicy, cold = false) {
  const view = programView(ctx, agent, step, cold ? { cfg, role } : undefined)
  if (!view) return { entries: [], opaquePTC: true }
  const names = candidates(cfg, [role])
  const entries = [...view.bindings.values()].filter(def => names.has(def.name))
  return { entries, identities: view.identities, transport: view.transport }
}
