import { type Language, type PresetEntry, type PresetFields, type PresetKey, type PresetList, type PresetReply, type SavePreset } from '../preset-contract.ts';
import type { Dashboard, DashboardWorkspace, PresetsEndpoint } from '../preset-contract.ts';
import { type PolicyDraft } from './collaboration-state.ts';
import type { TypertRemoteMap } from '@deepseek-ai/dsh-typert-protocol';
type CatalogKey = Extract<keyof TypertRemoteMap, 'models/catalog' | 'session/modelCatalog'>;
export type CatalogRpc = TypertRemoteMap[CatalogKey];
type ModelCatalog = Extract<Awaited<ReturnType<CatalogRpc>>, {
    ok: true;
}>['value'];
export type ModelProviderGroup = ModelCatalog['groups'][number];
export type ModelCatalogModel = ModelProviderGroup['models'][number];
export type DraftMode = 'create' | 'copy' | 'edit' | 'repair';
export interface Draft {
    mode: DraftMode;
    original?: PresetEntry;
    fields: PresetFields;
    body: string;
    source: string;
    advanced: boolean;
}
export interface Failure {
    error: string;
    code: string;
    field?: string;
}
type DiscardAction = 'list' | 'refresh' | 'repair';
export type Confirmation = {
    kind: 'discard';
    action: DiscardAction;
} | {
    kind: 'delete';
    entry: PresetEntry;
} | {
    kind: 'display';
    request: SavePreset;
};
export interface PresetsSnapshot {
    section?: 'presets' | 'policy' | 'runs';
    policy?: PolicyDraft;
    policyFailure?: Failure;
    policyDirty?: boolean;
    policySaved?: boolean;
    workspaces?: DashboardWorkspace[];
    workspaceId?: string;
    dashboard?: Dashboard;
    runsFailure?: Failure;
    runsLoading?: boolean;
    status: 'idle' | 'loading' | 'ready' | 'error';
    list?: PresetList;
    draft?: Draft;
    failure?: Failure;
    listError?: Failure;
    busy: boolean;
    togglingIds?: readonly string[];
    confirmation?: Confirmation;
    notice?: string;
    catalog?: ModelCatalog;
    catalogStatus: 'idle' | 'loading' | 'ready' | 'error';
    catalogError?: string;
    language?: Language;
}
export interface PresetsClient {
    call<T>(endpoint: PresetsEndpoint, payload: unknown): Promise<PresetReply<T>>;
    models(): Promise<ModelCatalog>;
}
export declare function saveRequest(draft: Draft): SavePreset;
export declare function isDirty(draft?: Draft): boolean;
/** One instance per plugin activation: React mounting/unmounting never owns drafts. */
export declare class PresetsController {
    private snapshot;
    private readonly listeners;
    private disposed;
    private generation;
    private loading?;
    private catalogLoading?;
    private toggling;
    private readonly client;
    constructor(client: PresetsClient);
    getSnapshot: () => PresetsSnapshot;
    subscribe: (listener: () => void) => (() => void);
    dispose(): void;
    private publish;
    /** Opening refreshes the roster without replacing an in-progress draft or its revision. */
    open(): void;
    selectSection(section: NonNullable<PresetsSnapshot['section']>): Promise<void>;
    clearRuns(): void;
    showRuns(workspaceId?: string): Promise<void>;
    changePolicy(policy: PolicyDraft): void;
    editPolicy(save?: boolean): Promise<void>;
    load(): Promise<void>;
    private fetchList;
    loadModels(): Promise<void>;
    start(mode: DraftMode, original?: PresetEntry): void;
    field(key: PresetKey, value: string): void;
    text(key: 'body' | 'source', value: string): void;
    advanced(open: boolean): void;
    discard(action: DiscardAction): void;
    private finishDiscard;
    askDelete(entry: PresetEntry): void;
    cancelConfirmation(): void;
    confirm(): Promise<void>;
    toggle(entry: PresetEntry, enabled: boolean): Promise<void>;
    save(): Promise<void>;
    private persist;
}
export {};
