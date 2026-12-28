import type { RunOwner, dashboardScope } from './workspace-scope.ts';
import type { Context } from '@deepseek-ai/cordis';
import type { SessionId } from '@deepseek-ai/dsh-session';
import type { AgentFile } from './agents-dir.ts';
import type { Dashboard, DashboardRun } from './preset-contract.ts';
import { type MinimalSessionEvent } from './resume.ts';
type Row = DashboardRun & {
    key: string;
    boundary: number;
    followUp?: boolean;
};
export interface Binding {
    agentId: string;
    parentId: string;
    workspace: string;
    role: string;
    background: boolean;
    revision: string;
    limit?: string;
    requestDeep?: number;
    rows: Row[];
}
export declare function prepareLedger(dir: string): void;
export declare function revision(agent: AgentFile, effective: unknown): string;
export declare function lookup(dir: string, id: string): Binding | undefined;
export declare function owned(dir: string, parent: RunOwner, id: string): Binding;
export declare function verifyBinding(binding: Binding, role: string, revision: string, background: boolean): void;
export declare function begin(dir: string, parent: RunOwner, agentId: string, role: string, revision: string, background: boolean, boundary?: number, requestDeep?: number): `${string}-${string}-${string}-${string}-${string}`;
export declare function updateRun(dir: string, id: string, patch: Partial<DashboardRun>, key?: string): void;
export declare function limited(dir: string, id: string, reason: string): void;
export declare function statusFor(reason: string): DashboardRun['status'];
export declare function tokenWindow(events: readonly MinimalSessionEvent[], offset: number): Pick<DashboardRun, 'tokens' | 'tokenEvents'>;
export declare function countTokens(events: readonly MinimalSessionEvent[]): number | undefined;
export declare function finish(ctx: Context, dir: string, id: SessionId, key: string, reason: string, output?: readonly unknown[]): Promise<void>;
export declare function readDashboard(dir: string, scope: ReturnType<typeof dashboardScope>): Dashboard;
export {};
