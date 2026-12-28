/** Shared JSON contract for the authenticated Connection RPC and client. */
/** UI language the server delivers with the preset list; clients fall back to zh. */
export type Language = 'zh' | 'en' | 'ru';
export declare const PRESETS_CHANNEL = "/api";
export declare const PRESETS_ENDPOINT_PREFIX = "subagent-presets/";
export type PresetsEndpoint = 'list' | 'save' | 'remove' | 'toggle' | 'policy' | 'save-policy' | 'workspaces' | 'dashboard';
export interface RolePolicy {
    allowTools?: string[];
    denyTools?: string[];
    budgetEnabled?: boolean;
    maxRounds?: number;
    timeoutMs?: number;
}
export interface RegistryPolicy {
    depthPolicy: 'host' | 'relative' | 'root';
    delegationMode: 'smart' | 'legacy' | 'solo' | 'parallel' | 'panel' | 'review' | 'team' | 'economy';
    roles: Record<string, RolePolicy>;
}
export interface PolicyRevision {
    version: string;
    policy: RegistryPolicy;
}
export interface DashboardWorkspace {
    id: string;
    title: string;
}
/** One activation, scoped server-side. No input, raw transcript or host paths. */
export interface DashboardRun {
    agentId: string;
    role: string;
    status: 'received' | 'running' | 'partial' | 'completed' | 'interrupted' | 'cancelled' | 'failed' | 'unknown';
    startedAt: number;
    durationMs?: number;
    resumed?: boolean;
    receiptId?: string;
    result?: string;
    team?: string;
    tokens?: number;
    /** Absolute session event offsets and their usage. Shared replies can overlap. */
    tokenEvents?: [offset: number, tokens: number][];
    costUsd?: number;
}
export interface Dashboard {
    runs: DashboardRun[];
    team?: string;
}
export declare const PRESET_KEYS: readonly ["name", "display_name", "description", "model", "thinking", "deep", "background", "maxRounds"];
export type PresetKey = (typeof PRESET_KEYS)[number];
export type PresetFields = Partial<Record<PresetKey, string>>;
export interface PresetEntry {
    id: string;
    version: string;
    fields: PresetFields;
    source: string;
    body: string;
    error?: string;
    structured: boolean;
}
export interface PresetList {
    directory: string;
    entries: PresetEntry[];
    language?: Language;
    disabledAgents?: string[];
    canToggle?: boolean;
}
export interface TogglePreset {
    id: string;
    enabled: boolean;
}
export interface TogglePresetResult {
    id: string;
    enabled: boolean;
    disabledAgents: string[];
}
export interface SavePreset {
    id: string;
    /** null creates a file; a read revision updates that exact file. */
    version: string | null;
    patch?: Partial<Record<PresetKey, string | null>>;
    body?: string;
    /** Full original-text repair, exclusive of patch/body. */
    source?: string;
    confirmDisplayName?: boolean;
}
export interface DeletePreset {
    id: string;
    version: string;
}
export type PresetReply<T> = {
    ok: true;
    value: T;
} | {
    ok: false;
    error: string;
    code: string;
    field?: string;
};
