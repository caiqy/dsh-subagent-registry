// Registry-root fixture: --import ./test/host-sdk-imports.mjs; no external model or user profile.
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { Context } from '@deepseek-ai/cordis'
import { SessionId } from '@deepseek-ai/dsh-session'
import { ToolStep } from '@deepseek-ai/dsh-tools/pipeline'
import { LlmAdapter } from '@deepseek-ai/dsh-llm'
import * as Registry from '../lib/index.js'
import { hostFixture } from './host-parent.mjs'
import { savePolicy } from '../lib/policy.js'
import { lookup } from '../lib/run-ledger.js'
import { planGuard } from '../lib/guard.js'

class Scripted extends LlmAdapter {
  calls = 0
  action = 'probe'
  async resolveModel(provider, id) { return { provider, id, name: id } }
  async *stream(options) {
    if (options.model === 'child') {
      this.calls++
      assert.deepEqual(options.tools?.map(tool => tool.name), ['probe'])
      if (this.action === 'hang') {
        await new Promise((_, reject) => {
          const timeout = setTimeout(() => reject(new Error('model was not cancelled')), 4000)
          const cancel = () => { clearTimeout(timeout); reject(options.signal.reason) }
          if (options.signal.aborted) cancel()
          else options.signal.addEventListener('abort', cancel, { once: true })
        })
      }
      if (this.action === 'probe') {
        const block = { type: 'tool-call', id: 'probe-id', name: 'probe', arguments: '{}' }
        yield { type: 'block-start', index: 0, blockType: 'tool-call' }
        yield { type: 'tool-call-delta', index: 0, id: block.id, name: block.name, argumentsDelta: '{}' }
        yield { type: 'block-end', index: 0, block }
        yield { type: 'finish', reason: { kind: 'tool-calls' } }
        return
      }
    }
    const text = 'ok'
    yield { type: 'block-start', index: 0, blockType: 'text' }
    yield { type: 'text-delta', index: 0, text }
    yield { type: 'block-end', index: 0, block: { type: 'text', text } }
    yield { type: 'finish', reason: { kind: this.action === 'interrupt' && options.model === 'child' ? 'max-tokens' : 'stop' } }
  }
}

const root = await mkdtemp(join(tmpdir(), 'registry-budget-'))
const ctx = new Context()
const host = hostFixture(ctx)
const prevHome = process.env.DSH_HOME
process.env.DSH_HOME = root
async function mount(name, config) {
  const plugin = await import(`@deepseek-ai/dsh-${name}`)
  await ctx.plugin(plugin.default ?? plugin, config)
}
try {
  const dir = join(root, 'agents')
  await mkdir(dir)
  await writeFile(join(dir, 'worker.md'), '---\nname: worker\nmodel: smoke/child\ndeep: 0\n---\nWorker persona.\n')
  await mount('session-store')
  await mount('session-persistence-jsonl', { root: join(root, 'sessions') })
  for (const name of ['session-data-persisted', 'session-projection', 'session-query', 'system-prompt', 'tools',
    'tool-registry-native', 'fs-local', 'working-directory', 'llm', 'agent', 'agent-loop', 'subagent',
    'subagent-spawn-in-process', 'skill']) await mount(name)
  const script = new Scripted()
  ctx.llm.registerAdapter(['smoke'], script)
  let executions = 0
  ctx.tools.register({ name: 'probe', description: 'Count executions.', parameters: {},
    output: { schema: { type: 'string' }, render: () => [{ type: 'text', text: 'ok' }] },
    async execute() { executions++; return 'ok' } })
  const parent = await host.openParent(SessionId('guard-parent'))
  const write = { name: 'write', description: 'Test alias identity.', parameters: {},
    output: { schema: { type: 'string' }, render: () => [] }, async execute() { return 'ok' } }
  const dropAlias = ctx.tools.register({ ...write, name: 'save' })
  const early = ToolStep.capture(ctx.tools, parent)
  const dropWrite = ctx.tools.register(write)
  const full = ToolStep.capture(ctx.tools, parent)
  const allow = toolStep => planGuard(ctx, parent, { toolStep, agentName: 'worker', provider: 'spawn', deep: 0, toolName: 'use_agent',
    policy: { depthPolicy: 'host', delegationMode: 'smart', roles: { worker: { denyTools: ['write'] } } } }).toolFilter.allow
  assert.deepEqual(allow(early), ['probe'])
  assert.deepEqual(allow(full), ['probe'])
  await dropWrite()
  assert.deepEqual(allow(full), ['probe'])
  await dropAlias()
  console.log('PASS ToolStep: denied alias stays blocked before registration and after removal of its original')
  const configure = budget => savePolicy(dir, { depthPolicy: 'host', delegationMode: 'smart',
    roles: { worker: { allowTools: ['probe', 'use_agent'], budgetEnabled: true, ...budget } } })
  configure({ maxRounds: 1 })
  await ctx.plugin(Registry, { agentsDir: dir })
  const dispatch = ctx.tools.get('use_agent', parent)
  const exec = () => ({ agent: parent, signal: AbortSignal.timeout(8000), toolStep: ToolStep.capture(ctx.tools, parent) })
  const call = options => dispatch.execute({ agent: 'worker', prompt: 'task', ...options }, exec())
  await assert.rejects(call({ fresh: true }), /maxRounds=1/)
  assert.equal(executions, 1)
  assert.equal(script.calls, 1)
  const [first] = await ctx.subagents.listDescendants(parent.id)
  assert.match(lookup(dir, first.id).limit, /maxRounds=1/)
  await assert.rejects(call({}), /Budget exhausted/)
  assert.equal(script.calls, 1)
  script.action = 'hang'
  configure({ timeoutMs: 500 })
  await assert.rejects(call({ fresh: true }), /timeoutMs=500/)
  assert.equal(script.calls, 2)
  script.action = 'reply'
  configure({ maxRounds: 1 })
  const bg = await call({ background: true })
  await ctx.subagents.waitForTreeWork(parent)
  await parent.whenIdle()
  const ask = ctx.tools.get('ask_agent', parent)
  const follow = () => ask.execute({ agent_id: bg.subagentId, message: 'next', timeout: 3 }, exec())
  assert.equal((await follow()).output[0].text, 'ok')
  await ctx.subagents.waitForTreeWork(parent)
  await parent.whenIdle()
  assert.equal(script.calls, 4)
  configure({ maxRounds: 2 })
  await assert.rejects(follow(), /restrictions changed/)
  assert.equal(script.calls, 4)
  configure({ maxRounds: 1 })
  script.action = 'interrupt'
  await assert.rejects(call({ fresh: true }), /token limit/)
  const prior = (await ctx.subagents.listDescendants(parent.id)).at(-1)
  script.action = 'probe'
  await assert.rejects(call({ resume: true }), /maxRounds=1/)
  assert.equal(executions, 2)
  assert.match(lookup(dir, prior.id).limit, /maxRounds=1/)
  assert.equal(script.calls, 6)
  console.log('guard-host: PASS — probe, auto-resume blocked, timeout, follow-up and resumed budgets, changed policy refused')
} finally {
  await host.dispose()
  if (prevHome === undefined) delete process.env.DSH_HOME
  else process.env.DSH_HOME = prevHome
  assert.equal(resolve(root), root)
  assert(root.startsWith(join(tmpdir(), 'registry-budget-')))
  await rm(root, { recursive: true, force: true })
}
