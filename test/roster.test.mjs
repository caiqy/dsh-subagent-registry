import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { listCustomAgentsTool, watchRoster } from '../src/roster.ts'
import { savePolicy } from '../src/policy.ts'
import { runAgentTool } from '../src/tool-run-agent.ts'

const home = mkdtempSync(join(tmpdir(), 'registry-roster-'))
const oldHome = process.env.DSH_HOME
process.env.DSH_HOME = home
const agentsDir = join(home, 'agents')
const cwd = join(home, 'client')
mkdirSync(agentsDir)
mkdirSync(cwd)
const write = (name, description = 'check code', body = 'private instructions', model = 'original/model') => {
  writeFileSync(join(agentsDir, `${name}.md`), [
    '---', `name: ${name}`, `description: ${description}`, `model: ${model}`,
    'thinking: low', 'deep: 0', 'maxRounds: 7', '---', body,
  ].join('\n'))
}
try {
  write('audit', 'a'.repeat(600))
  write('hidden')
  write('other', 'review', 'secret', 'https://server/?credential=secret')
  writeFileSync(join(agentsDir, 'broken.md'), 'malformed')
  writeFileSync(join(cwd, '.dsh-profile'), 'test')
  writeFileSync(join(home, 'model-profiles.json'), JSON.stringify({
    profiles: [{ name: 'test', agents: { audit: { model: 'custom/reasoner', thinking: 'high' } } }],
  }))
  savePolicy(agentsDir, { depthPolicy: 'host', delegationMode: 'smart', roles: {
    audit: { budgetEnabled: true, denyTools: ['private_tool'], allowTools: [], timeoutMs: 9000 },
    other: { budgetEnabled: false, maxRounds: 5 },
  } })
  let disabled = ['hidden']
  const cfg = { agentsDir, provider: 'spawn', toolName: 'delegate', disabledAgents: { get: () => disabled } }
  let definition = { name: 'delegate' }
  const agent = { session: { header: { cwd } } }
  const visible = definition
  const ctx = { tools: { get: (name, scope) => scope === agent && name === 'delegate' ? visible : undefined } }
  const list = listCustomAgentsTool(ctx, cfg, () => definition)
  const exec = { agent, toolStep: { agent, declares: tool => tool === visible } }
  const first = await list.execute({ limit: 1 }, exec)
  assert.equal(first.total, 2)
  assert.equal(first.nextCursor, 1)
  assert.equal(first.agents[0].description.length, 140)
  assert.deepEqual(first.agents[0], { name: 'audit', description: 'a'.repeat(139) + '…', model: 'custom/reasoner',
    thinking: 'high', background: false, deep: 0, maxRounds: 7, timeoutMs: 9000, allowCount: 0, denyCount: 1 })
  const next = await list.execute({ cursor: first.nextCursor }, exec)
  assert.equal(next.agents[0].name, 'other')
  assert.equal(next.agents[0].model, 'not disclosed')
  assert.equal(next.agents[0].maxRounds, undefined)
  assert.equal(next.nextCursor, undefined)
  assert.doesNotMatch(JSON.stringify([first, next]), /private|secret|http:|https:|credential|broken|hidden|registry-roster-/)
  assert.equal((await list.execute({ name: 'audit' }, exec)).agents[0].description.length, 600)
  const signal = new AbortController().signal
  const check = async (name = 'audit') => (await list.execute({ name, check_route: true }, { ...exec, signal })).agents[0].routeCheck
  let probes = 0
  let provider = 'custom'
  let effort = 'high'
  ctx.get = () => ({
    listProviders: () => [{ id: provider }],
    async resolveModelInfo(p, id) {
      probes++
      if (p !== 'custom' || id !== 'reasoner') throw new Error('https://private/?credential=secret')
      return { reasoning: { efforts: [{ id: effort }] } }
    },
  })
  await list.execute({}, exec)
  await assert.rejects(list.execute({ check_route: true }, exec), /exact role name/)
  assert.equal(probes, 0)
  assert.equal((await check()).status, 'resolved')
  effort = 'low'
  assert.equal((await check()).status, 'unsupported-effort')
  provider = 'different'
  assert.equal((await check()).status, 'missing-provider')
  provider = 'https:'
  const failed = await check('other')
  assert.equal(failed.status, 'unresolved')
  assert.doesNotMatch(JSON.stringify(failed), /private|secret|credential|https:/)
  await assert.rejects(list.execute({ name: 'audit', check_route: true }, { ...exec, signal: AbortSignal.abort() }), { name: 'AbortError' })
  console.log('roster: PASS — exact optional route metadata, effort, missing provider, cancellation and redaction')
  disabled = ['audit']
  assert.equal((await list.execute({ name: 'audit' }, exec)).total, 0)
  await assert.rejects(list.execute({ limit: 21 }, exec), /limit/)
  await assert.rejects(list.execute({}, { agent, toolStep: { agent, declares: () => false } }), /unavailable/)
  definition = { ...definition }
  await assert.rejects(list.execute({}, exec), /unavailable/)
  console.log('roster: PASS — live filters, pagination, workspace route, safe limits and exact step')

  let refreshes = 0
  let registrations = 0
  let description = runAgentTool(ctx, cfg).description
  let refreshed = Promise.withResolvers()
  const refresh = async () => {
    refreshes++
    const next = runAgentTool(ctx, cfg).description
    if (next !== description) registrations++
    description = next
    refreshed.resolve()
  }
  async function waitForChange() {
    let timer
    try {
      await Promise.race([refreshed.promise, new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error('external change not observed')), 3000)
      })])
    } finally { clearTimeout(timer) }
    refreshed = Promise.withResolvers()
  }
  const stop = watchRoster(agentsDir, refresh, 50)
  try {
    for (let n = 0; n < 6; n++) write('hidden', 'check code', `changed persona ${n}`)
    await waitForChange()
    assert.equal(registrations, 0, 'persona changes do not change the tool description')
    write('hidden', 'new description')
    await waitForChange()
    assert.equal(registrations, 1)
    assert.match(description, /new description/)
    assert.equal(refreshes, 2, 'coalesce save bursts')
    write('hidden', 'should not appear')
    await delay(10)
  } finally { stop() }
  write('new-role')
  await delay(120)
  assert.equal(refreshes, 2, 'unmount cancels queued refresh and closes the watcher')
  console.log('roster: PASS — coalesced external refresh, private body ignored, watcher disposed')
} finally {
  if (oldHome === undefined) delete process.env.DSH_HOME
  else process.env.DSH_HOME = oldHome
  rmSync(home, { recursive: true, force: true })
}
