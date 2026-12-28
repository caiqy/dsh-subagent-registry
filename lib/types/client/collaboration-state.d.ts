import type { DashboardRun, PolicyRevision, RegistryPolicy, RolePolicy } from '../preset-contract.ts';
/** Preserve unsubmitted text (including separators) and distinguish omitted from empty allow lists. */
export interface RoleDraft {
    restrictTools: boolean;
    allowTools: string;
    denyTools: string;
    budgetEnabled: boolean;
    maxRounds: string;
    timeoutMs: string;
}
export interface PolicyDraft extends Omit<RegistryPolicy, 'roles'> {
    version: string;
    roles: Record<string, RoleDraft>;
}
export declare function roleDraft(policy?: RolePolicy): RoleDraft;
export declare function policyDraft({ version, policy }: PolicyRevision): PolicyDraft;
export declare function policyRequest(draft: PolicyDraft): PolicyRevision;
interface Sample {
    total: number;
    count: number;
}
interface RoleSummary {
    count: number;
    completed: number;
    failed: number;
    cancelled: number;
    interrupted: number;
    resumed: number;
    durationMs: Sample;
    tokens: Sample;
    costUsd: Sample;
}
export declare function summarizeRuns(runs: DashboardRun[]): Map<string, RoleSummary>;
export {};
