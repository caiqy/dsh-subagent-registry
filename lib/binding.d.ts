import type { Context } from '@deepseek-ai/cordis';
import type { Agent } from '@deepseek-ai/dsh-agent';
import type { SessionId } from '@deepseek-ai/dsh-session';
import type { SubagentRunInfo } from '@deepseek-ai/dsh-subagent';
import { type RunAgentConfig } from './tool-run-agent.ts';
/** The same derivation runs for dispatch, explicit follow-up and cold activation. */
export declare function prepareRole(ctx: Context, cfg: RunAgentConfig, parent: Agent, name: string, toolStep?: unknown, requestDeep?: number, cold?: boolean): {
    agent: import("./agents-dir.ts").AgentFile;
    runtime: {
        model?: string;
        thinking?: string;
    };
    guard: import("./guard.ts").GuardPlan;
    version: string;
    composition: {
        persona: string;
        toolFilter: import("@deepseek-ai/dsh-tools").ToolRestriction | undefined;
        guard: import("./guard.ts").GuardPlan;
    };
    attach(id: string): void;
};
export declare function restoreRole(ctx: Context, cfg: RunAgentConfig, parent: Agent, id: SessionId, name?: string, step?: unknown, cold?: boolean): {
    agent: import("./agents-dir.ts").AgentFile;
    runtime: {
        model?: string;
        thinking?: string;
    };
    guard: import("./guard.ts").GuardPlan;
    version: string;
    composition: {
        persona: string;
        toolFilter: import("@deepseek-ai/dsh-tools").ToolRestriction | undefined;
        guard: import("./guard.ts").GuardPlan;
    };
    attach(id: string): void;
};
export declare function resolveCold(ctx: Context, cfg: RunAgentConfig, info: SubagentRunInfo): {
    persona: string;
    toolFilter: import("@deepseek-ai/dsh-tools").ToolRestriction | undefined;
    guard: import("./guard.ts").GuardPlan;
} | undefined;
