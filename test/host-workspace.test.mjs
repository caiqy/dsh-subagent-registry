// Public workspace and agent services, temporary storage and local RPC requests only.
import assert from 'node:assert/strict'
import { Context } from '@deepseek-ai/cordis'
import { SessionId } from '@deepseek-ai/dsh-session'
import { mkdtemp, mkdir, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { randomUUID } from 'node:crypto'
import { registerPresetsRpc } from '../lib/presets-rpc.js'
import { LlmAdapter } from '@deepseek-ai/dsh-llm'
import * as Registry from '../lib/index.js'

class Scripted extends LlmAdapter {
  async resolveModel(provider, id) { return { provider, id, name: id } }
  async *stream() {
    yield { type: 'block-start', index: 0, blockType: 'text' }
    yield { type: 'text-delta', index: 0, text: 'ok' }
    yield { type: 'block-end', index: 0, block: { type: 'text', text: 'ok' } }
    yield { type: 'finish', reason: { kind: 'stop' } }
  }
}

const root = await mkdtemp(join(tmpdir(), 'reg-workspace-'))
const ctx = new Context()
const handles = []
async function mount(name, config) {
  const plugin = await import(`@deepseek-ai/dsh-${name}`)
  await ctx.plugin(plugin.default ?? plugin, config)
}
try {
  await mount('session-store')
  await mount('session-persistence-jsonl', { root: join(root, 'sessions') })
  await mount('storage')
  await mount('storage-json', { root: join(root, 'store') })
  await mount('storage-domain', { backend: 'json' })
  await mount('workspace')
  for (const name of ['session-data-persisted', 'session-projection', 'session-query', 'system-prompt', 'tools',
    'tool-registry-native', 'fs-local', 'working-directory', 'llm', 'agent', 'agent-loop', 'subagent',
    'subagent-spawn-in-process', 'skill']) await mount(name)
  ctx.llm.registerAdapter(['smoke'], new Scripted())
  const registry = ctx.workspaceRegistry
  const dirs = ['one', 'two'].map(name => join(root, name))
  const spaces = []
  for (const [i, cwd] of dirs.entries()) {
    await mkdir(cwd)
    const workspace = await registry.create(cwd, `project ${i}`)
    spaces.push(workspace)
    const handle = await ctx.agents.create({ sessionId: SessionId(`parent-${i}`), meta: { cwd },
      agentOptions: { provider: 'smoke', model: 'parent' } })
    handles.push(handle)
    await workspace.attachSession(handle.agent.id)
    assert.ok(workspace.sessionIds.includes(handle.agent.id))
  }
  if (process.env.DSH_TEST_HOST_VERSION === '0.4.0-rc.1') {
    const env = registry.environments
    await env.setResources(spaces[1].defaultEnvironmentId, [{ kind: 'dir', path: dirs[0] }, { kind: 'dir', path: dirs[1] }])
    assert.equal(env.mainDirectory(spaces[0].defaultEnvironmentId), env.mainDirectory(spaces[1].defaultEnvironmentId))
    assert.equal(spaces[1].path, undefined)
  }
  const dir = join(root, 'roles')
  await mkdir(dir)
  await ctx.plugin(Registry, { agentsDir: dir })
  const routes = new Map()
  await registerPresetsRpc({ connection: { fetch: { register: route => routes.set(route.path, route) } },
    get: name => ctx.get(name) }, dir, async () => {}, () => 'zh')
  async function dashboard(workspaceId) {
    const method = 'subagent-presets/dashboard'
    const route = routes.get(`/api/${method}`)
    const response = await route.fetch(new Request(`http://localhost${route.path}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'client-request', rpcId: randomUUID(), method, payload: { workspaceId } }),
    }))
    const result = (await response.json()).result.value
    assert.equal(result.ok, true, result.error)
    return result.value.runs.map(row => row.agentId)
  }
  const childIds = []
  const signal = AbortSignal.timeout(15000)
  for (const { agent } of handles) {
    const result = await ctx.tools.get('use_agent', agent).execute(
      { agent: 'developer', prompt: 'workspace test', fresh: true }, { agent, signal })
    assert.equal(result.output[0].text, 'ok')
    childIds.push(result.subagentId)
  }
  assert.notEqual(childIds[0], childIds[1])
  assert.deepEqual(await dashboard(spaces[0].id), [childIds[0]])
  assert.deepEqual(await dashboard(spaces[1].id), [childIds[1]])
  const parent = handles[0].agent
  const query = () => ctx.tools.get('get_agent_result', parent).execute({ agent_id: childIds[0] }, { agent: parent, signal })
  assert.equal((await query()).text, 'ok')
  await spaces[0].detachSession(parent.id)
  assert.deepEqual(await dashboard(spaces[0].id), [])
  await assert.rejects(query(), /workspace/)
  if (process.env.DSH_TEST_HOST_VERSION === '0.4.0-rc.1') {
    await spaces[1].attachSession(parent.id)
    assert.deepEqual(await dashboard(spaces[1].id), [childIds[1]])
    await assert.rejects(query(), /workspace/)
    console.log('PASS overlapping environments: same main directory, multiple resources, moved member denied')
  }
  console.log('PASS workspace registry: real membership, scoped dashboard, detached session denied')
} finally {
  for (const handle of handles) await handle.dispose()
  await ctx.fiber.dispose()
  assert.ok(root.startsWith(join(tmpdir(), 'reg-workspace-')))
  await rm(root, { recursive: true, force: true })
}
