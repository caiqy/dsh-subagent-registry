import type { Context } from '@deepseek-ai/cordis';
import { type ToolDefinition } from '@deepseek-ai/dsh-tools';
import { type RunAgentConfig } from './tool-run-agent.ts';
/** Resolve the caller's workspace and live role switches, not a mount-time cache. */
export declare function listCustomAgentsTool(ctx: Context, cfg: RunAgentConfig, dispatch: () => ToolDefinition): ToolDefinition;
/** Coalesce native editor save/rename bursts. Dispatch still rereads its file
 * if watching is unavailable; registration changes are decided by refresh. */
export declare function watchRoster(dir: string, refresh: () => Promise<void>, delay?: number): () => void;
