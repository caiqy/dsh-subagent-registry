import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { readPolicy, savePolicy } from '../lib/policy.js'
import { runAgentTool } from '../lib/tool-run-agent.js'
import { askAgentTool } from '../lib/interactive.js'
import { agentResultTool } from '../lib/result-tool.js'
import { countTokens, readDashboard, limited, owned } from '../lib/run-ledger.js'

const dir = mkdtempSync(join(tmpdir(), 'registry-identity-'))
const file = join(dir, 'alpha.md')
const source = '---\nname: alpha\nmodel: local/alpha\ndeep: 3\n---\nprivate persona'
const parent = { id: 'owner', session: { header: { cwd: dir } }, options: {} }
const exec = { agent: parent, signal: AbortSignal.timeout(5000) }
const cfg = { agentsDir: dir, provider: 'spawn', toolName: 'use_agent' }
const rows = [], log = []
let sends = 0, starts = 0
function host() {
  return {
    subagents: {
      async listChildren() { return rows },
      resolveMaxDepth: () => 3,
      async startActivation(spec) {
        assert.equal(spec.request.maxDepth, 1, 'request deep=0 tightens role deep=3')
        const childId = `run-${++starts}`
        rows.push({ id: childId, mode: 'continuable', label: 'alpha' })
        return { childId, result: new Promise(() => {}) }
      },
      async sendMessage() { return `msg-${++sends}` },
    },
    get(name) {
      if (name === 'sessions') return { get: () => ({ get seq() { return log.length }, snapshotEvents: (start = 0) => log.slice(start) }) }
      if (name === 'llm') return { resolveModelInfo: async () => ({ id: 'alpha' }) }
    },
  }
}
function answer(turn, id, text, reason = 'completed') {
  log.push({ type: 'turn/start', data: { turn } }, { type: 'step/start', data: { turn, step: 0 } },
    { type: 'user/message', data: { id, role: 'user', content: [] } },
    { type: 'assistant/message', data: { message: { role: 'assistant', content: [{ type: 'text', text }] },
      usage: { inputTokens: 4, outputTokens: 2, cacheReadTokens: 3 }, stream: [] } },
    { type: 'turn/end', data: { turn, reason: { kind: reason } } })
}
try {
  writeFileSync(file, source)
  const initial = readPolicy(dir)
  assert.equal(initial.depthPolicy, 'host')
  assert.equal(initial.delegationMode, 'smart')
  for (const role of [{ timeoutMs: 0 }, { allowTools: ['bad name'] }, { maxRounds: 1.2 }, { other: true }]) {
    assert.throws(() => savePolicy(dir, { ...initial, roles: { alpha: role } }))
  }
  const start = runAgentTool(host(), cfg)
  const args = { agent: 'alpha', background: true, prompt: 'private input', deep: 0 }
  assert.equal(start.parameters.properties.deep.type, 'integer')
  assert.doesNotMatch(JSON.stringify([start.description, start.parameters.properties.background]), /follow_up|ask_agent|send_message/)
  for (const deep of [-1, 0.5, Number.MAX_SAFE_INTEGER + 1]) {
    await assert.rejects(start.execute({ ...args, deep }, exec), /invalid request deep|"deep" must be an integer/)
  }
  await assert.rejects(start.execute({ ...args, agent: '../alpha' }, exec), /basename/)
  const restricted = host()
  restricted.subagents.resolveMaxDepth = () => 0
  restricted.subagents.listChildren = () => { throw new Error('denied requests must not reach the catalog') }
  const denied = runAgentTool(restricted, { ...cfg, toolName: 'delegate', askToolName: 'follow_up' })
  assert.doesNotMatch(JSON.stringify([denied.description, denied.parameters]), /follow_up|ask_agent|send_message/)
  for (const route of [{ background: true }, { background: false }, { background: false, resume: true }]) {
    await assert.rejects(denied.execute({ ...args, ...route }, exec), /exceeds maxDepth/)
  }
  assert.equal(starts, 0)
  const bad = host()
  bad.get = () => ({ resolveModelInfo: async () => { throw new Error('No route') } })
  await assert.rejects(runAgentTool(bad, cfg).execute(args, exec), /No route/)
  assert.equal(starts, 0)
  const { subagentId: agent_id } = await start.execute(args, exec)
  assert.equal(owned(dir, parent, agent_id).requestDeep, 0)
  const afterRestart = host()
  const ask = askAgentTool(afterRestart, { agentsDir: dir, toolName: 'ask_agent', pollMs: 1 })
  const query = agentResultTool(afterRestart, dir)
  // Optional fields must be absent, not present with undefined (the host rejects that).
  assert.deepEqual(await query.execute({ agent_id }, exec), { agentId: agent_id, status: 'running', text: '' })
  const request = { agent_id, message: 'private followup', timeout: 0.01 }
  const disabled = askAgentTool(afterRestart, { agentsDir: dir, toolName: 'ask_agent', disabledAgents: ['alpha'] })
  await assert.rejects(disabled.execute(request, exec), /disabled/)
  assert.equal(sends, 0)
  const noDepth = askAgentTool(restricted, { agentsDir: dir, toolName: 'ask_agent' })
  restricted.subagents.listChildren = async () => rows
  await assert.rejects(noDepth.execute(request, exec), /exceeds maxDepth/)
  assert.equal(sends, 0)
  assert.doesNotMatch(ask.description, /send_message/)
  rows.push({ id: 'unbound', mode: 'continuable', label: 'alpha' })
  await assert.rejects(ask.execute({ ...request, agent_id: 'unbound' }, exec), /verify registry/)
  assert.equal(sends, 0)
  const receipt = await ask.execute(request, exec)
  assert.equal(receipt.messageId, 'msg-1')
  const target = { agent_id, message_id: receipt.messageId }
  answer(1, 'different', 'unrelated')
  assert.equal((await query.execute(target, exec)).status, 'received')
  answer(2, 'msg-1', 'late answer')
  const completed = log.pop()
  assert.equal((await query.execute(target, exec)).status, 'partial')
  log.push(completed)
  answer(3, 'newer', 'wrong turn')
  assert.deepEqual(await query.execute(target, exec), {
    agentId: agent_id, status: 'completed', messageId: receipt.messageId, text: 'late answer',
  })
  assert.equal(countTokens(log), 27)
  assert.equal(countTokens([{ type: 'assistant/message', data: {} }]), undefined)
  await assert.rejects(query.execute({ agent_id, message_id: 'unknown' }, exec), /receipt/)
  const wrong = { ...exec, agent: { ...parent, id: 'other' } }
  await assert.rejects(ask.execute(request, wrong), /verify registry/)
  await assert.rejects(query.execute(target, { ...exec, agent: { ...parent, session: { header: { cwd: 'elsewhere' } } } }), /workspace/)
  const members = { included: new Set([parent.id]), legacy: new Map([[parent.id, dir]]) }
  assert.deepEqual(readDashboard(dir, { id: 'elsewhere', ...members }).runs, [])
  assert.deepEqual(readDashboard(dir, { id: dir, ...members }).runs, [], 'session-only runs are never attributed by cwd')
  const workspaceHost = host()
  const workspace = { id: 'first', sessionIds: [parent.id] }
  const get = workspaceHost.get
  workspaceHost.get = name => name === 'workspaceRegistry' ? { list: () => [workspace], get: () => workspace } : get(name)
  const second = await runAgentTool(workspaceHost, cfg).execute(args, exec)
  assert.equal(readDashboard(dir, { id: 'first', ...members }).runs.length, 1)
  workspace.id = 'second'
  assert.deepEqual(readDashboard(dir, { id: 'second', ...members }).runs, [])
  const moved = { agent_id: second.subagentId }
  await assert.rejects(agentResultTool(workspaceHost, dir).execute(moved, exec), /workspace/)
  await assert.rejects(askAgentTool(workspaceHost, { agentsDir: dir, toolName: 'ask_agent' }).execute(
    { ...moved, message: 'wrong workspace' }, exec), /workspace/)
  assert.equal(sends, 1)
  assert.doesNotMatch(JSON.stringify(owned(dir, parent, agent_id)), /private|late answer/)
  // An unacknowledged send must never borrow an unrelated conversation turn.
  let attempts = 0
  afterRestart.subagents.sendMessage = async () => {
    attempts++
    throw new Error('delivery rejected')
  }
  await assert.rejects(ask.execute(request, exec), /delivery rejected/)
  assert.equal((await query.execute({ agent_id }, exec)).status, 'failed')
  answer(4, 'not-ours', 'other answer')
  const failed = await query.execute({ agent_id }, exec)
  assert.deepEqual(failed, { agentId: agent_id, status: 'failed', text: '' })
  assert.equal(attempts, 1)
  assert.equal((await query.execute(target, exec)).text, 'late answer')

  // Only the consuming turn is billable for this receipt, even when the log
  // has grown on both sides before the first poll.
  afterRestart.subagents.sendMessage = async () => {
    attempts++
    answer(5, 'earlier', 'unrelated')
    log.at(-2).data.usage = { totalTokens: 11 }
    answer(6, 'tracked', 'matched')
    log.at(-2).data.usage = { totalTokens: 13 }
    answer(7, 'later', 'unrelated')
    log.at(-2).data.usage = { totalTokens: 17 }
    return 'tracked'
  }
  const immediate = await ask.execute({ ...request, timeout: 1 }, exec)
  assert.equal(immediate.output[0].text, 'matched')
  const row = owned(dir, parent, agent_id).rows.at(-1)
  assert.equal(row.receiptId, 'tracked')
  assert.equal(row.tokens, 13)
  assert.equal(attempts, 2)
  console.log('PASS failed delivery stays failed after unrelated completion; immediate receipt counts 13 tokens, not 11 + 13 + 17')

  savePolicy(dir, { ...initial, depthPolicy: 'root' })
  await assert.rejects(ask.execute(request, exec), /restrictions changed/)
  savePolicy(dir, initial)
  writeFileSync(file, source + ' changed')
  await assert.rejects(ask.execute(request, exec), /identity/)
  writeFileSync(file, source)
  limited(dir, agent_id, 'maxRounds')
  await assert.rejects(ask.execute(request, exec), /Budget exhausted/)
  const root = join(dir, '.registry-runs')
  const path = join(root, readdirSync(root).find(file => JSON.parse(readFileSync(join(root, file), 'utf8')).agentId === agent_id))
  writeFileSync(path, readFileSync(path, 'utf8').replace('owner', 'other'))
  await assert.rejects(query.execute(target, exec), /Damaged/)
  assert.equal(starts, 2)
  assert.equal(sends, 1)
  console.log('PASS registry runtime: request deep, denied foreground/background/resume/ask with zero starts, renamed tool visibility, missing binding, identity, late receipt, usage, no replay')
} finally { rmSync(dir, { recursive: true, force: true }) }
