// Registry-root hosts. Run with --import ./test/host-sdk-imports.mjs; only the model is scripted.
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Context } from '@deepseek-ai/cordis'
import { SessionId } from '@deepseek-ai/dsh-session'
import { ToolStep } from '@deepseek-ai/dsh-tools/pipeline'
import { LlmAdapter } from '@deepseek-ai/dsh-llm'
import * as Registry from '../lib/index.js'
import { hostFixture } from './host-parent.mjs'
import { listAgentFiles } from '../lib/agents-dir.js'

class Scripted extends LlmAdapter {
  interruptNext = false
  childCalls = 0
  expectedRole = undefined
  async resolveModel(provider, id) { return { provider, id, name: id } }
  async *stream(options) {
    const text = options.model === 'child' ? 'child reply' : 'parent reply'
    if (this.expectedRole) {
      assert.equal(options.model, 'parent', 'a bundled role inherits the parent route')
      const messages = JSON.stringify(options.messages)
      assert.ok(messages.includes(this.expectedRole.body.split('\n')[0]), this.expectedRole.meta.name)
      assert.ok(!options.tools?.some(t => ['subagent', 'use_agent'].includes(t.name)), 'bundled role is a leaf')
    }
    if (options.model === 'child') {
      assert.match(JSON.stringify(options.messages), /Worker persona/)
      this.childCalls++
      assert.ok(!options.tools?.some(t => ['subagent', 'use_agent'].includes(t.name)), 'leaf cannot delegate')
    }
    yield { type: 'block-start', index: 0, blockType: 'text' }
    yield { type: 'text-delta', index: 0, text }
    yield { type: 'block-end', index: 0, block: { type: 'text', text } }
    yield { type: 'usage', usage: { inputTokens: 10, outputTokens: 4 } }
    const limited = this.interruptNext && options.model === 'child'
    if (limited) this.interruptNext = false
    yield { type: 'finish', reason: { kind: limited ? 'max-tokens' : 'stop' } }
  }
}

import { spawnSync } from 'node:child_process'
const recover = process.argv[2] === '--recover'
const root = recover ? process.argv[3] : await mkdtemp(join(tmpdir(), 'registry-root-'))
const ctx = new Context()
const host = hostFixture(ctx)
async function mount(name, config) {
  const plugin = await import(`@deepseek-ai/dsh-${name}`)
  await ctx.plugin(plugin.default ?? plugin, config)
}
async function run() {
  const agentsDir = join(root, 'agents')
  if (!recover) {
    await mkdir(agentsDir)
    await writeFile(join(agentsDir, 'worker.md'), '---\nname: worker\ndisplay_name: Worker One\nmodel: smoke/child\ndeep: 3\n---\nWorker persona.\n')
  }
  await mount('session-store')
  await mount('session-persistence-jsonl', { root: join(root, 'sessions') })
  for (const name of ['session-data-persisted', 'session-projection', 'session-query', 'system-prompt', 'tools',
    'tool-registry-native', 'fs-local', 'working-directory', 'llm', 'agent', 'agent-loop', 'subagent',
    'subagent-spawn-in-process', 'skill']) await mount(name, name === 'subagent' ? { maxDepth: 3 } : undefined)
  const script = new Scripted()
  ctx.llm.registerAdapter(['smoke'], script)
  await mount('tool-subagent', { provider: 'spawn', toolName: 'subagent' })
  const parent = await host.openParent(SessionId('registry-parent'), { resume: recover })
  if (recover) {
    await ctx.plugin(Registry, { agentsDir })
    const exec = { agent: parent, signal: AbortSignal.timeout(15000) }
    const bg = process.argv[4]
    const query = ctx.tools.get('get_agent_result', parent)
    const previous = await query.execute({ agent_id: bg, message_id: process.argv[5] }, exec)
    assert.equal(previous.text, 'child reply')
    assert.equal(previous.status, 'completed')
    assert.equal(ctx.agents.get(SessionId(bg)), undefined, 'read-only inspection must not materialize a child')
    const restored = await ctx.tools.get('ask_agent', parent).execute({ agent_id: bg, message: 'after restart', timeout: 3 }, exec)
    assert.equal(restored.output[0].text, 'child reply')
    await ctx.subagents.waitForTreeWork(parent)
    await parent.whenIdle()
    assert.equal(ctx.agents.get(SessionId(bg)), undefined)
    const beforeNative = script.childCalls
    await ctx.subagents.sendMessage(parent, SessionId(bg), [{ type: 'text', text: 'native delivery' }], { signal: exec.signal })
    await ctx.subagents.waitForTreeWork(parent)
    await parent.whenIdle()
    assert.equal(script.childCalls, beforeNative + 1, 'native cold wake restores the verified persona and request leaf')
    const resumed = await ctx.tools.get('use_agent', parent).execute({ agent: 'worker', prompt: 'continue', resume: true }, exec)
    assert.equal(resumed.subagentId, process.argv[6])
    assert.equal(resumed.output.at(-1).text, 'child reply')
    console.log('PASS fresh process: stored receipt, native and plugin cold wake, request leaf, same-ID foreground resume')
    return
  }
  const assemble = (toolStep = ToolStep.capture(ctx.tools, parent)) => ctx.systemPrompt.assemble({ scope: parent, toolStep })
  const text = assembly => assembly.sections.map(s => s.text).join('\n')
  const before = ToolStep.capture(ctx.tools, parent)
  const baseline = text(await assemble(before))
  const registry = await ctx.plugin(Registry, { agentsDir })
  const dispatch = ctx.tools.get('use_agent', parent)
  const ask = ctx.tools.get('ask_agent', parent)
  assert.ok(dispatch && ask, 'plugin must register both tools')
  const exec = { agent: parent, signal: AbortSignal.timeout(15000) }
  assert.equal(ctx.subagents.resolveMaxDepth(), 3)
  const call = args => dispatch.execute({ agent: 'worker', prompt: 'do the task', ...(args.resume ? {} : { deep: 0 }), ...args }, exec)
  assert.equal((await call({ fresh: true })).output[0].text, 'child reply')
  script.interruptNext = true
  await assert.rejects(call({ fresh: true }), /token limit/)
  const children = await ctx.subagents.listDescendants(parent.id)
  await assert.rejects(call({ resume: true, deep: 3 }), /restrictions changed/)
  const resumed = await call({ resume: true })
  assert.match(resumed.output[0].text, /Resumed from the interrupted prior run/)
  assert.equal(resumed.output.at(-1).text, 'child reply')
  assert.deepEqual((await ctx.subagents.listDescendants(parent.id)).map(r => r.id), children.map(r => r.id))
  const bg = await call({ background: true })
  assert.equal(await ctx.subagents.resolveName(parent, bg.subagentName, exec.signal), bg.subagentId)
  assert.ok(bg.output[0].text.includes(`agent=${JSON.stringify(bg.subagentName)}`))
  assert.ok(bg.output[0].text.includes(`agent_id=${JSON.stringify(bg.subagentId)}`))
  await ctx.subagents.waitForTreeWork(parent)
  await parent.whenIdle()
  const reply = await ask.execute({ agent_id: bg.subagentId, message: 'follow up', timeout: 3 }, exec)
  assert.equal(reply.output[0].text, 'child reply')
  await ctx.subagents.waitForTreeWork(parent)
  await parent.whenIdle()
  assert.equal(text(await assemble(before)), baseline, 'a step captured before registration cannot call the new tools')
  const guided = text(await assemble())
  assert.match(guided, /from the `use_agent` roster/)
  assert.match(guided, /Use `ask_agent`/)
  assert.match(guided, /concurrency limit/)
  assert.doesNotMatch(guided, /Start independent delegations with `subagent`/)
  const shadow = parent.ctx.tools.register({ ...ask, description: 'unrelated tool' })
  const shadowed = await assemble()
  assert.doesNotMatch(text(shadowed), /Use `ask_agent`/)
  assert.doesNotMatch(JSON.stringify(shadowed.tools.find(t => t.name === 'use_agent')), /ask_agent|send_message/)
  await shadow()
  const hide = parent.ctx.tools.restrict({ deny: ['use_agent'] })
  assert.equal(text(await assemble()), baseline)
  await hide()
  script.interruptNext = true
  await assert.rejects(call({ fresh: true }), /token limit/)
  const interrupted = (await ctx.subagents.listDescendants(parent.id)).at(-1).id
  await registry.dispose()
  assert.equal(text(await assemble()), baseline)
  console.log('host-registry: PASS — native root, exact step, foreground, leaf, cold resume, background, follow-up, unmount')
  const defaultsDir = join(root, 'defaults')
  const defaults = await ctx.plugin(Registry, { agentsDir: defaultsDir })
  const { agents, broken } = listAgentFiles(defaultsDir)
  assert.deepEqual(broken, [])
  assert.deepEqual(agents.map(a => a.meta.name).sort(), ['analyst', 'architect', 'developer', 'reviewer', 'tester'])
  const useDefault = ctx.tools.get('use_agent', parent)
  for (const role of agents) {
    script.expectedRole = role
    const result = await useDefault.execute({ agent: role.meta.name, prompt: 'check role', fresh: true }, exec)
    assert.equal(result.output[0].text, 'parent reply')
  }
  script.expectedRole = undefined
  await defaults.dispose()
  console.log('PASS seeded roles: five personas, inherited model and no nested delegation')
  return [bg.subagentId, reply.messageId, interrupted]
}
try {
  const ids = await run().finally(() => host.dispose())
  if (!recover) {
    const child = spawnSync(process.execPath, [...process.execArgv, process.argv[1], '--recover', root, ...ids], { stdio: 'inherit', timeout: 30000 })
    assert.ifError(child.error)
    assert.equal(child.status, 0)
  }
} finally {
  if (!recover) await rm(root, { recursive: true, force: true })
}
