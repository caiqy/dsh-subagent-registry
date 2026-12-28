import { randomUUID } from 'node:crypto';
export const teamTaskParameters = {
    team_task_id: {
        type: 'string',
        description: 'Optional ready shared task to claim before dispatch. Background starts also attempt to transfer ownership to the new instance.',
    },
    team_revision: { type: 'integer', description: 'Required with team_task_id: the current task revision.' },
};
// Team tools are scoped entries on the native root. Neither a name match in a
// child scope nor an opaque program binding proves admission to this step.
export function canUseTeamBoard(ctx, agent, step) {
    if (!agent || !step || agent !== step.agent)
        return false;
    try {
        const teams = ctx.get('agentTeams');
        return teams?.isEnabled(agent) === true && ['team_task_get', 'team_task_update'].every(name => {
            const tool = ctx.tools.get(name, agent);
            return tool !== undefined && ctx.tools.get(name) === tool && step.declares(tool);
        });
    }
    catch {
        return false;
    }
}
async function boardCall(ctx, exec, name, taskId, args = {}) {
    exec.signal.throwIfAborted();
    if (!exec.toolStep || !canUseTeamBoard(ctx, exec.agent, exec.toolStep)) {
        throw new Error('Agent Teams shared tasks unavailable in this step. No substitute claim; omit team fields for ordinary delegation.');
    }
    const batch = await ctx.tools.execute({
        agent: exec.agent, signal: exec.signal, toolStep: exec.toolStep,
        calls: [{ type: 'tool-call', id: randomUUID(), name, arguments: JSON.stringify({ task_id: taskId, ...args }) }],
    });
    for (const context of batch.additionalContexts)
        exec.deferContext(context);
    if (batch.concluded)
        exec.concludeTurn();
    const { isError, error, value } = batch.results[0].result;
    if (isError)
        throw new Error(error?.message ?? `${name} failed`);
    if (value?.id !== taskId || !Number.isSafeInteger(value.revision) || !Array.isArray(value.writeScopeWarnings)) {
        throw new Error(`Invalid shared task response from ${name}`);
    }
    return value;
}
function reason(error) {
    return error instanceof Error ? error.message : String(error);
}
// A failed write may already have committed. Read back once, never retry a
// mutation or assume we can release/replace an owner from a previous snapshot.
async function update(ctx, exec, task, owner) {
    try {
        const next = await boardCall(ctx, exec, 'team_task_update', task.id, {
            expected_revision: task.revision,
            ...(owner === undefined ? { action: 'claim' } : { action: 'reassign', owner }),
        });
        if (next.status !== 'in_progress' || !next.owner || next.revision !== task.revision + 1 || (owner && owner !== next.owner)) {
            throw new Error('Team task ownership unconfirmed');
        }
        return next;
    }
    catch (error) {
        let current = 'latest state unknown';
        try {
            const latest = await boardCall(ctx, exec, 'team_task_get', task.id);
            current = `latest revision ${latest.revision} (${latest.status})`;
        }
        catch { /* Preserve the original denial, cancellation or uncertain write. */ }
        throw new Error(`${reason(error)}; ${current}. Inspect ${task.id} before any further action.`, { cause: error });
    }
}
/** Optional CAS handshake around a single otherwise unchanged dispatch. */
export async function withTeamTask(ctx, { team_task_id: id, team_revision: revision }, exec, dispatch, onTeam) {
    if (id === undefined && revision === undefined)
        return dispatch();
    if (!id?.trim() || revision === undefined || !Number.isSafeInteger(revision) || revision < 1) {
        throw new Error('Provide both team_task_id and a positive team_revision');
    }
    const task = await boardCall(ctx, exec, 'team_task_get', id);
    if (task.revision !== revision)
        throw new Error(`Stale ${id} revision; latest revision ${task.revision}. Review before claiming.`);
    if (!task.ready || task.status !== 'pending')
        throw new Error(`${id} is not ready; check blockers and ownership`);
    if (task.writeScopeWarnings.length)
        throw new Error(`${id} overlaps another writer; serialize via task dependencies`);
    const claimed = await update(ctx, exec, task);
    // The official board computes warnings inside its serialized transaction.
    // Two tasks can both pass the first read; only the first may start writing.
    if (claimed.writeScopeWarnings.length)
        throw new Error(`${id} claimed but now overlaps another writer. No start; release revision ${claimed.revision}.`);
    let result;
    try {
        exec.signal.throwIfAborted();
        result = await dispatch();
    }
    catch (error) {
        throw new Error(`${reason(error)}; ${id} claimed at revision ${claimed.revision}. Check execution before releasing or reassigning.`, { cause: error });
    }
    let summary = `${id} claimed at revision ${claimed.revision}; verify the result before completing.`;
    let status = 'claimed';
    if (result.kind === 'agent-start') {
        try {
            if (!result.subagentName)
                throw new Error('No addressable instance name');
            const assigned = await update(ctx, exec, claimed, result.subagentName);
            status = 'assigned';
            summary = `${id} assigned to ${assigned.owner} at revision ${assigned.revision}; task changes do not wake agents.`;
        }
        catch (error) {
            status = 'handoff unconfirmed';
            summary = `${id} handoff unconfirmed for ${result.subagentId}. Do not redispatch. ${reason(error)}`;
        }
    }
    if (result.subagentId && onTeam) {
        try {
            onTeam(result.subagentId, `${id} · ${status}`);
        }
        catch {
            summary += ' Local status unavailable; check the shared board.';
        }
    }
    return { ...result, output: [...result.output, { type: 'text', text: summary }] };
}
//# sourceMappingURL=team.js.map