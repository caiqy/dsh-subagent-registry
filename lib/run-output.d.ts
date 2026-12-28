import type { JsonValue } from '@deepseek-ai/dsh-util-values';
import type { ContentBlock } from '@deepseek-ai/dsh-llm';
/** Join text blocks from a canonical block array without trusting values. */
export declare function textOf(output: readonly unknown[]): string;
/** Map a non-`completed` stop reason to a human headline for the parent model. */
export declare function stopReasonError(reason: string): string;
/** The read offset refers to the original text, never to a status or provenance prefix. */
export declare function boundedOutput(output: readonly ContentBlock[], id: string, receiptId?: string): JsonValue[];
export declare function failureText(reason: string, target: string, id: string, output: readonly ContentBlock[], diagnostic?: string, receiptId?: string): string;
