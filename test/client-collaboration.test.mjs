// Source-only regression: no running host, model, browser or user data.
import assert from 'node:assert/strict'
import { createHash, randomUUID } from 'node:crypto'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { registerPresetsRpc } from '../src/presets-rpc.ts'
import { begin, owned, prepareLedger, tokenWindow, updateRun } from '../src/run-ledger.ts'
import { runOwner } from '../src/workspace-scope.ts'
import { messageReply, receiptSummary } from '../src/interactive.ts'
import { savePolicy } from '../src/policy.ts'
import { PresetsController } from '../src/client/presets-state.ts'
import { policyDraft, policyRequest, roleDraft, summarizeRuns } from '../src/client/collaboration-state.ts'

const directory = mkdtempSync(join(tmpdir(), 'registry-panel-'))
try {
  const routes = new Map()
  let refreshes = 0
  const workspace = { id: 'accounted', title: 'Local', path: join(directory, 'a'), sessionIds: ['session-accounted'] }
  const other = { id: 'removed', title: 'Deleted', path: join(directory, 'b'), sessionIds: ['session-removed'] }
  let service = {
    list: () => [workspace],
    get: id => [workspace, other].find(item => item.id === id),
  }
  const log = []
  const sessions = { get(id) { assert.equal(id, workspace.id); return { snapshotEvents: () => log } } }
  await registerPresetsRpc({
    get: name => name === 'workspaceRegistry' ? service : name === 'sessions' ? sessions : undefined,
    connection: { fetch: { register: route => routes.set(route.path, route) } },
  }, directory, async () => { refreshes++ }, () => 'zh')
  async function call(endpoint, payload = null) {
    const method = `subagent-presets/${endpoint}`
    const route = routes.get(`/api/${method}`)
    assert.deepEqual(route.methods, ['POST'])
    const response = await route.fetch(new Request(`http://localhost${route.path}`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ type: 'client-request', rpcId: randomUUID(), method, payload }),
    }))
    assert.equal(response.status, 200)
    return (await response.json()).result.value
  }

  assert.deepEqual((await call('workspaces')).value, [{ id: 'accounted', title: 'Local' }])
  assert.deepEqual((await call('dashboard', { workspaceId: workspace.id })).value, { runs: [] })
  prepareLedger(directory)
  for (const item of [workspace, other]) {
    const parent = { id: `session-${item.id}`, session: { header: { cwd: item.path } } }
    begin(directory, { ...parent, workspaceId: item.id }, item.id, 'reviewer', 'active', true)
    updateRun(directory, item.id, { status: 'completed', durationMs: 1200, tokens: 0, result: `summary:${item.id}` })
  }
  const reply = await call('dashboard', { workspaceId: workspace.id })
  assert.equal(reply.value.runs.length, 1)
  assert.equal(reply.value.runs[0].result, 'summary:accounted')
  assert.doesNotMatch(JSON.stringify(reply), /removed|session-|boundary|revision/)
  for (const payload of [null, {}, { workspaceId: other.id }, { workspaceId: other.path }, { workspaceId: workspace.id, path: other.path }]) {
    assert.equal((await call('dashboard', payload)).ok, false)
  }
  for (const item of [workspace, other]) {
    const parent = { id: `session-${item.id}`, session: { header: { cwd: item.path } } }
    const key = begin(directory, { ...parent, workspaceId: item.id }, item.id, 'reviewer', 'active', true, 0)
    updateRun(directory, item.id, { status: 'received', receiptId: 'receipt' }, key)
  }
  const late = async () => (await call('dashboard', { workspaceId: workspace.id })).value.runs.find(r => r.receiptId)
  updateRun(directory, workspace.id, { team: 'T-123 · assigned' })
  assert.equal((await call('dashboard', { workspaceId: workspace.id })).value.team, 'T-123 · assigned')
  const beforeReply = await late()
  assert.equal(beforeReply.status, 'received')
  assert.equal(beforeReply.resumed, false)
  log.push({ type: 'turn/start', data: { turn: 0 } },
    { type: 'assistant/message', data: { stream: [], usage: { totalTokens: 11 } } },
    { type: 'turn/end', data: { turn: 0, reason: { kind: 'completed' } } })
  log.push({ type: 'turn/start', data: { turn: 1 } }, { type: 'user/message', data: { id: 'receipt' } },
    { type: 'assistant/message', data: { message: { role: 'assistant', content: [{ type: 'text', text: 'secret result' }] }, stream: [], usage: { totalTokens: 13 } } })
  assert.equal((await late()).status, 'partial')
  log.push({ type: 'turn/end', data: { turn: 1, reason: { kind: 'completed' } }, time: beforeReply.startedAt + 250 },
    { type: 'assistant/message', data: { usage: { totalTokens: 50 } } })
  const afterReply = await late()
  assert.equal(afterReply.status, 'completed')
  assert.equal(afterReply.tokens, 13)
  assert.equal(afterReply.durationMs, 250)
  assert.doesNotMatch(JSON.stringify(afterReply), /secret result/)

  // One immediate receipt and one late receipt share the same next-step claim.
  const parent = { id: 'session-accounted', session: { header: { cwd: workspace.path } } }
  const agentId = workspace.id
  const boundary = log.length
  const inputs = ['joint-a', 'joint-b'].map(id => ({ id, role: 'user', content: [] }))
  const splice = (start, removedCount, inserted, outcome) => ({ type: 'agent/inbox/spliced',
    data: { target: 'next-step', start, removedCount, inserted, outcome } })
  const step = () => ({ type: 'assistant/message', data: { usage: { totalTokens: 13 }, stream: [],
    message: { role: 'assistant', content: [{ type: 'text', text: 'joint answer' }] } } })
  log.push({ type: 'turn/start', data: { turn: 2 } }, splice(0, 0, [inputs[0]]), splice(1, 0, [inputs[1]]),
    splice(0, 2, [], 'claimed'), { type: 'step/start', data: { turn: 2, step: 0 } },
    ...inputs.map(data => ({ type: 'user/message', data })), step(),
    { type: 'turn/end', data: { turn: 2, reason: { kind: 'completed' } } })
  for (const [i, input] of inputs.entries()) {
    const key = begin(directory, { ...parent, workspaceId: workspace.id }, agentId, 'reviewer', 'active', true, boundary + i)
    const current = messageReply(log, input.id, boundary + i)
    assert.equal(current.output[0].text, 'joint answer')
    const patch = i ? { status: 'received' } : receiptSummary(current, Date.now())
    updateRun(directory, agentId, { ...patch, receiptId: input.id }, key)
  }
  const snapshot = (await call('dashboard', { workspaceId: workspace.id })).value.runs
  const joint = snapshot.filter(r => r.receiptId?.startsWith('joint-'))
  const usage = rows => summarizeRuns(rows).get('reviewer').tokens
  assert.equal(joint.length, 2)
  assert.ok(joint.every(r => r.tokens === 13 && r.status === 'completed'))
  assert.deepEqual(usage(joint), { total: 13, count: 2 })
  assert.equal(usage(snapshot).total, 26, 'earlier independent 13-token event must also count')
  assert.equal(usage([...joint, { ...joint[0], agentId: 'other' }]).total, 26)
  // An initial activation and two overlapping receipt suffixes, with identical token values.
  const events = [{ type: 'turn/start', data: { turn: 1 } }, step(), { type: 'user/message', data: inputs[0] }, step(),
    { type: 'step/start', data: { turn: 1, step: 1 } }, { type: 'user/message', data: inputs[1] }, step(),
    { type: 'turn/end', data: { turn: 1, reason: { kind: 'completed' } } }]
  const overlapping = inputs.map(({ id }) => ({ agentId, role: 'reviewer', ...receiptSummary(messageReply(events, id, 0), 0) }))
  assert.equal(usage(overlapping).total, 26)
  const initial = { agentId, role: 'reviewer', ...tokenWindow(events, 0) }
  assert.equal(usage([initial, ...overlapping]).total, 39)
  assert.equal(usage([...overlapping.reverse(), initial]).total, 39)
  assert.equal(usage([initial, { ...initial, ...tokenWindow(events.slice(4), 4) }]).total, 39)
  console.log('PASS shared receipts: 13 not 26; distinct equal events 26; overlapping activation and steps 39')

  // A path-only ledger from the previous release is usable only by the
  // member whose original cwd matches, not every workspace using that cwd.
  const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex')
  const oldPath = join(directory, '.registry-runs', `${digest(agentId)}.json`)
  const { checksum, ...oldBinding } = JSON.parse(readFileSync(oldPath, 'utf8'))
  oldBinding.workspace = digest(workspace.path)
  const oldBytes = JSON.stringify({ ...oldBinding, checksum: digest(oldBinding) })
  writeFileSync(oldPath, oldBytes)
  const sibling = { id: 'sibling', title: 'Same directory', sessionIds: ['session-sibling'] }
  const modern = { id: workspace.id, title: workspace.title, sessionIds: [parent.id],
    getSessionHeaders: () => [{ id: parent.id, cwd: workspace.path }] }
  service = { list: () => [modern, sibling], get: id => [modern, sibling].find(w => w.id === id) }
  const dashboard = async item => (await call('dashboard', { workspaceId: item.id })).value.runs
  assert.equal((await dashboard(modern)).length, snapshot.length)
  assert.deepEqual(await dashboard(sibling), [])
  assert.equal(readFileSync(oldPath, 'utf8'), oldBytes, 'read must not migrate or touch usage')
  const context = { get: () => service }
  const current = () => runOwner(context, parent)
  const headers = modern.getSessionHeaders
  modern.getSessionHeaders = () => [{ id: parent.id, cwd: other.path }]
  assert.deepEqual(await dashboard(modern), [])
  modern.getSessionHeaders = headers
  sibling.sessionIds.push(parent.id)
  assert.deepEqual(await dashboard(modern), [])
  assert.deepEqual(await dashboard(sibling), [])
  assert.throws(current, /membership/)
  sibling.sessionIds.pop()
  begin(directory, current(), agentId, 'reviewer', 'active', true, log.length)
  assert.match(owned(directory, current(), agentId).workspace, /^workspace:/)
  assert.equal((await dashboard(modern)).length, snapshot.length + 1)
  modern.sessionIds = []
  sibling.sessionIds.push(parent.id)
  assert.deepEqual(await dashboard(modern), [])
  assert.deepEqual(await dashboard(sibling), [])
  assert.throws(() => owned(directory, current(), agentId), /workspace/)
  console.log('PASS workspace: legacy digest, read-only inspection, verified upgrade, ambiguous and moved members')

  service = undefined
  assert.equal((await call('workspaces')).code, 'workspace_unavailable')
  assert.equal((await call('dashboard', { workspaceId: workspace.id })).code, 'workspace_unavailable')

  const first = (await call('policy')).value
  assert.deepEqual(first.policy, { depthPolicy: 'host', delegationMode: 'smart', roles: {} })
  assert.equal(refreshes, 0, 'dashboard and policy reads never trigger roster writes')
  const draft = policyDraft(first)
  draft.roles.reviewer = { ...roleDraft(), restrictTools: true, denyTools: 'write\nedit', timeoutMs: '5000', budgetEnabled: true }
  const saved = await call('save-policy', policyRequest(draft))
  assert.deepEqual(saved.value.policy.roles.reviewer, { allowTools: [], denyTools: ['edit', 'write'], timeoutMs: 5000, budgetEnabled: true })
  assert.equal(refreshes, 1)
  assert.equal((await call('save-policy', first)).code, 'conflict')
  assert.equal((await call('save-policy', { ...saved.value, path: other.path })).code, 'invalid_input')
  assert.equal((await call('save-policy', { ...saved.value, policy: { ...saved.value.policy, roles: { reviewer: { maxRounds: 0 } } } })).ok, false)
  assert.deepEqual((await call('policy')).value, saved.value)

  const controller = new PresetsController({ call })
  await controller.selectSection('policy')
  const before = controller.getSnapshot().policy
  controller.changePolicy({ ...before, delegationMode: 'team' })
  savePolicy(directory, { ...first.policy, depthPolicy: 'root' })
  await controller.editPolicy(true)
  assert.equal(controller.getSnapshot().policyFailure.code, 'conflict')
  await controller.selectSection('presets')
  await controller.selectSection('policy')
  assert.equal(controller.getSnapshot().policy.delegationMode, 'team')
  assert.equal(controller.getSnapshot().policyDirty, true)
  await controller.editPolicy()
  assert.equal(controller.getSnapshot().policy.depthPolicy, 'root')
  writeFileSync(join(directory, '.registry-policy.json'), 'not-json-test-secret')
  const invalid = await call('policy')
  assert.equal(invalid.code, 'policy_error')
  assert.doesNotMatch(JSON.stringify(invalid), /test-secret/)
  controller.dispose()
} finally {
  assert(directory.startsWith(join(tmpdir(), 'registry-panel-')))
  rmSync(directory, { recursive: true, force: true })
}

const responses = new Map()
const controller = new PresetsController({
  call: (endpoint, payload) => new Promise(resolve => responses.set(payload.workspaceId, resolve)),
})
const slow = controller.showRuns('a')
const fast = controller.showRuns('b')
responses.get('b')({ ok: true, value: { runs: [{ role: 'new' }] } })
await fast
responses.get('a')({ ok: true, value: { runs: [{ role: 'old' }] } })
await slow
assert.equal(controller.getSnapshot().dashboard.runs[0].role, 'new')
const pending = controller.showRuns('c')
assert.equal(controller.getSnapshot().dashboard, undefined)
controller.clearRuns()
responses.get('c')({ ok: false, error: 'late error' })
await pending
assert.equal(controller.getSnapshot().runsFailure, undefined)
controller.dispose()

const totals = summarizeRuns([
  { role: 'alpha', status: 'completed', durationMs: 0, tokens: 0, costUsd: 0 },
  { role: 'alpha', status: 'failed', durationMs: 155, resumed: true },
  { role: 'alpha', status: 'interrupted', tokens: 10 },
  { role: 'alpha', status: 'cancelled' },
  { role: 'beta', status: 'unknown' },
])
assert.deepEqual(totals.get('alpha'), {
  count: 4, completed: 1, failed: 1, cancelled: 1, interrupted: 1, resumed: 1,
  durationMs: { total: 155, count: 2 }, tokens: { total: 10, count: 2 }, costUsd: { total: 0, count: 1 },
})
assert.equal(totals.get('beta').tokens.count, 0)
console.log('client-collaboration: PASS — scoped dashboard, last team handoff, late receipt status/duration/tokens, no false resume, policy conflicts and sample coverage')
