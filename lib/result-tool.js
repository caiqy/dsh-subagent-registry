import { finalAssistantOutput } from '@deepseek-ai/dsh-subagent';
import { defineTool } from '@deepseek-ai/dsh-tools';
import { listDirectChildren } from "./host-compat.js";
import { getLiveSession, messageReply } from "./interactive.js";
import { owned, statusFor } from "./run-ledger.js";
import { runOwner } from "./workspace-scope.js";
import { accountingTurnEnd, readStoredEvents } from "./resume.js";
import { textOf } from "./tool-run-agent.js";
export function agentResultTool(ctx, dir) {
    return defineTool({
        name: 'get_agent_result',
        description: 'Read a direct registry child result without sending or waking it. Pass the exact message_id to check a follow-up receipt. Use nextOffset for long results.',
        parameters: {
            agent_id: { type: 'string', required: true, description: 'The durable child ID.' },
            message_id: { type: 'string', description: 'The message receipt from a previous follow-up.' },
            offset: { type: 'integer', description: 'Zero-based character offset, default 0.' },
        },
        output: { schema: { type: 'object', additionalProperties: false, properties: {
                    agentId: { type: 'string', required: true }, status: { type: 'string', required: true },
                    messageId: { type: 'string' }, text: { type: 'string', required: true }, nextOffset: { type: 'integer' },
                } }, render: (_args, value) => [{ type: 'text', text: JSON.stringify(value) }] },
        isConcurrencySafe: () => true,
        async execute(args, exec) {
            const parent = exec.agent;
            const id = args.agent_id;
            const offset = args.offset ?? 0;
            if (!Number.isSafeInteger(offset) || offset < 0)
                throw new Error('Invalid result offset');
            if (!parent || !(await listDirectChildren(ctx, parent.id, exec.signal)).some(row => row.id === id)) {
                throw new Error('Unknown registry child in this conversation');
            }
            const binding = owned(dir, runOwner(ctx, parent), id);
            const receipt = args.message_id;
            const row = receipt === undefined ? binding.rows.at(-1) : binding.rows.find(r => r.receiptId === receipt);
            if (!row)
                throw new Error('Unknown or expired receipt for this instance');
            const messageId = row.receiptId;
            const result = (status, value = '') => ({
                agentId: String(id), status, ...(messageId !== undefined && { messageId }),
                text: value.slice(offset, offset + 8000),
                ...(value.length > offset + 8000 ? { nextOffset: offset + 8000 } : {}),
            });
            if (binding.limit && row === binding.rows.at(-1))
                return result('cancelled', binding.limit);
            // A rejected or unconfirmed send has no consuming turn. Never infer one
            // from a later reply to a different message on the same instance.
            if (binding.background && !messageId && (row.followUp || row.status === 'failed')) {
                return result(row.status === 'failed' ? 'failed' : 'unknown');
            }
            const live = getLiveSession(ctx, id);
            const events = live?.snapshotEvents(0) ?? await readStoredEvents(ctx, id, { signal: exec.signal });
            if (!events)
                return result('unknown');
            if (messageId !== undefined) {
                let progress;
                const reply = messageReply(events, messageId, row.boundary, blocks => { progress = textOf(blocks); });
                if (!reply && progress !== undefined)
                    return result(progress ? 'partial' : live ? 'running' : 'interrupted', progress);
                if (!reply)
                    return result(live ? 'received' : 'unknown');
                return result(statusFor(reply.stopReason), textOf(reply.output));
            }
            const current = events.slice(row.boundary);
            const lastStart = current.findLastIndex(event => event.type === 'turn/start');
            const end = accountingTurnEnd(current);
            const text = textOf(finalAssistantOutput(current.slice(Math.max(0, lastStart))) ?? []);
            if (!end || current.indexOf(end) < lastStart)
                return result(text ? 'partial' : live ? 'running' : 'interrupted', text);
            const reason = end.data?.reason?.kind;
            return result(statusFor(reason ?? ''), text);
        },
    });
}
//# sourceMappingURL=result-tool.js.map