import { readPolicy } from "./policy.js";
import { isAgentDisabled, loadAgent } from "./tool-run-agent.js";
import { composeAgentRuntime } from "./profile-resolution.js";
import { planGuard } from "./guard.js";
import { lookup, owned, revision, verifyBinding, limited } from "./run-ledger.js";
import { runOwner } from "./workspace-scope.js";
/** The same derivation runs for dispatch, explicit follow-up and cold activation. */
export function prepareRole(ctx, cfg, parent, name, toolStep, requestDeep, cold = false) {
    const dir = cfg.agentsDir;
    const agent = loadAgent(dir, name, []);
    const runtime = composeAgentRuntime(name, agent.meta, { startDir: parent.session.header.cwd });
    const policy = readPolicy(dir);
    let childId;
    let limit;
    const guard = planGuard(ctx, parent, { policy, agentName: name, deep: agent.meta.deep, requestDeep,
        maxRounds: agent.meta.maxRounds, toolName: cfg.toolName, askToolName: cfg.askToolName,
        leafDenyTools: cfg.leafDenyTools, provider: cfg.provider, toolStep, cold,
        onLimit(reason) {
            limit = reason;
            if (childId)
                limited(dir, childId, reason);
        },
    });
    const version = revision(agent, { runtime, provider: cfg.provider, deep: agent.meta.deep,
        depth: policy.depthPolicy, maxDepth: guard.maxDepth, tools: guard.toolFilter, budget: guard.budget });
    return { agent, runtime, guard, version, composition: { persona: agent.body, toolFilter: guard.toolFilter, guard },
        attach(id) { childId = id; if (limit)
            limited(dir, id, limit); },
    };
}
export function restoreRole(ctx, cfg, parent, id, name, step, cold = false) {
    const binding = owned(cfg.agentsDir, runOwner(ctx, parent), id);
    if (!binding.background || (name && name !== binding.role))
        throw new Error('Only background dispatches of this role accept follow-ups');
    if (isAgentDisabled(binding.role, cfg.disabledAgents))
        throw new Error(`Agent ${binding.role} is disabled`);
    const current = prepareRole(ctx, cfg, parent, binding.role, step, binding.requestDeep, cold);
    verifyBinding(binding, binding.role, current.version, true);
    current.attach(id);
    return current;
}
export function resolveCold(ctx, cfg, info) {
    const binding = lookup(cfg.agentsDir, info.id);
    if (!binding)
        return undefined; // Other providers share this host event.
    const parentId = ctx.agents.get(info.id)?.session.header.parentSession;
    const parent = parentId && ctx.agents.get(parentId);
    if (!parent || binding.parentId !== parent.id)
        throw new Error('Unavailable registry parent');
    return restoreRole(ctx, cfg, parent, info.id, undefined, undefined, true).composition;
}
//# sourceMappingURL=binding.js.map