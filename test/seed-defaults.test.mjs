// Unit verification for the bundled default-roster seeding (one-time copy
// of templates/agents into the agents dir) — no LLM, no cordis context.
// Run: node test/seed-defaults.test.mjs  (after `npm run build`)
import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { parseAgentMarkdown } from '../lib/agents-dir.js'
import { bundledAgentsTemplatesDir, seedBundledAgents } from '../lib/seed-defaults.js'
import { runAgentTool } from '../lib/tool-run-agent.js'

/** A fresh empty agents dir per test, cleaned up by the caller. */
const makeTempDir = (label) => mkdtempSync(join(tmpdir(), `seed-defaults-${label}-`))

const roles = ['analyst', 'architect', 'developer', 'reviewer', 'tester']
const labels = ['技术分析师', '软件架构师', '开发工程师', '代码审查员', '测试工程师']

{
  const dir = makeTempDir('defaults')
  try {
    const templates = bundledAgentsTemplatesDir()
    assert.ok(templates.endsWith(join('templates', 'agents', 'zh')))
    const result = seedBundledAgents(dir)
    assert.deepEqual(result, { seeded: roles.length, errors: [] })
    const tool = runAgentTool({}, { agentsDir: dir, toolName: 'use_agent', provider: 'spawn' })
    const descriptions = new Set()
    for (const [index, id] of roles.entries()) {
      const path = join(dir, `${id}.md`)
      const source = readFileSync(path, 'utf8')
      assert.equal(source, readFileSync(join(templates, `${id}.md`), 'utf8'))
      assert.ok(source.includes(`你是${labels[index]}。`))
      const parsed = parseAgentMarkdown(source, path)
      assert.ok(parsed.ok, `${path} parses`)
      const { meta, body } = parsed.agent
      assert.equal(meta.name, id)
      assert.equal(meta.displayName, labels[index])
      assert.equal(meta.deep, 0)
      assert.equal(meta.model, undefined)
      assert.equal(meta.thinking, undefined)
      assert.ok(!meta.background)
      assert.ok(meta.description?.length && meta.description.length <= 140)
      descriptions.add(meta.description)
      assert.ok(body.trim().length > 0)
      assert.ok(tool.description.includes(`${id} (${meta.displayName}): ${meta.description}`))
      assert.ok(!tool.description.includes(body), 'persona stays out of the static roster')
    }
    assert.equal(descriptions.size, roles.length)
    console.log('PASS five Chinese leaf roles, inherited model, verbatim files and visible roster')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

// Removing one role does not trigger a refill while the others exist.

{
  const dir = makeTempDir('rerun')
  try {
    seedBundledAgents(dir)
    rmSync(join(dir, 'reviewer.md'))
    const second = seedBundledAgents(dir)
    assert.equal(second.seeded, 0, 'rerun after seeding seeds nothing')
    assert.ok(!existsSync(join(dir, 'reviewer.md')), 'deleted default stays deleted')
    const third = seedBundledAgents(dir)
    assert.equal(third.seeded, 0, 'still nothing after a deleted file')
    console.log('PASS one-time: reruns no-op, no partial refill')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

// --- user-owned dir: existing agents block seeding entirely ---

{
  const dir = makeTempDir('owned')
  try {
    const userFile = join(dir, 'mine.md')
    writeFileSync(userFile, '---\nname: mine\n---\nMy own agent.')
    const { seeded } = seedBundledAgents(dir)
    assert.equal(seeded, 0, 'no defaults seeded into a dir that already has agents')
    assert.ok(!existsSync(join(dir, 'developer.md')), 'defaults not mixed in')
    // Edits to a seeded file survive a rerun (the dir is non-empty by then).
    seedBundledAgents(dir)
    writeFileSync(userFile, '---\nname: mine\n---\nEdited by me.')
    const second = seedBundledAgents(dir)
    assert.equal(second.seeded, 0, 'rerun still a no-op')
    assert.ok(readFileSync(userFile, 'utf8').includes('Edited by me.'), 'user edit never overwritten')
    console.log('PASS user-owned: existing agents and edits untouched')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

// --- custom source dir: broken templates skipped + reported, name rewrite applies ---

{
  const dir = makeTempDir('broken')
  const source = makeTempDir('src')
  try {
    writeFileSync(join(source, 'good.md'), '---\nname: renamed\n---\nBody.')
    writeFileSync(join(source, 'bad.md'), 'no frontmatter here')
    const { seeded, errors } = seedBundledAgents(dir, source)
    assert.equal(seeded, 1, 'only the parseable template seeded')
    assert.equal(errors.length, 1, 'broken template reported')
    assert.equal(errors[0].file, 'bad.md', 'error names the broken file')
    assert.ok(existsSync(join(dir, 'renamed.md')), 'written under frontmatter name')
    assert.ok(!existsSync(join(dir, 'good.md')), 'source basename not used')
    assert.ok(!existsSync(join(dir, 'bad.md')), 'broken template not seeded')
    console.log('PASS broken source: skipped + reported, name rewrite applied')
  } finally {
    rmSync(dir, { recursive: true, force: true })
    rmSync(source, { recursive: true, force: true })
  }
}

// --- missing source dir: clean no-op, never throws ---

{
  const dir = makeTempDir('nosrc')
  try {
    const { seeded, errors } = seedBundledAgents(dir, join(dir, 'does-not-exist'))
    assert.equal(seeded, 0, 'nothing seeded from a missing source')
    assert.equal(errors.length, 0, 'missing source is not an error')
    console.log('PASS missing source: clean no-op')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

// Upgrades do not replace legacy roles or repair invalid user files by overwriting them.
for (const [file, content] of [
  ['workhorse.md', '---\nname: workhorse\n---\nUser-owned legacy role'],
  ['reviewer.md', '---\nname: reviewer\n---\nCustom review instructions'],
  ['architect.md', 'unfinished user draft'],
]) {
  const dir = makeTempDir('upgrade')
  try {
    const path = join(dir, file)
    writeFileSync(path, content)
    assert.deepEqual(seedBundledAgents(dir), { seeded: 0, errors: [] })
    assert.equal(readFileSync(path, 'utf8'), content)
    assert.ok(!existsSync(join(dir, 'analyst.md')))
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}
console.log('PASS upgrades preserve legacy roles and broken drafts')
