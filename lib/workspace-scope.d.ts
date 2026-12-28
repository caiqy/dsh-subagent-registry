import type { Context } from '@deepseek-ai/cordis';
import type { Agent } from '@deepseek-ai/dsh-agent';
import type { DashboardWorkspace } from './preset-contract.ts';
export declare function listWorkspaces(ctx: Context): DashboardWorkspace[];
export type RunOwner = Pick<Agent, 'id' | 'session'> & {
    workspaceId?: string;
    unaccounted?: boolean;
};
export declare function runOwner(ctx: Context, parent: Agent): RunOwner;
export declare function dashboardScope(ctx: Context, id: string): {
    id: string;
    included: Set<string>;
    legacy: Map<string, string | undefined>;
};
