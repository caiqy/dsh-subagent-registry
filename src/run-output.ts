import type { JsonValue } from '@deepseek-ai/dsh-util-values'
import type { ContentBlock } from '@deepseek-ai/dsh-llm'

/** Join text blocks from a canonical block array without trusting values. */
export function textOf(output: readonly unknown[]): string {
  return output
    .flatMap((block) => {
      if (typeof block !== 'object' || block === null) return []
      const candidate = block as { type?: unknown; text?: unknown }
      return candidate.type === 'text' && typeof candidate.text === 'string' ? [candidate.text] : []
    })
    .join('')
}

/** Map a non-`completed` stop reason to a human headline for the parent model. */
export function stopReasonError(reason: string): string {
  switch (reason) {
    case 'completed': return ''
    case 'aborted': return 'subagent run was cancelled'
    case 'error': return 'subagent run failed'
    case 'max-tokens': return 'subagent run hit its token limit before finishing'
    case 'refusal': return 'subagent declined the task'
    default: return `subagent run ended abnormally (${reason})`
  }
}

/** The read offset refers to the original text, never to a status or provenance prefix. */
export function boundedOutput(output: readonly ContentBlock[], id: string, receiptId?: string): JsonValue[] {
  const text = textOf(output)
  if (text.length <= 12000) return output as unknown as JsonValue[]
  const receipt = receiptId ? `, message_id ${receiptId}` : ''
  return [{ type: 'text', text: text.slice(0, 11800) + `… [truncated; instance ${id}${receipt}, offset 11800]` }]
}

export function failureText(reason: string, target: string, id: string, output: readonly ContentBlock[], diagnostic?: string, receiptId?: string) {
  const parts = [`${stopReasonError(reason)} (${target})`]
  const text = textOf(boundedOutput(output, id, receiptId))
  if (text) parts.push(`Partial output before the ${receiptId ? 'turn' : 'run'} ended:\n${text}`)
  if (diagnostic) parts.push(`Child diagnostic: ${diagnostic}`)
  return parts.join('\n')
}
