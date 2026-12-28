// Windows, 0.4 registry SDK. Real program workers and file/shell tools; only model output is scripted.
import assert from 'node:assert/strict'
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Context } from '@deepseek-ai/cordis'
import { SessionId } from '@deepseek-ai/dsh-session'
import { ToolStep } from '@deepseek-ai/dsh-tools/pipeline'
import { LlmAdapter } from '@deepseek-ai/dsh-llm'
import * as Registry from '../lib/index.js'
import { listAgentFiles } from '../lib/agents-dir.js'
import { savePolicy } from '../lib/policy.js'
import { hostFixture } from './host-parent.mjs'

class Scripted extends LlmAdapter {
  async resolveModel(provider, id) { return { provider, id, name: id, reasoning: { efforts: [{ id: 'high', name: 'High' }] } } }
  async *stream(options) {
    if (this.backgroundReply) {
      yield* this.reply(options.model === 'child' ? this.backgroundReply : 'settlement received')
      return
    }
    assert.deepEqual(options.tools?.map(t => t.name), ['run_code'])
    if (this.role.meta.name === 'analyst') {
      assert.equal(options.model, 'child')
      assert.equal(options.reasoningEffort, 'high')
    }
    assert.ok(JSON.stringify(options.messages).includes(this.role.body.split('\n')[0]))
    if (this.program) {
      const args = JSON.stringify({ code: this.program, description: 'Exercise allowed role bindings in isolation' })
      this.program = undefined
      const block = { type: 'tool-call', id: 'inner', name: 'run_code', arguments: args }
      yield { type: 'block-start', index: 0, blockType: 'tool-call' }
      yield { type: 'tool-call-delta', index: 0, id: block.id, name: block.name, argumentsDelta: args }
      yield { type: 'block-end', index: 0, block }
      yield { type: 'finish', reason: { kind: 'tool-calls' } }
      return
    }
    const result = JSON.stringify(options.messages.at(-1))
    assert.match(result, /verified-role-result/, result)
    yield* this.reply('verified child')
  }
  *reply(text) {
    yield { type: 'block-start', index: 0, blockType: 'text' }
    yield { type: 'text-delta', index: 0, text }
    yield { type: 'block-end', index: 0, block: { type: 'text', text } }
    yield { type: 'finish', reason: { kind: 'stop' } }
  }
}

const root = await mkdtemp(join(tmpdir(), 'registry-ptc-'))
const previous = process.cwd()
const oldHome = process.env.DSH_HOME
const ctx = new Context()
const host = hostFixture(ctx)
async function mount(name, config) {
  const plugin = await import(`@deepseek-ai/dsh-${name}`)
  await ctx.plugin(plugin.default ?? plugin, config)
}
try {
  process.chdir(root)
  process.env.DSH_HOME = root
  const agentsDir = join(root, 'agents')
  await mount('session-store')
  await mount('session-persistence-jsonl', { root: join(root, 'sessions') })
  for (const name of ['session-data-persisted', 'session-projection', 'session-query', 'system-prompt', 'tools',
    'fs-local', 'working-directory', 'llm', 'agent', 'agent-loop', 'subagent', 'subagent-spawn-in-process', 'skill',
    'subprocess-local', 'sandbox-local', 'shell-env', 'pwsh-local', 'tool-fs']) await mount(name)
  await mount('sandbox-policy', { mode: 'danger-full-access', workspaceRoot: root })
  await mount('ptc-runtime-node', { disableNodeApi: true })
  await mount('tool-registry-ptc')
  await mount('tool-pwsh', { enableRunInBackground: false })
  const script = new Scripted()
  ctx.llm.registerAdapter(['smoke'], script)
  await ctx.plugin(Registry, { agentsDir })
  const parent = await host.openParent(SessionId('program-parent'))
  const roles = listAgentFiles(agentsDir).agents
  assert.equal(roles.length, 5)
  const policy = { depthPolicy: 'host', delegationMode: 'smart', roles: {
    analyst: { allowTools: ['read'] }, reviewer: { allowTools: ['read'] },
    developer: { allowTools: ['write', 'edit', 'apply_patch'] }, tester: { allowTools: ['pwsh'] },
  } }
  savePolicy(agentsDir, policy)
  parent.ctx.tools.restrict({ deny: ['apply_patch'] })
  let seq = 0
  async function run(code) {
    const toolStep = ToolStep.capture(ctx.tools, parent)
    const assembly = await ctx.systemPrompt.assemble({ scope: parent, toolStep })
    assert.match(assembly.sections.map(s => s.text).join('\n'), /from the `use_agent` roster/)
    const args = JSON.stringify({ code, description: 'Check registered custom role capabilities' })
    const { results } = await ctx.tools.execute({ agent: parent, signal: AbortSignal.timeout(30000), toolStep,
      calls: [{ type: 'tool-call', id: `outer-${++seq}`, name: 'run_code', arguments: args }] })
    const { result } = results[0]
    const text = result.content.map(block => block.text).join('')
    assert.ok(!result.isError, text)
    return text
  }
  const roster = await run('inspect((await tools.list_custom_agents({})).agents.map(a => a.name))')
  for (const role of roles) assert.ok(roster.includes(role.meta.name), roster)
  console.log('PASS PTC roster and role guidance')
  const pin = async (model, thinking) => {
    await writeFile(join(root, 'model-profiles.json'), JSON.stringify({ profiles: [
      { name: 'offline', agents: { analyst: { model, thinking } } },
    ] }))
  }
  await writeFile(join(root, '.dsh-profile'), 'offline')
  const diagnostic = `inspect((await tools.list_custom_agents({name:'analyst',check_route:true})).agents[0].routeCheck.status)`
  await pin('absent/child', 'high')
  assert.match(await run(diagnostic), /missing-provider/)
  await pin('smoke/child', 'low')
  assert.match(await run(diagnostic), /unsupported-effort/)
  await assert.rejects(run(`await tools.use_agent({agent:'analyst',prompt:'do not start',fresh:true})`), /does not support reasoning effort low/)
  assert.equal((await ctx.subagents.listDescendants(parent.id)).length, 0)
  await pin('smoke/child', 'high')
  assert.match(await run(diagnostic), /resolved/)
  console.log('PASS PTC workspace override, provider and effort rejection before dispatch')
  const file = join(root, 'sample.txt')
  await writeFile(file, 'sample')
  const pathArg = JSON.stringify(file)
  for (const [name, program] of [
    ['analyst', `if (tools.write || tools.pwsh) throw Error('not read-only'); if ((await tools.read({file_path:${pathArg}})).lines[0].text !== 'sample') throw Error('bad input')`],
    ['architect', `if (!tools.write || !tools.read) throw Error('missing defaults')`],
    ['developer', `await tools.write({file_path:${pathArg}, content:'before'}); await tools.edit({file_path:${pathArg}, old_string:'before', new_string:'after'})`],
    ['reviewer', `if (tools.edit || tools.write || (await tools.read({file_path:${pathArg}})).lines[0].text !== 'after') throw Error('bad review')`],
    ['tester', `const r = await tools.pwsh({description:'Run isolated Node regression test',command:'node --test sample.test.mjs'}); if (r.exitCode !== 0 || !r.stdout.text.includes('pass 1')) throw Error(JSON.stringify(r))`],
  ]) {
    if (name === 'tester') await writeFile(join(root, 'sample.test.mjs'), `import { readFileSync } from 'node:fs'; import test from 'node:test'; test('verification', () => { if (readFileSync('sample.txt','utf8') !== 'after') throw Error('wrong') })`)
    script.role = roles.find(role => role.meta.name === name)
    script.program = `if (tools.use_agent || tools.apply_patch) throw Error('unexpected grant'); ${program}; inspect('verified-role-result')`
    const text = await run(`inspect((await tools.use_agent({agent:'${name}',prompt:'exercise role',fresh:true})).output)`)
    assert.match(text, /verified child/)
    if (name === 'developer') assert.equal(await readFile(file, 'utf8'), 'after')
    console.log('PASS PTC', name)
  }

  // Run through the host pipeline: directly calling execute() skips lossless JSON validation.
  script.backgroundReply = 'first answer'
  await run(`const bg = await tools.use_agent({agent:'analyst',prompt:'background query',background:true})`)
  await ctx.subagents.waitForTreeWork(parent)
  await parent.whenIdle()
  const first = await run(`const first = await tools.get_agent_result({agent_id:bg.subagentId});
    if (first.agentId !== bg.subagentId || first.status !== 'completed' || 'messageId' in first) throw Error(JSON.stringify(first));
    inspect(first.text)`)
  assert.match(first, /first answer/)
  script.backgroundReply = 'second answer'
  const followUp = await run(`const reply = await tools.ask_agent({agent_id:bg.subagentId,message:'follow up',timeout:5});
    const result = await tools.get_agent_result({agent_id:bg.subagentId,message_id:reply.messageId});
    if (!reply.messageId || result.messageId !== reply.messageId || result.status !== 'completed') throw Error(JSON.stringify(result));
    inspect(result.text)`)
  assert.match(followUp, /second answer/)
  await ctx.subagents.waitForTreeWork(parent)
  await parent.whenIdle()
  console.log('PASS PTC result query: first answer without a receipt, follow-up with exact receipt')
} finally {
  process.chdir(previous)
  if (oldHome === undefined) delete process.env.DSH_HOME
  else process.env.DSH_HOME = oldHome
  await host.dispose()
  await rm(root, { recursive: true, force: true })
}
