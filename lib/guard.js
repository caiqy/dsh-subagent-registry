import { resolveChildDepth } from '@deepseek-ai/dsh-subagent';
import { programParent } from "./program-tools.js";
// A reconstructed binding must be re-planned against the live parent: never
// serialize definition references, callbacks or an Agent as authority.
const installed = new WeakMap();
const live = new WeakMap();
export function guardFailure(plan) {
    return live.get(plan)?.failure;
}
export function rejectGuard(plan, error) {
    const state = live.get(plan);
    if (state)
        state.failure = `subagent guard unavailable: ${String(error)}`;
}
function nonnegative(value, field) {
    if (!Number.isSafeInteger(value) || value < 0 || Object.is(value, -0))
        throw new Error(`invalid ${field}`);
    return value;
}
function budgetOf(role, inherited) {
    if (!role.budgetEnabled)
        return undefined;
    const maxRounds = role.maxRounds ?? inherited;
    const timeoutMs = role.timeoutMs;
    if (maxRounds === undefined && timeoutMs === undefined)
        throw new Error('enabled budget requires maxRounds or timeoutMs');
    if (maxRounds !== undefined && !nonnegative(maxRounds, 'maxRounds'))
        throw new Error('invalid maxRounds');
    if (timeoutMs !== undefined && (!nonnegative(timeoutMs, 'timeoutMs') || timeoutMs > 2_147_483_647))
        throw new Error('invalid timeoutMs');
    return { ...(maxRounds !== undefined && { maxRounds }), ...(timeoutMs !== undefined && { timeoutMs }) };
}
/** Pin live definitions AND the step that authorized this dispatch, never just the names in a prompt. */
function parentEntries(ctx, tools, parent, input, role) {
    const step = input.toolStep;
    if (step && (step.agent !== parent || typeof step.declares !== 'function'))
        throw new Error('invalid parent tool step');
    if (tools.getAll && input.toolSet === undefined) {
        const roots = tools.getAll(parent);
        if (roots.some(t => t.name === 'run_code'))
            return programParent(ctx, parent, step, input, role, input.cold);
        // Grant from the intersection, but find forbidden identities in either view.
        // A renamed alias may be present even when the original moved between steps.
        return { entries: roots.filter(t => !step || step.declares(t)), identities: [...roots, ...step?.declarations ?? []] };
    }
    if (!tools.schemas || !tools.get || step)
        return {};
    // Old hosts reject unknown and scope-local names in restrict(). Only
    // propagate a public global definition still visible unchanged to parent.
    const entries = [];
    const globalNames = new Set(tools.schemas().map(t => t.name));
    for (const { name } of tools.schemas(parent, input.toolSet)) {
        if (name === 'run_code' || !globalNames.has(name))
            continue;
        const current = tools.get(name, parent);
        if (current && tools.get(name) === current)
            entries.push(current);
    }
    return { entries };
}
const NATIVE_SPAWN = ['subagent', 'subagent_fork', 'workflow', 'ralph'];
function canonical(entry) {
    while (entry.origin)
        entry = entry.origin;
    return entry;
}
function nativeSpawn(entry) {
    const tool = canonical(entry);
    const params = tool.parameters;
    return NATIVE_SPAWN.includes(tool.name) || tool.guidance?.section === 'tool:subagent'
        || !!(params && (('prompt' in params && 'description' in params) || ('script' in params && 'meta' in params)));
}
export function planGuard(ctx, parent, input) {
    const { policy, agentName, toolName, askToolName = 'ask_agent' } = input;
    const role = Object.hasOwn(policy.roles, agentName) ? policy.roles[agentName] : {};
    const previous = installed.get(parent);
    const childDepth = resolveChildDepth(parent, undefined);
    const deep = Math.min(nonnegative(input.deep, 'deep'), nonnegative(input.requestDeep ?? input.deep, 'request deep'));
    const relative = nonnegative(childDepth + deep, 'child depth budget');
    const strict = policy.depthPolicy !== 'relative';
    const host = strict ? nonnegative(ctx.subagents.resolveMaxDepth?.() ?? 1, 'host maxDepth') : relative;
    const maxDepth = Math.min(relative, host, policy.depthPolicy === 'root' ? 1 : Infinity, strict ? previous?.maxDepth ?? Infinity : Infinity);
    if (childDepth > maxDepth)
        throw new Error(`subagent depth ${childDepth} exceeds maxDepth ${maxDepth}`);
    const leaf = maxDepth === childDepth;
    const budget = budgetOf(role, input.maxRounds);
    const restricted = !!(role.allowTools || role.denyTools?.length || input.leafDenyTools?.length && leaf);
    const tools = ctx.tools;
    const { entries, opaquePTC, identities, transport } = tools ? parentEntries(ctx, tools, parent, input, role) : {};
    if (opaquePTC && restricted)
        throw new Error('cannot verify parent PTC tool bindings for role restrictions');
    if (restricted || budget) {
        const provider = ctx.subagents.getProvider?.(input.provider);
        if (typeof ctx.subagents.startActivation !== 'function' || typeof ctx.agents?.get !== 'function'
            || typeof ctx.on !== 'function' || typeof parent.ctx?.on !== 'function'
            || (!provider?.continuable && typeof provider?.prepareContinuable !== 'function')) {
            throw new Error('host cannot enforce a restricted activation or budget');
        }
        if (budget && (typeof parent.cancel !== 'function' || typeof parent.ctx.effect !== 'function')) {
            throw new Error('host cannot enforce activation budget cancellation');
        }
        if (restricted && (!entries || typeof ctx.tools?.restrict !== 'function' || typeof ctx.tools.guard !== 'function')) {
            throw new Error('host cannot enforce role tool restrictions');
        }
    }
    // Native spawners cannot propagate our absolute ceiling or allow-list. In
    // strict mode only registry dispatch can spend a child's remaining depth.
    const deny = new Set(strict || restricted || leaf ? NATIVE_SPAWN : []);
    if (leaf)
        for (const name of [toolName, 'use_agent', ...input.leafDenyTools ?? []])
            deny.add(name);
    for (const name of role.denyTools ?? [])
        deny.add(name);
    if (deny.has('run_code') || role.allowTools?.includes('run_code'))
        throw new Error('restrict PTC bindings, not the run_code transport');
    const expand = (set) => {
        for (const [alias, standard] of [[toolName, 'use_agent'], [askToolName, 'ask_agent']]) {
            if (set.has(standard))
                set.add(alias);
        }
    };
    expand(deny);
    const wanted = role.allowTools && new Set(role.allowTools);
    if (wanted)
        expand(wanted);
    const inherited = previous?.toolFilter?.allow && new Set(previous.toolFilter.allow);
    const permitted = new Map();
    const blocked = new Set();
    const candidates = new Set(identities ?? entries);
    if (entries && !opaquePTC && tools?.get) {
        for (const name of deny) {
            const global = transport ? tools.getRegistration?.(name) : tools.get(name);
            if (global)
                candidates.add(global);
        }
    }
    for (const entry of candidates) {
        const origin = canonical(entry);
        if (deny.has(entry.name) || deny.has(origin.name) || ((strict || restricted || leaf) && nativeSpawn(entry))) {
            if (origin.execute)
                blocked.add(origin.execute);
            deny.add(entry.name);
        }
    }
    for (const entry of entries ?? []) {
        if (!deny.has(entry.name) && !blocked.has(canonical(entry).execute) && (!wanted || wanted.has(entry.name))
            && (!inherited || inherited.has(entry.name)))
            permitted.set(entry.name, entry);
    }
    const toolFilter = entries ? { allow: [...permitted.keys()].sort() } : deny.size ? { deny: [...deny] } : undefined;
    const plan = { maxDepth, ...(opaquePTC && { opaquePTC }), ...(toolFilter && { toolFilter }), ...(budget && { budget }) };
    live.set(plan, { transport, entries: entries && permitted, onLimit: input.onLimit });
    return plan;
}
/** Keep the monotonic execution guard even for own registrations exempt from restrict(). */
export function installGuard(child, plan) {
    const state = live.get(plan);
    if (!state)
        throw new Error('restore requires a freshly verified guard plan');
    installed.set(child, plan);
    if (state.entries) {
        const allowed = state.entries;
        child.ctx.tools.guard(exec => {
            if (exec.name === 'run_code' && !plan.opaquePTC && allowed.size > 0) {
                const actual = exec.definition;
                if (state.transport) {
                    if (actual && canonical(actual) === canonical(state.transport))
                        return undefined;
                }
                else if (!actual && !child.ctx.tools.getAll)
                    return undefined; // legacy SDK
            }
            const entry = allowed.get(exec.name);
            if (!entry)
                return `role policy denied tool ${exec.name}`;
            const actual = exec.definition ?? child.ctx.tools.get(exec.name, child);
            if (!actual || canonical(actual) !== canonical(entry))
                return `role policy denied tool ${exec.name}`;
            return undefined;
        });
    }
    const budget = plan.budget;
    if (!budget)
        return;
    let rounds = 0;
    let timer;
    const stop = (reason) => {
        if (state.failure)
            return;
        state.failure = reason;
        clearTimeout(timer);
        try {
            state.onLimit?.(reason);
        }
        catch { /* reporting must not prevent cancellation */ }
        child.cancel({ kind: 'parent' });
    };
    child.ctx.on('agent/request', async ({ agent }, next) => {
        if (agent !== child)
            return next();
        if (budget.maxRounds !== undefined && ++rounds > budget.maxRounds)
            stop(`agent budget exceeded: maxRounds=${budget.maxRounds}`);
        if (state.failure)
            throw new Error(state.failure);
        return next();
    });
    if (budget.timeoutMs !== undefined) {
        child.ctx.effect(() => {
            timer = setTimeout(() => stop(`agent budget exceeded: timeoutMs=${budget.timeoutMs}`), budget.timeoutMs);
            return () => clearTimeout(timer);
        });
    }
}
//# sourceMappingURL=guard.js.map