import { watch } from 'node:fs';
import { defineTool } from '@deepseek-ai/dsh-tools';
import { listAgentFiles } from "./agents-dir.js";
import { readPolicy } from "./policy.js";
import { composeAgentRuntime } from "./profile-resolution.js";
import { currentDisabledAgents } from "./tool-run-agent.js";
import { programView } from "./program-tools.js";
import { inspectRoute, routeLabel } from "./route-check.js";
function summary(value, limit) {
    return value.length <= limit ? value : value.slice(0, limit - 1) + '…';
}
/** Resolve the caller's workspace and live role switches, not a mount-time cache. */
export function listCustomAgentsTool(ctx, cfg, dispatch) {
    return defineTool({
        name: 'list_custom_agents',
        description: 'List enabled custom roles, effective model routes and configured limits without starting agents. Model availability is checked at dispatch.',
        parameters: {
            name: { type: 'string', description: 'Exact role name for a longer description.' },
            check_route: { type: 'boolean', description: 'With name only: resolve model and effort metadata through the registry adapter. No generation or native picker check.' },
            cursor: { type: 'integer', description: 'Zero-based offset from nextCursor.' },
            limit: { type: 'integer', description: 'Page size, 1–20; default 10.' },
        },
        output: {
            schema: {
                type: 'object', additionalProperties: false, properties: {
                    agents: { type: 'array', required: true, items: { type: 'json' } },
                    total: { type: 'integer', required: true },
                    nextCursor: { type: 'integer' },
                    depthPolicy: { type: 'string', required: true },
                },
            },
            render: (_args, value) => [{ type: 'text', text: JSON.stringify(value) }],
        },
        isConcurrencySafe: () => true,
        async execute({ name, check_route, cursor = 0, limit = 10 }, exec) {
            const { agent } = exec;
            const step = exec.toolStep;
            const tool = dispatch();
            const program = agent && programView(ctx, agent, step);
            if (!agent || (program ? program.bindings.get(tool.name) !== tool
                : ctx.tools.get(tool.name, agent) !== tool || (step && (step.agent !== agent || !step.declares(tool))))) {
                throw new Error('Custom delegation unavailable in this step');
            }
            if (!Number.isSafeInteger(cursor) || cursor < 0 || !Number.isInteger(limit) || limit < 1 || limit > 20) {
                throw new Error('Expected a nonnegative cursor and limit from 1 to 20');
            }
            const { depthPolicy, roles } = readPolicy(cfg.agentsDir);
            if (check_route && !name)
                throw new Error('check_route requires an exact role name');
            if (depthPolicy === 'root' && agent.session.header.origin === 'subagent') {
                throw new Error('Custom delegation restricted to the root agent');
            }
            const disabled = new Set(currentDisabledAgents(cfg.disabledAgents));
            const active = listAgentFiles(cfg.agentsDir).agents.filter(({ meta }) => !disabled.has(meta.name) && (!name || meta.name === name) && Number.isSafeInteger(meta.deep));
            const page = await Promise.all(active.slice(cursor, cursor + limit).map(async ({ meta }) => {
                const runtime = composeAgentRuntime(meta.name, meta, { startDir: agent.session.header.cwd });
                const role = roles[meta.name];
                const rounds = role?.maxRounds ?? meta.maxRounds;
                return {
                    name: meta.name, description: summary(meta.description ?? '', name ? 1000 : 140),
                    model: routeLabel(runtime.model), thinking: runtime.thinking ?? 'inherited',
                    ...(check_route && { routeCheck: await inspectRoute(ctx, runtime, exec.signal) }),
                    deep: meta.deep, background: meta.background === true,
                    ...(role?.allowTools ? { allowCount: role.allowTools.length } : {}),
                    ...(role?.denyTools ? { denyCount: role.denyTools.length } : {}),
                    ...(role?.budgetEnabled && rounds ? { maxRounds: rounds } : {}),
                    ...(role?.budgetEnabled && role.timeoutMs ? { timeoutMs: role.timeoutMs } : {}),
                };
            }));
            const nextCursor = cursor + page.length;
            return { agents: page, total: active.length, depthPolicy, ...(nextCursor < active.length ? { nextCursor } : {}) };
        },
    });
}
/** Coalesce native editor save/rename bursts. Dispatch still rereads its file
 * if watching is unavailable; registration changes are decided by refresh. */
export function watchRoster(dir, refresh, delay = 100) {
    let timer;
    let watcher;
    const stop = () => {
        clearTimeout(timer);
        watcher?.close();
        watcher = undefined;
    };
    try {
        watcher = watch(dir, { persistent: false }, (_event, filename) => {
            if (!watcher || (filename && !filename.endsWith('.md')))
                return;
            clearTimeout(timer);
            timer = setTimeout(() => {
                if (watcher)
                    void refresh().catch(() => { });
            }, delay).unref();
        });
        watcher.on('error', stop);
    }
    catch {
        stop();
    }
    return stop;
}
//# sourceMappingURL=roster.js.map