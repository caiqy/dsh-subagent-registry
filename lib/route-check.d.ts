import type { Context } from '@deepseek-ai/cordis';
type Runtime = {
    model?: string;
    thinking?: string;
};
export declare function routeLabel(model?: string): string;
/** Ask the execution adapter, not the native delegation picker or a model catalog. */
export declare function inspectRoute(ctx: Context, { model, thinking }: Runtime, signal: AbortSignal): Promise<{
    status: string;
    error?: string;
}>;
export declare function checkRoute(ctx: Context, runtime: Runtime, signal: AbortSignal): Promise<void>;
export {};
