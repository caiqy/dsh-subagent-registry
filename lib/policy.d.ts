import type { RegistryPolicy } from './preset-contract.ts';
export type { RegistryPolicy, RolePolicy } from './preset-contract.ts';
export declare function atomicJson(path: string, value: unknown): void;
export declare function readJson(path: string): unknown;
export declare function readPolicy(dir: string): RegistryPolicy;
export declare function savePolicy(dir: string, value: unknown): RegistryPolicy;
