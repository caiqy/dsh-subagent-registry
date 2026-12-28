import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { registerProgramSnapshot } from '../src/program-tools.ts'
import { savePolicy } from '../src/policy.ts'
import { guardFailure, installGuard, planGuard } from '../src/guard.ts'
import { installChildCompositionListener, reserveChildComposition } from '../src/host-compat.ts'

const entry = name => ({ name, execute() {} })
function fixture(maxDepth = 3) {
  const events = new Map()
  const agents = new Map()
  const entries = ['read', 'write', 'delegate', 'ask', 'workflow', 'subagent_fork'].map(entry)
  const ctx = {
    agents,
    on(key, fn) { events.set(key, fn); return () => events.delete(key) },
    subagents: { startActivation() {}, resolveMaxDepth: () => maxDepth, getProvider: () => ({ continuable: true }) },
    tools: { getAll: () => entries, guard() {}, restrict() {} },
  }
  function agent(depth, id = `agent-${depth}`) {
    const hooks = new Map()
    const a = {
      id, options: {}, session: { header: { delegationDepth: depth, parentSession: `agent-${depth - 1}` } },
      canceled: 0, cancel() { this.canceled++ }, hooks,
      ctx: {
        systemPrompt: { getSectionOrder() {}, section({ text }) { a.persona = text } },
        tools: { guard(fn) { a.guard = fn }, restrict(filter) { a.filter = filter } },
        on(key, fn) { hooks.set(key, fn) }, effect(fn) { a.dispose = fn() },
      },
    }
    agents.set(id, a)
    return a
  }
  const parent = agent(0)
  const plan = (role = {}, options = {}, caller = parent, depthPolicy = 'host') => planGuard(ctx, caller, {
    agentName: 'worker', provider: 'spawn', deep: 1, toolName: 'delegate', askToolName: 'ask',
    policy: { depthPolicy, roles: { worker: role } }, ...options,
  })
  return { ctx, agent, entries, events, parent, plan }
}

test('absolute cap is monotone down the tree; request deep only tightens; relative is opt-in', () => {
  const { agent, plan } = fixture()
  const child = agent(1)
  const first = plan({}, { deep: 1, requestDeep: 15 })
  assert.equal(first.maxDepth, 2)
  assert.ok(first.toolFilter.allow.includes('delegate'))
  installGuard(child, first)
  const last = plan({}, { deep: 30 }, child)
  assert.equal(last.maxDepth, 2)
  assert.ok(!last.toolFilter.allow.includes('delegate'))
  const grandchild = agent(2)
  installGuard(grandchild, last)
  assert.throws(() => plan({}, {}, grandchild), /exceeds maxDepth/)
  assert.throws(() => plan({}, {}, child, 'root'), /exceeds maxDepth/)
  assert.equal(plan({}, { deep: 7 }, child, 'relative').maxDepth, 9)
  assert.equal(plan({}, { deep: 6, requestDeep: 0 }).maxDepth, 1)
  assert.throws(() => plan({}, { deep: -1 }), /invalid deep/)
  assert.equal(fixture(1).plan().maxDepth, 1)
  assert.throws(() => fixture(0).plan(), /exceeds maxDepth/)
})

test('step, live surface, role and ancestor intersect; deny covers alias and shadow', () => {
  const { agent, entries, parent, plan } = fixture()
  const alias = { name: 'save', execute: entries[1].execute }
  const fork = { name: 'other', origin: entries[5] }
  entries.push(alias, fork, { ...entry('spawn_by_name'), guidance: { section: 'tool:subagent' } })
  const toolStep = { agent: parent, declares: tool => tool.name !== 'delegate' }
  const guard = plan({ denyTools: ['write', 'ask_agent'] }, { toolStep })
  assert.deepEqual(guard.toolFilter.allow, ['read'])
  assert.deepEqual(plan({ allowTools: ['use_agent', 'unregistered'] }).toolFilter.allow, ['delegate'])
  assert.deepEqual(plan({ allowTools: [] }).toolFilter.allow, [])
  const child = agent(1)
  installGuard(child, guard)
  assert.equal(child.guard({ name: 'read', definition: entries[0] }), undefined)
  assert.match(child.guard({ name: 'read', definition: entry('read') }), /denied/)
  assert.match(child.guard({ name: 'save', definition: alias }), /denied/)
  assert.deepEqual(plan({ allowTools: ['read', 'write'] }, {}, child).toolFilter.allow, ['read'])
  assert.throws(() => installGuard(agent(1), JSON.parse(JSON.stringify(guard))), /freshly verified/)
})

test('denied definitions block aliases even when only one side of the step knows the original', () => {
  const { parent, entries, plan } = fixture()
  const [read, write] = entries
  const save = { name: 'save', execute: write.execute }
  const check = (current, declarations) => {
    entries.splice(0, entries.length, ...current)
    const toolStep = { agent: parent, declarations, declares: t => declarations.includes(t) }
    assert.deepEqual(plan({ denyTools: ['write'] }, { toolStep }).toolFilter.allow, ['read'])
  }
  check([write, read, save], [read, save])
  check([read, save], [write, read, save])
})

test('PTC with opaque bindings cannot grant any tools or accept an explicit tool policy', () => {
  const { agent, ctx, entries, parent, plan } = fixture()
  ctx.tools.getAll = () => [entry('run_code')]
  const toolStep = { agent: parent, declares: () => true }
  const guard = plan({}, { toolStep })
  assert.equal(guard.opaquePTC, true)
  assert.deepEqual(guard.toolFilter.allow, [])
  const child = agent(1)
  installGuard(child, guard)
  assert.match(child.guard({ name: 'read', definition: entries[0] }), /denied/)
  assert.match(child.guard({ name: 'run_code' }), /denied/)
  assert.throws(() => plan({ allowTools: ['read'] }), /PTC tool bindings/)
  assert.throws(() => plan({ denyTools: ['write'] }), /PTC tool bindings/)
})

test('PTC: pin scoped definitions, recheck before dispatch and reject stale transports and aliases', () => {
  const { ctx, parent, agent, plan, entries } = fixture()
  const [read, write, dispatch] = entries
  const root = entry('run_code')
  const extra = entry('extra')
  const alias = { ...write, name: 'save' }
  const registrations = new Map([read, write, dispatch, alias, extra].map(t => [t.name, t]))
  ctx.tools.get = name => name === root.name ? root : undefined
  ctx.tools.getAll = () => [root]
  ctx.tools.getRegistration = name => registrations.get(name)
  const dir = mkdtempSync(join(tmpdir(), 'ptc-step-'))
  try {
    const role = { allowTools: ['read', 'write', 'pwsh', 'save', 'extra'], denyTools: ['write'] }
    savePolicy(dir, { depthPolicy: 'host', delegationMode: 'smart', roles: { worker: role } })
    let capture
    ctx.systemPrompt = { tools(provider) { capture = provider } }
    registerProgramSnapshot(ctx, { agentsDir: dir, toolName: 'delegate' })
    const toolStep = { agent: parent, declares: t => t === root }
    const opts = { toolStep, deep: 0 }
    assert.throws(() => plan(role, opts), /PTC tool bindings/)
    capture({ scope: parent, toolStep })
    assert.deepEqual(plan(role, opts).toolFilter.allow, ['extra', 'read'])
    assert.ok(!plan({}, opts).toolFilter.allow.includes('extra'), 'another role cannot expand defaults')
    registrations.delete('write')
    registrations.set('pwsh', entry('pwsh'))
    registrations.set('extra', entry('extra'))
    capture({ scope: parent, toolStep })
    const guard = plan(role, opts)
    assert.deepEqual(guard.toolFilter.allow, ['read'])
    const child = agent(1)
    installGuard(child, guard)
    assert.equal(child.guard({ name: 'run_code', definition: root }), undefined)
    assert.match(child.guard({ name: 'run_code', definition: entry('run_code') }), /denied/)
    assert.match(child.guard({ name: 'write', definition: write }), /denied/)
    assert.match(child.guard({ name: 'read', definition: entry('read') }), /denied/)
    registrations.delete('read')
    assert.deepEqual(plan(role, opts).toolFilter.allow, [])
    assert.throws(() => plan(role, { toolStep: { ...toolStep, agent: child } }), /invalid parent/)
  } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('old SDK restrict names exclude scope-local and unknown entries, preserving deny-all', () => {
  const { ctx, entries, plan } = fixture()
  ctx.tools = { schemas: scope => scope ? entries : [entries[0], entries[2]],
    get: name => entries.find(e => e.name === name), guard() {}, restrict() {} }
  assert.deepEqual(plan().toolFilter.allow, ['delegate', 'read'])
  assert.deepEqual(plan({ allowTools: ['unknown'] }).toolFilter.allow, [])
  delete ctx.subagents.startActivation
  assert.throws(() => plan({ allowTools: [] }), /cannot enforce/)
  assert.throws(() => plan({ budgetEnabled: true, timeoutMs: 10 }), /cannot enforce/)
})

test('only selected activations count model rounds; next activation gets a fresh budget', async () => {
  const { agent, parent, plan } = fixture()
  const role = { budgetEnabled: true, maxRounds: 1 }
  assert.equal(plan({}, { maxRounds: 2 }).budget, undefined)
  assert.equal(plan({ budgetEnabled: true }, { maxRounds: 2 }).budget.maxRounds, 2)
  assert.throws(() => plan({ budgetEnabled: true }), /requires maxRounds/)
  for (let i = 0; i < 2; i++) {
    const child = agent(1)
    const reasons = []
    const guard = plan(role, { maxRounds: 2, onLimit: reason => reasons.push(reason) })
    installGuard(child, guard)
    const request = agent => child.hooks.get('agent/request')({ agent }, async () => 'ok')
    assert.equal(await request(parent), 'ok')
    assert.equal(await request(child), 'ok')
    await assert.rejects(request(child), /maxRounds=1/)
    await assert.rejects(request(child), /maxRounds=1/)
    assert.equal(child.canceled, 1)
    assert.deepEqual(reasons, [guardFailure(guard)])
    assert.equal(parent.canceled, 0)
  }
})

test('timeout cancels once despite reporting failure and is cleared on scope release', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const { agent, plan } = fixture()
  const budget = { budgetEnabled: true, timeoutMs: 100 }
  const child = agent(1)
  const released = agent(1)
  const guard = plan(budget, { onLimit() { throw new Error('journal unavailable') } })
  installGuard(child, guard)
  installGuard(released, plan(budget))
  released.dispose()
  t.mock.timers.tick(100)
  assert.equal(child.canceled, 1)
  assert.equal(released.canceled, 0)
  assert.match(guardFailure(guard), /timeoutMs=100/)
})

test('reservation is single-use; cold rejection blocks the actual step, native children unaffected', async () => {
  const { agent, ctx, events, parent, plan } = fixture()
  const first = agent(1)
  const guard = plan()
  reserveChildComposition(first.id, parent.id, { persona: 'worker', guard, toolFilter: guard.toolFilter })
  const release = installChildCompositionListener(ctx, ({ id }) => {
    if (id === first.id) throw new Error('binding changed')
  })
  const start = a => events.get('subagent/start')({ id: a.id, local: true })
  start(first)
  assert.equal(first.persona, 'worker')
  assert.deepEqual(first.filter, guard.toolFilter)
  const cold = agent(1)
  start(cold)
  const pre = cold.hooks.get('agent/pre-step')
  assert.deepEqual(await pre({ agent: cold }, () => assert.fail('must not start')), { kind: 'reject' })
  const native = agent(1, 'native')
  start(native)
  assert.equal(native.hooks.size, 0)
  release()
  assert.equal(events.size, 0)
})
