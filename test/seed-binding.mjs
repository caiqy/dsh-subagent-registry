import { prepareRole } from '../lib/binding.js'
import { begin, prepareLedger } from '../lib/run-ledger.js'

export function seedBinding(dir, parent, id, role, background = false) {
  const cfg = { agentsDir: dir, toolName: 'use_agent', provider: 'spawn' }
  const { version } = prepareRole({ subagents: {} }, cfg, parent, role)
  prepareLedger(dir)
  return begin(dir, parent, id, role, version, background)
}
