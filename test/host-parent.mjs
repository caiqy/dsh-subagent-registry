import assert from 'node:assert/strict'

// Each host smoke test owns one parent. Release it before disposing the host,
// even if a test assertion fails or the parent was resumed from persistence.
export function hostFixture(ctx) {
  let handle
  return {
    async openParent(sessionId, { resume = false } = {}) {
      assert.equal(handle, undefined, 'only one parent per host fixture')
      const agentOptions = { provider: 'smoke', model: 'parent' }
      handle = resume
        ? await ctx.agents.resume({ resumeSessionId: sessionId, agentOptions })
        : await ctx.agents.create({ sessionId, agentOptions })
      assert.equal(ctx.agents.get(sessionId), handle.agent)
      return handle.agent
    },
    async dispose() {
      try {
        if (handle) {
          const id = handle.agent.id
          await handle.dispose()
          assert.equal(ctx.agents.get(id), undefined)
        }
      } finally {
        await ctx.fiber.dispose()
      }
    },
  }
}
