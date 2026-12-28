/** Admission is planned before start/send/resume. Only the serializable boundary goes into a binding. */
import type { Context } from '@deepseek-ai/cordis';
import type { Agent } from '@deepseek-ai/dsh-agent';
import type { ToolRestriction } from '@deepseek-ai/dsh-tools';
import type { RegistryPolicy } from './policy.ts';
export interface GuardPlan {
    readonly maxDepth: number;
    readonly opaquePTC?: boolean;
    readonly toolFilter?: ToolRestriction;
    readonly budget?: {
        readonly maxRounds?: number;
        readonly timeoutMs?: number;
    };
}
interface GuardInput {
    policy: RegistryPolicy;
    agentName: string;
    deep: number;
    requestDeep?: number;
    maxRounds?: number;
    provider: string;
    toolName: string;
    askToolName?: string;
    leafDenyTools?: readonly string[];
    toolStep?: unknown;
    cold?: boolean;
    toolSet?: unknown;
    onLimit?: (reason: string) => void;
}
export declare function guardFailure(plan: GuardPlan): string | undefined;
export declare function rejectGuard(plan: GuardPlan, error: unknown): void;
export declare function planGuard(ctx: Context, parent: Agent, input: GuardInput): GuardPlan;
/** Keep the monotonic execution guard even for own registrations exempt from restrict(). */
export declare function installGuard(child: Agent, plan: GuardPlan): void;
export {};
