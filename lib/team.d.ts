import type { Context } from '@deepseek-ai/cordis';
import type { ToolDefinition, ToolRunContext } from '@deepseek-ai/dsh-tools';
import type { JsonValue } from '@deepseek-ai/dsh-util-values';
export declare const teamTaskParameters: {
    readonly team_task_id: {
        readonly type: "string";
        readonly description: "Optional ready shared task to claim before dispatch. Background starts also attempt to transfer ownership to the new instance.";
    };
    readonly team_revision: {
        readonly type: "integer";
        readonly description: "Required with team_task_id: the current task revision.";
    };
};
type Step = {
    agent: unknown;
    declares(tool: ToolDefinition): boolean;
};
type TeamExecution = ToolRunContext & {
    toolStep?: Step;
};
export declare function canUseTeamBoard(ctx: Context, agent: unknown, step?: Step): boolean;
type DispatchResult = {
    kind: string;
    output: JsonValue[];
    subagentId?: string;
    subagentName?: string;
};
/** Optional CAS handshake around a single otherwise unchanged dispatch. */
export declare function withTeamTask<T extends DispatchResult>(ctx: Context, { team_task_id: id, team_revision: revision }: {
    team_task_id?: string;
    team_revision?: number;
}, exec: TeamExecution, dispatch: () => Promise<T>, onTeam?: (agentId: string, summary: string) => void): Promise<T>;
export {};
