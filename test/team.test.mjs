import assert from 'node:assert/strict'
import { withTeamTask } from '../src/team.ts'

const args = { team_task_id: 'task-1', team_revision: 1 }
const initial = { id: 'task-1', revision: 1, status: 'pending', ready: true, writeScopeWarnings: [] }
function fixture(options = {}) {
  const agent = {}
  const registry = new Map(['team_task_get', 'team_task_update'].map(name => [name, { name }]))
  const toolStep = { agent, declares: tool => tool.name !== options.hidden }
  const exec = { agent, signal: new AbortController().signal, toolStep }
  const calls = []
  let task = { ...initial, ...options.task }
  const ctx = {
    get: name => name === 'agentTeams' ? { isEnabled: caller => caller === agent && !options.disabled } : undefined,
    tools: {
      get: (name, scope) => scope && name === options.shadow ? { name } : registry.get(name),
      async execute(batch) {
        assert.equal(batch.agent, agent)
        assert.equal(batch.toolStep, toolStep)
        assert.equal(batch.signal, exec.signal)
        assert.equal(batch.calls.length, 1)
        const call = batch.calls[0]
        const { task_id, action, expected_revision, owner } = JSON.parse(call.arguments)
        assert.equal(task_id, task.id)
        calls.push(action ?? 'get')
        assert.equal(call.name, action ? 'team_task_update' : 'team_task_get')
        if (action) {
          assert.equal(expected_revision, task.revision)
          if (options.fail === action) {
            task = { ...task, revision: task.revision + 1 }
            return { results: [{ result: { isError: true, error: { message: 'stale write' } } }], additionalContexts: [] }
          }
          task = { ...task, revision: task.revision + 1, status: 'in_progress', owner: owner ?? 'lead',
            writeScopeWarnings: options.race ? ['another writer'] : [] }
        }
        return { results: [{ result: { isError: false, value: task } }], additionalContexts: [] }
      },
    },
  }
  const starts = []
  const dispatch = async () => {
    starts.push(1)
    if (options.startError) throw new Error('failed start')
    return { kind: 'agent-start', subagentId: 'child-5', subagentName: 'review-2', label: 'Reviewer', output: [] }
  }
  const reports = []
  const run = (request = args) => withTeamTask(ctx, request, exec, dispatch, (...v) => reports.push(v))
  return { run, starts, calls, reports, exec, task: () => task }
}

for (const [options, pattern] of [
  [{ disabled: true }, /unavailable/], [{ shadow: 'team_task_get' }, /unavailable/],
  [{ hidden: 'team_task_update' }, /unavailable/], [{ task: { ready: false } }, /not ready/],
  [{ task: { revision: 2 } }, /latest revision 2/], [{ task: { writeScopeWarnings: ['conflict'] } }, /overlaps/],
  [{ race: true }, /No start/], [{ fail: 'claim' }, /stale write; latest revision 2/],
]) {
  const board = fixture(options)
  await assert.rejects(board.run(), pattern)
  assert.equal(board.starts.length, 0)
  if (options.fail) assert.deepEqual(board.calls, ['get', 'claim', 'get'])
}
{
  const board = fixture()
  await assert.rejects(board.run({ team_revision: 1 }), /both/)
  board.exec.toolStep = undefined
  await assert.rejects(board.run(), /unavailable/)
  assert.deepEqual((await board.run({})).output, [])
  assert.equal(board.starts.length, 1)
  assert.deepEqual(board.calls, [])
}
{
  const board = fixture()
  const result = await board.run()
  assert.deepEqual(board.calls, ['get', 'claim', 'reassign'])
  assert.equal(board.task().owner, result.subagentName)
  assert.deepEqual(board.reports, [['child-5', 'task-1 · assigned']])
  assert.match(result.output[0].text, /revision 3/)
}
{
  const board = fixture({ startError: true })
  await assert.rejects(board.run(), /failed start; task-1 claimed at revision 2.*reassigning/)
  assert.deepEqual(board.calls, ['get', 'claim'])
  assert.equal(board.starts.length, 1)
}
{
  const board = fixture({ fail: 'reassign' })
  const result = await board.run()
  assert.deepEqual(board.calls, ['get', 'claim', 'reassign', 'get'])
  assert.deepEqual(board.reports, [['child-5', 'task-1 · handoff unconfirmed']])
  assert.equal(result.subagentId, 'child-5')
  assert.equal(board.starts.length, 1)
  assert.match(result.output[0].text, /Do not redispatch.*latest revision 3/)
}
console.log('team: PASS — scope, step, dependencies, conflict reread, ownership, no duplicate starts')

// Opt-in smoke: node --import ./test/host-sdk-imports.mjs ./test/team.test.mjs
if (['0.3.0-rc.5', '0.4.0-rc.1'].includes(process.env.DSH_TEST_HOST_VERSION) && process.env.DSH_TEST_CLOSURE_DIR) {
  const { hostFixture } = await import('./host-parent.mjs')
  const { mkdtemp, mkdir, writeFile, rm } = await import('node:fs/promises')
  const { tmpdir } = await import('node:os')
  const { join } = await import('node:path')
  const { Context } = await import('@deepseek-ai/cordis')
  const { SessionId } = await import('@deepseek-ai/dsh-session')
  const { ToolStep } = await import('@deepseek-ai/dsh-tools/pipeline')
  const { LlmAdapter } = await import('@deepseek-ai/dsh-llm')
  const Registry = await import('../lib/index.js')
  class Scripted extends LlmAdapter {
    async resolveModel(provider, id) { return { provider, id, name: id } }
    async *stream() {
      yield { type: 'block-start', index: 0, blockType: 'text' }
      yield { type: 'text-delta', index: 0, text: 'done' }
      yield { type: 'block-end', index: 0, block: { type: 'text', text: 'done' } }
      yield { type: 'finish', reason: { kind: 'stop' } }
    }
  }
  const ctx = new Context()
  const host = hostFixture(ctx)
  const root = await mkdtemp(join(tmpdir(), 'registry-team-'))
  const mount = async (name, config) => {
    const plugin = await import(`@deepseek-ai/dsh-${name}`)
    await ctx.plugin(plugin.default ?? plugin, config)
  }
  try {
    const agentsDir = join(root, 'agents')
    await mkdir(agentsDir)
    await writeFile(join(agentsDir, 'worker.md'), '---\nname: worker\ndisplay_name: Reviewer\nmodel: smoke/child\ndeep: 0\n---\nWorker.\n')
    await mount('session-store')
    await mount('session-persistence-jsonl', { root: join(root, 'sessions') })
    for (const name of ['session-data-persisted', 'session-projection', 'session-query', 'system-prompt', 'tools',
      'tool-registry-native', 'fs-local', 'working-directory', 'llm', 'agent', 'agent-loop', 'subagent',
      'subagent-spawn-in-process', 'skill', 'agent-team', 'tool-agent-team']) await mount(name)
    ctx.llm.registerAdapter(['smoke'], new Scripted())
    const parent = await host.openParent(SessionId('team-parent'))
    await ctx.plugin(Registry, { agentsDir })
    const signal = AbortSignal.timeout(15000)
    const run = async (task, step = ToolStep.capture(ctx.tools, parent)) => {
      const args = { agent: 'worker', prompt: 'report', background: true, team_task_id: task.id, team_revision: task.revision }
      const result = await ctx.tools.execute({ calls: [{ type: 'tool-call', id: 'test-' + task.id, name: 'use_agent', arguments: JSON.stringify(args) }],
        signal, agent: parent, toolStep: step })
      return result.results[0].result
    }
    const before = ToolStep.capture(ctx.tools, parent)
    await ctx.agentTeams.setEnabled(parent, true, signal)
    const create = (subject, writeScopes, blockedBy = []) => ctx.agentTeams.createTask(parent, { subject, description: subject, writeScopes, blockedBy }, signal)
    const first = await create('write', ['src'])
    const blocked = await create('dependent', [], [first.id])
    const collision = await create('conflict', ['src/a.ts'])
    assert.equal((await run(first, before)).isError, true)
    assert.equal((await run(blocked)).isError, true)
    const allow = ctx.tools.guard(exec => exec.name === 'team_task_update' ? 'denied by test' : undefined)
    assert.match((await run(first)).error.message, /denied by test/)
    allow()
    assert.equal((await ctx.subagents.listDescendants(parent.id)).length, 0)
    const started = await run(first)
    assert.equal(started.isError, false, started.error?.message)
    const owner = ctx.agentTeams.getTask(parent, first.id)
    assert.equal(owner.ownerId, started.value.subagentId, JSON.stringify(started.value))
    assert.equal(owner.revision, 3)
    assert.match((await run(collision)).error.message, /overlaps/)
    assert.equal((await ctx.subagents.listDescendants(parent.id)).length, 1)
    await ctx.subagents.waitForTreeWork(parent)
    await parent.whenIdle()
    await ctx.agentTeams.updateTask(parent, { taskId: first.id, action: 'complete', expectedRevision: owner.revision }, signal)
    assert.equal(ctx.agentTeams.getTask(parent, blocked.id).ready, true)
    assert.equal((await ctx.subagents.listDescendants(parent.id)).length, 1, 'readiness did not start an agent')
    console.log('team: PASS — real board, policy denial, ready dependencies, overlap, native dispatch, named owner transfer')
  } finally {
    await host.dispose()
    await rm(root, { recursive: true, force: true })
  }
}
