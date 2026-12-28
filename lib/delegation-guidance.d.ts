import type { Context } from '@deepseek-ai/cordis';
import type { ToolDefinition } from '@deepseek-ai/dsh-tools';
import type { RegistryPolicy } from './policy.ts';
type Mode = RegistryPolicy['delegationMode'];
type GuidanceOptions = {
    mode?: () => Mode;
    roster?: ToolDefinition;
};
/** Preserve the host's settlement and concurrency rules, even in solo mode. */
export declare function registerDelegationGuidance(ctx: Context, dispatch: ToolDefinition, ask: ToolDefinition, options?: GuidanceOptions): () => void;
export {};
