// Modified by caiqy: selectively integrated upstream v0.20.0 compatibility and roster controls; no PTC or new presets.
/**
 * dsh-subagent-registry — register locally-defined custom agents.
 *
 * At session startup this plugin registers two tools (both names
 * configurable): `use_agent` calls any agent defined in
 * `~/.dsh/agents/<name>.md` by name — foreground activation with interrupted-run
 * resume, or (since dsh v0.1.2-alpha.4) a durable `background` conversation
 * that returns the child's id immediately; and `ask_agent` sends a follow-up
 * to a background run and waits for its reply, closing the parent↔child
 * interaction loop on top of the continuation manager's bidirectional
 * `sendMessage`. Each custom agent runs as its own subagent with the file
 * body as its persona, through the already-assembled `spawn` provider. No
 * patch to the dsh base's own tool-subagent; the roster is surfaced directly
 * in the tool description so the model can dispatch by name.
 *
 * @module dsh-subagent-registry
 */
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import z from '@deepseek-ai/schemastery';
import { registerSubagentsCommand } from "./subagents-command.js";
/** Mirrors dsh-skill's bundled-skill rank (a non-load-bearing ordering hint;
 *  the constant is hardcoded there too). Local copy — see the type-import
 *  note above for why dsh-skill is not loaded at runtime here. */
const BUNDLED_SKILL_RANK = 600;
import { agentsDir, expandHome } from "./agents-dir.js";
import { seedBundledAgents } from "./seed-defaults.js";
import { runAgentTool } from "./tool-run-agent.js";
import { askAgentTool } from "./interactive.js";
import { registerDelegationGuidance } from "./delegation-guidance.js";
import { registerPresetsRpc } from "./presets-rpc.js";
import { installChildCompositionListener } from "./host-compat.js";
import { resolveCold } from "./binding.js";
import { readPolicy } from "./policy.js";
import { registerProgramSnapshot } from "./program-tools.js";
import { agentResultTool } from "./result-tool.js";
import { listCustomAgentsTool, watchRoster } from "./roster.js";
// Profile-aware runtime synthesis (the read side of the model-profile
// feature): dsh-tui-pi imports these from this package.
export { agentsDir, dshHome } from "./agents-dir.js";
export { readAgentMaxRounds } from "./agent-caps.js";
export { foregroundLabel, stripForegroundLabel } from "./resume.js";
export { composeAgentRuntime, readModelProfilesDoc, workspaceProfileName } from "./profile-resolution.js";
export const name = 'dsh-subagent-registry';
// --- Bundled skill -----------------------------------------------------------
/** Provider name under `ctx.skills`; doubles as the skill name. */
const SKILL_PROVIDER_NAME = 'dsh-subagent-registry-config';
/** Packaged skill body per language; `../skills/` resolves to the package root
 *  from both lib/ and src/. `zh` keeps the plain `SKILL.md` filename for
 *  backward compatibility (existing installs and the GitHub/manual path). */
const SKILL_BODY_URLS = {
    zh: new URL('../skills/dsh-subagent-registry-config/SKILL.md', import.meta.url),
    en: new URL('../skills/dsh-subagent-registry-config/SKILL.en.md', import.meta.url),
    ru: new URL('../skills/dsh-subagent-registry-config/SKILL.ru.md', import.meta.url),
};
/** Resource base served with the skill so its relative links resolve. */
const SKILL_RESOURCE_BASE = {
    kind: 'directory',
    path: fileURLToPath(new URL('../skills/dsh-subagent-registry-config/', import.meta.url)),
};
const SKILL_INVOCATION = { modelInvocable: true, userInvocable: true };
/**
 * Routing descriptions, one per language; each must stay identical to the
 * frontmatter of the matching SKILL.<lang>.md file (asserted in tests) and
 * within the 500-char routing budget.
 */
const SKILL_DESCRIPTIONS = {
    zh: 'dsh 子代理注册表插件（@caiqy/dsh-subagent-registry）使用与配置指南。凡涉及自定义子代理、use_agent/ask_agent、agents 目录、agent .md 编写、子代理续跑，或要调整本插件配置时先读本指南：~/.dsh/agents/*.md frontmatter 全键（name/deep/display_name/description/model/thinking/background/maxRounds）、entry config 八键（agentsDir/provider/toolName/askToolName/leafDenyTools/resume/language/disabledAgents）、ask_user_question 代写 agent 文件向导、中断 run 续跑语义、接入与使用体检（插件装没装/挂没挂、模型用没用过）。触发词：子代理、agent、use_agent、ask_agent、agents 目录、续跑、resume、体检、调试、没调用、语言、换语言。',
    en: 'Guide to the dsh subagent registry plugin. Covers custom subagents, use_agent/ask_agent, the agents dir, agent .md authoring, resume semantics, plugin config: ~/.dsh/agents/*.md frontmatter keys, entry config keys agentsDir/provider/toolName/askToolName/leafDenyTools/resume/language/disabledAgents, ask_user_question wizard, usage diagnostics. Triggers: subagent, agent, use_agent, ask_agent, resume, debug, not called, language, язык.',
    ru: 'Руководство по плагину реестра суб-агентов dsh (@caiqy/dsh-subagent-registry): использование и настройка. Читайте при работе с суб-агентами, use_agent/ask_agent, каталогом agents, написании agent .md, продолжении (resume) прерванных запусков или настройке плагина: frontmatter ~/.dsh/agents/*.md, ключи entry config, мастер создания агентов через ask_user_question, диагностика. Триггеры: суб-агент, agent, use_agent, ask_agent, agents, продолжение, resume, отладка, не вызывается, язык.',
};
/**
 * Build the bundled-skill provider for one language: the routing description
 * and the served body both follow the configured `language` (zh serves the
 * plain SKILL.md for backward compatibility). Built inside `apply` so the
 * language is read from the run config captured there.
 */
function buildSkillProvider(language) {
    const candidate = {
        name: SKILL_PROVIDER_NAME,
        description: SKILL_DESCRIPTIONS[language],
        invocation: SKILL_INVOCATION,
        provider: SKILL_PROVIDER_NAME,
        source: 'bundled',
        resourceBase: SKILL_RESOURCE_BASE,
        rank: BUNDLED_SKILL_RANK,
        locator: SKILL_BODY_URLS[language],
    };
    return {
        name: SKILL_PROVIDER_NAME,
        list: () => Promise.resolve([candidate]),
        async get(_candidate) {
            return {
                name: candidate.name,
                description: candidate.description,
                invocation: candidate.invocation,
                provider: candidate.provider,
                source: candidate.source,
                resourceBase: SKILL_RESOURCE_BASE,
                content: stripFrontmatter(await readFile(SKILL_BODY_URLS[language], 'utf8')),
            };
        },
    };
}
/**
 * Strip a leading YAML frontmatter block (`---` / body / `---`) from a skill
 * markdown file. `SkillDefinition.content` must be the instruction body after
 * metadata removal — the same shape the filesystem provider serves — so the
 * bundled SKILL.md, which keeps its frontmatter for the GitHub/manual install
 * paths, has the block removed when served through {@link skillProvider.get}.
 * Tolerant by design: input that does not open with a `---` line, or whose
 * frontmatter block is never closed, is returned unchanged. Mirrors the
 * delimiter semantics of the upstream skill-filesystem provider.
 */
export function stripFrontmatter(raw) {
    const firstLineEnd = raw.indexOf('\n');
    if (firstLineEnd < 0 || raw.slice(0, firstLineEnd).replace(/\r$/, '') !== '---')
        return raw;
    let lineStart = firstLineEnd + 1;
    while (lineStart <= raw.length) {
        const nextNewline = raw.indexOf('\n', lineStart);
        const lineEnd = nextNewline < 0 ? raw.length : nextNewline;
        if (raw.slice(lineStart, lineEnd).replace(/\r$/, '') === '---') {
            return raw.slice(nextNewline < 0 ? raw.length : nextNewline + 1).trim();
        }
        if (nextNewline < 0)
            return raw;
        lineStart = nextNewline + 1;
    }
    return raw;
}
/**
 * Tool injection seam + the subagent (provider) seam + the agent factory seam
 * (`ctx.agents.resume` drives interrupted-run continuation), like
 * dsh-tool-subagent plus the resume dependency — plus the skill registry that
 * serves the bundled usage/config guide.
 */
export const inject = ['tools', 'subagents', 'agents', 'skills', 'systemPrompt'];
/**
 * Plugin config. `agentsDir` defaults to the dsh-home agents dir
 * (`$DSH_HOME/agents`, i.e. `~/.dsh/agents`), `provider` reuses
 * dsh-base's already-assembled `spawn` provider, `toolName` names the
 * dispatch tool, `askToolName` names the follow-up tool, `leafDenyTools`
 * overrides the tool list removed from `deep: 0` (leaf) agents' children
 * (default: all agent-spawning tools in the dsh base distribution plus
 * `toolName` itself), `resume` selects when `use_agent` continues a
 * prior interrupted run of the same agent (default `auto`), and
 * `language` selects the UI and bundled skill language (`zh` by default,
 * `en`, `ru`). The bundled agent roster is always Chinese.
 * `disabledAgents` is a volatile roster filter.
 */
export const Config = z.object({
    agentsDir: z.string().default('~/.dsh/agents'),
    provider: z.string().default('spawn'),
    toolName: z.string().default('use_agent'),
    askToolName: z.string().default('ask_agent'),
    leafDenyTools: z.array(z.string()).default([]),
    resume: z.union(['auto', 'opt-in', 'off']).default('auto'),
    language: z.union(['zh', 'en', 'ru']).default('zh'),
    disabledAgents: z.array(z.string()).default([]).volatile(),
});
export function apply(ctx, config) {
    // Locale affects the UI, commands and configuration guide, not agent files.
    const language = config.language ?? 'zh';
    // `inject = ['skills']` guarantees the service exists on every real host;
    // register unconditionally so a missing service fails loud instead of
    // silently dropping the bundled skill. The provider is built per apply so
    // the routing description and served body follow the configured language.
    ctx.skills.registerProvider(() => buildSkillProvider(language));
    // Resolve the agents dir against the dsh home: the schema default literal
    // means "the agents dir under the dsh home", so `$DSH_HOME` is honored by
    // the same resolution the host uses (dshHome) — this keeps seeding, the
    // tool's roster and the profile store (`$DSH_HOME/model-profiles.json`)
    // under one root. A configured custom path is taken verbatim (after `~`
    // expansion).
    const dir = config.agentsDir === '~/.dsh/agents' ? agentsDir() : expandHome(config.agentsDir);
    const runConfig = { ...config, agentsDir: dir, language };
    registerProgramSnapshot(ctx, runConfig);
    // Seed before registration so the first tool description includes the roles.
    // Any existing Markdown file, even a broken one, protects a user-owned roster.
    try {
        seedBundledAgents(dir);
    }
    catch {
        // Seeding is an install convenience, never a hard dependency.
    }
    // Register the dispatch + follow-up tools as soon as the configured subagent provider
    // (e.g. `spawn`) is available. Cordis activates mutually independent
    // plugins in parallel, so the provider backend plugin's `apply` may run
    // *after* this plugin's apply; a synchronous fail-early pre-check here would
    // therefore lose the race and drop the tool. Instead we register
    // immediately when the provider already exists, and otherwise wait for the
    // `subagent/provider-added` event (emitted by ctx.subagents.registerProvider)
    // before registering. The tool's execute always re-resolves the provider at
    // call time through ctx.subagents.startActivation, so no further check is needed.
    let refreshRoster = async () => { };
    // Web is optional: CLI/TUI mounts must keep their dispatch tools without Connection.
    ctx.inject?.(['connection', 'webServer'], web => registerPresetsRpc(web, dir, () => refreshRoster(), () => runConfig.language, runConfig.disabledAgents));
    registerSubagentsCommand({ ctx, agentsDir: dir, language, disabledAgents: runConfig.disabledAgents, refreshRoster: () => refreshRoster() });
    // Activation hosts (the 0.2.1 line) carry a fresh child's persona and leaf
    // scoping out-of-band: the start request no longer holds `persona` /
    // `toolFilter`, so each dispatch reserves them under the child's durable id
    // and this listener installs them on the child scope at the `subagent/start`
    // edge — before the first prompt is queued. No-op on the 0.2.0 line (the
    // request fields exist there; nothing is ever parked).
    ctx.effect(() => installChildCompositionListener(ctx, info => resolveCold(ctx, runConfig, info)), 'dsh-subagent-registry:child-composition');
    const registerTool = () => {
        ctx.effect(() => {
            let definition = runAgentTool(ctx, runConfig);
            let followUpDefinition = buildFollowUp();
            let dispatch = ctx.tools.register(definition);
            let followUp = ctx.tools.register(followUpDefinition);
            const roster = listCustomAgentsTool(ctx, runConfig, () => definition);
            const removeRoster = ctx.tools.register(roster);
            const removeResult = ctx.tools.register(agentResultTool(ctx, dir));
            const options = { roster, mode: () => readPolicy(dir).delegationMode };
            let guidance = registerDelegationGuidance(ctx, definition, followUpDefinition, options);
            let active = true;
            let pending = Promise.resolve();
            function buildFollowUp() {
                return askAgentTool(ctx, {
                    agentsDir: dir,
                    toolName: config.askToolName ?? 'ask_agent',
                    dispatchToolName: config.toolName,
                    provider: config.provider, leafDenyTools: config.leafDenyTools,
                    disabledAgents: runConfig.disabledAgents,
                });
            }
            const replace = async () => {
                const next = runAgentTool(ctx, runConfig);
                const nextFollowUp = buildFollowUp();
                const dispatchChanged = next.description !== definition.description;
                const followUpChanged = nextFollowUp.description !== followUpDefinition.description;
                // Roster refresh updates whichever tool descriptions actually changed.
                if (!active || (!dispatchChanged && !followUpChanged))
                    return;
                const previous = definition;
                const previousFollowUp = followUpDefinition;
                guidance();
                if (dispatchChanged)
                    await dispatch();
                if (followUpChanged) {
                    await followUp();
                }
                if (!active)
                    return;
                try {
                    if (dispatchChanged) {
                        dispatch = ctx.tools.register(next);
                        definition = next;
                    }
                    if (followUpChanged) {
                        followUp = ctx.tools.register(nextFollowUp);
                        followUpDefinition = nextFollowUp;
                    }
                }
                catch (error) {
                    if (dispatchChanged && definition === next) {
                        await dispatch();
                        dispatch = ctx.tools.register(previous);
                        definition = previous;
                    }
                    if (followUpChanged && followUpDefinition !== previousFollowUp) {
                        await followUp();
                    }
                    if (followUpChanged) {
                        followUp = ctx.tools.register(previousFollowUp);
                        followUpDefinition = previousFollowUp;
                    }
                    guidance = registerDelegationGuidance(ctx, previous, previousFollowUp, options);
                    throw error;
                }
                guidance = registerDelegationGuidance(ctx, definition, followUpDefinition, options);
            };
            refreshRoster = () => {
                const operation = pending.then(replace);
                pending = operation.catch(() => { });
                return operation;
            };
            const unwatch = watchRoster(dir, () => refreshRoster());
            return async () => {
                active = false;
                unwatch();
                await removeResult();
                await removeRoster();
                refreshRoster = async () => { };
                await pending;
                guidance();
                await dispatch();
                await followUp();
            };
        }, `dsh-subagent-registry:${config.toolName}`);
    };
    // TODO(upstream): upstream added a read-only `list_subagent_models`
    // tool on the 0.1.2 alpha line (model-selection policy; spawns nothing, so
    // it cannot occupy the official subagent capacity budget). Investigated
    // against the 0.1.2-rc.1 closure — still NOT attachable from
    // a third-party plugin today: `registerListSubagentModels(ctx, policy)` is a
    // module-private function of @deepseek-ai/dsh-tool-subagent (its entry
    // exports only `Config/apply/inject/name`), its required `policy` argument is
    // the route list that plugin itself projects into each Session
    // (`subagentModelSelectionPolicy` state key, fed by the host
    // `subagent-model-selection` setting), and the global tool name is owned by
    // that plugin's delegation-tool instances ("at most one instance in a tool
    // scope may own model selection"). Revisit only if upstream exports a public
    // discovery seam; until then the roster's frontmatter `model` routes stay
    // the model-visible surface for where a pinned subagent may land.
    //
    // Concurrency and depth limits are OFFICIAL-owned as of 0.1.7: this plugin
    // keeps no concurrency counter or queue of its own. dsh-subagent enforces
    // `maxActiveSubagents` (volatile, default 8) through its ActivationManager
    // and `maxDepth` (volatile, default 1) at start; tune them from a profile
    // patch (`subagent: { maxActiveSubagents: N, maxDepth: M }`) or
    // `settings.update('subagent', …)` — see README. The per-agent `maxRounds`
    // frontmatter key stays: the official seam has no round budget.
    if (ctx.subagents.getProvider(config.provider) !== undefined) {
        registerTool();
        return;
    }
    let removeListener;
    removeListener = ctx.on('subagent/provider-added', () => {
        if (ctx.subagents.getProvider(config.provider) !== undefined) {
            registerTool();
            removeListener?.();
        }
    });
}
//# sourceMappingURL=index.js.map