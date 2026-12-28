// Run with a published host SDK closure using --import ./test/host-sdk-imports.mjs.
import assert from 'node:assert/strict'
import { Context } from '@deepseek-ai/cordis'
import SystemPrompt from '@deepseek-ai/dsh-system-prompt'
import ToolRuntime from '@deepseek-ai/dsh-tools'
import { registerDelegationGuidance } from '../src/delegation-guidance.ts'

const ctx = new Context()
if (SystemPrompt.inject?.includes('sessionProjections')) {
  for (const name of ['session-data-persisted', 'session-projection']) {
    await ctx.plugin((await import(`@deepseek-ai/dsh-${name}`)).default)
  }
}
await ctx.plugin(SystemPrompt)
const dispatch = { name: 'use_agent' }
const ask = { name: 'ask_agent' }
const schemas = ['use_agent', 'ask_agent', 'subagent'].map(name => ({ name, parameters: { type: 'object' } }))
const calls = []
ctx.tools = {
  schemas(scope, toolSet) { calls.push(toolSet); return toolSet ? schemas.filter(t => toolSet.has(t.name)) : schemas },
  getAll() { return [dispatch, ask] },
  get(name) { return name === dispatch.name ? dispatch : name === ask.name ? ask : undefined },
}
const removeNative = ctx.systemPrompt.section({ order: 1, name: 'tool:subagent', text: 'Start independent delegations with `subagent` together in one assistant message and continue useful work while they run.' })
ctx.systemPrompt.tools(context => ({ schemas: ctx.tools.schemas(context.scope, context.toolSet) }))
registerDelegationGuidance(ctx, dispatch, ask)
try {
  const result = await ctx.systemPrompt.assemble()
  assert.match(result.sections.map(s => s.text).join('\n'), /from the `use_agent` roster/)
  assert.match(result.sections.map(s => s.text).join('\n'), /Use `ask_agent`/)
  assert.deepEqual(result.tools.map(t => t.name).sort(), schemas.map(t => t.name).sort())
  const hidden = await ctx.systemPrompt.assemble({ toolSet: new Set(['subagent']) })
  assert.doesNotMatch(hidden.sections.map(s => s.text).join('\n'), /from the `use_agent` roster/)
  const noAsk = await ctx.systemPrompt.assemble({ toolSet: new Set(['use_agent', 'subagent']) })
  assert.doesNotMatch(noAsk.sections.map(s => s.text).join('\n'), /Use `ask_agent`/)

  // A presentation-only host sorts middleware contributions after assembly.
  removeNative()
  const order = ctx.systemPrompt.getSectionOrder('TOOL_SUBAGENT')
  ctx.systemPrompt.section({ order: order + 1, name: 'later', text: 'Leave this after delegation.' })
  const fallback = await ctx.systemPrompt.assemble()
  const guidance = fallback.sections.filter(s => s.name === 'tool:use_agent:delegation')
  assert.equal(guidance.length, 1)
  assert.equal(guidance[0].order, order)
  assert.match(guidance[0].text, /from the `use_agent` roster/)
  if (fallback.sections.some(s => s.name === 'later' && s.order === order + 1)) {
    assert.ok(fallback.sections.indexOf(guidance[0]) < fallback.sections.findIndex(s => s.name === 'later'))
  }
  const unavailable = await ctx.systemPrompt.assemble({ toolSet: new Set(['subagent']) })
  assert.ok(!unavailable.sections.some(s => s.name === 'tool:use_agent:delegation'))
  console.log('delegation-guidance: PASS — real assembly and per-step visibility')
} finally { await ctx.fiber.dispose() }

// Assemble a captured-step fixture without altering the host-provided tools or suffix.
{
  const agent = {}
  const names = ['delegate', 'follow_up', 'list_custom_agents', 'subagent', 'subagent_fork', 'team_task_get', 'team_task_update', 'send_message']
  const tools = new Map(names.map(name => [name, { name }]))
  const scoped = new Map(tools)
  let enabled = true
  const local = {
    get: name => name === 'agentTeams' ? { isEnabled: () => enabled } : undefined,
    on: (_, listener) => listener,
    tools: { get: (name, scope) => (scope ? scoped : tools).get(name), getAll: () => [...scoped.values()] },
  }
  const suffix = ' The concurrency limit of all the subagents is 4. Wait for notifications and review the final diff.'
  const assembly = { tools: [...tools.values()], sections: [
    { name: 'persona', text: 'Unrelated instructions.' },
    { name: 'tool:subagent', text: 'Start independent delegations with `subagent` or `subagent_fork` together in one assistant message and continue useful work while they run.' + suffix },
  ] }
  let mode = 'smart'
  const assemble = registerDelegationGuidance(local, tools.get('delegate'), tools.get('follow_up'), {
    roster: tools.get('list_custom_agents'), mode: () => mode,
  })
  async function render(hidden = []) {
    const toolStep = { agent, declares: def => !hidden.includes(def.name) && tools.get(def.name) === def }
    const result = await assemble(undefined, { scope: agent, toolStep }, async () => assembly)
    assert.equal(result.tools, assembly.tools)
    assert.equal(result.sections[0], assembly.sections[0])
    assert.ok(result.sections[1].text.endsWith(suffix))
    return result.sections[1].text.slice(0, -suffix.length)
  }
  const smart = await render()
  const presentation = { sections: [assembly.sections[0]] }
  const context = { scope: agent, toolStep: { agent, declares: def => def === tools.get('delegate') } }
  local.systemPrompt = { getSectionOrder: name => { assert.equal(name, 'TOOL_SUBAGENT'); return 1234 } }
  const appended = await assemble(undefined, context, async () => presentation)
  assert.ok(!('tools' in appended))
  assert.equal(presentation.sections.length, 1)
  assert.equal(appended.sections[1].order, 1234)
  assert.doesNotMatch(appended.sections[1].text, /follow_up|list_custom_agents/)
  const empty = { ...presentation, tools: [] }
  assert.equal(await assemble(undefined, { scope: agent }, async () => empty), empty)
  assert.match(smart, /Handle simple tasks directly/)
  assert.match(smart, /workspace model overrides.*reasoning effort.*cross-model/)
  assert.match(smart, /never silently substitute/)
  assert.match(smart, /Only if no role is specified and none matches, consider `subagent`/)
  assert.match(smart, /`list_custom_agents`/)
  assert.doesNotMatch(await render(['follow_up', 'list_custom_agents', 'subagent', 'subagent_fork']), /follow_up|list_custom_agents|subagent/)
  assert.equal(await render(['delegate']), assembly.sections[1].text.slice(0, -suffix.length))
  for (const name of ['follow_up', 'list_custom_agents', 'subagent', 'subagent_fork']) scoped.set(name, { name })
  assert.doesNotMatch(await render(), /follow_up|list_custom_agents|subagent/)
  for (const [key, value] of tools) scoped.set(key, value)
  mode = 'legacy'
  assert.equal(await render(), [
    'When delegating, use a matching role from the `delegate` roster with a self-contained prompt. Use `subagent_fork` only when inheriting the current conversation is necessary.',
    'Start independent calls together; use `background=true` for custom agents and continue useful work. Wait in the foreground only when your next step depends on the result.',
    'Use `follow_up` to follow up with a background custom agent and wait for its reply.',
  ].join('\n\n'))
  mode = 'solo'
  assert.match(await render(), /only on explicit request/)
  assert.doesNotMatch(await render(), /Start independent/)
  mode = 'parallel'
  assert.match(await render(), /disjoint write scopes.*serialize overlapping edits/)
  mode = 'panel'
  assert.match(await render(), /read-only assignments.*Do not share initial conclusions/)
  mode = 'review'
  assert.match(await render(), /different read-only reviewer.*fixes.*recheck/)
  mode = 'economy'
  assert.match(await render(), /explicitly configured as low-cost.*promise savings/)
  mode = 'team'
  assert.match(await render(), /team_task_id.*team_revision.*never wakes agents.*send_message/)
  assert.doesNotMatch(await render(['send_message']), /send_message/)
  assert.match(await render(['team_task_get']), /tasks unavailable/)
  enabled = false
  assert.match(await render(), /ordinary delegation without team fields/)
  console.log('delegation-guidance: PASS — eight modes, exact legacy text, scope, snapshots, missing Teams')
}

// New hosts admit conditional registrations once per step. Use the real registry
// and its opaque ToolSet rather than treating it as a collection of names.
if (process.env.DSH_TEST_HOST_VERSION === '0.2.2-rc.1') {
  const real = new Context()
  await real.plugin(SystemPrompt)
  await real.plugin(ToolRuntime)
  let enabled = true
  const tool = name => ({ name, description: name, parameters: { type: 'object' }, output: { schema: { type: 'string' }, render: value => value }, execute: async () => '' })
  const custom = tool('use_agent')
  real.tools.register(custom, { when: () => enabled })
  const followUp = tool('ask_agent')
  real.tools.register(followUp, { when: () => false })
  real.tools.register(tool('subagent'))
  const disposeGuidance = registerDelegationGuidance(real, custom, followUp)
  try {
    for (const ptc of [false, true]) {
      const restore = real.tools.setExecutor({ describe: definitions => ({ schemas: ptc ? [{ name: 'run_code', parameters: { type: 'object' } }] : definitions.map(({ name, description, parameters }) => ({ name, description, parameters })) }) })
      for (enabled of [true, false]) {
        const toolSet = await real.tools.resolve({ agent: undefined, signal: new AbortController().signal })
        try {
          const result = await real.systemPrompt.assemble({ toolSet })
          const text = result.sections.map(s => s.text).join('\n')
          assert.equal(text.includes('from the `use_agent` roster'), enabled)
          assert.doesNotMatch(text, /Use `ask_agent`/)
          assert.equal(result.tools.some(t => t.name === 'run_code'), ptc)
        } finally { toolSet.dispose() }
      }
      restore()
    }
    console.log('delegation-guidance: PASS — real conditional ToolSet, native and PTC presentation')
  } finally { disposeGuidance(); await real.fiber.dispose() }
}
