import type { Context } from '@deepseek-ai/cordis';
import type { Agent } from '@deepseek-ai/dsh-agent';
import type { ToolDefinition } from '@deepseek-ai/dsh-tools';
import { type RolePolicy } from './policy.ts';
import type { RunAgentConfig } from './tool-run-agent.ts';
type Names = Pick<RunAgentConfig, 'toolName' | 'askToolName' | 'leafDenyTools'>;
export declare function registerProgramSnapshot(ctx: Context, cfg: RunAgentConfig): void;
export declare function programView(ctx: Context, agent: Agent, toolStep: unknown, cold?: {
    cfg: Names;
    role: RolePolicy;
}): {
    transport: ToolDefinition;
    bindings: Map<string, ToolDefinition>;
    identities: ToolDefinition[];
} | undefined;
export declare function programParent(ctx: Context, agent: Agent, step: unknown, cfg: Names, role: RolePolicy, cold?: boolean): {
    entries: never[];
    opaquePTC: boolean;
    identities?: undefined;
    transport?: undefined;
} | {
    entries: ToolDefinition[];
    identities: ToolDefinition[];
    transport: ToolDefinition;
    opaquePTC?: undefined;
};
export {};
