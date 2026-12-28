import { lstatSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { validateId } from "./preset-store.js";
const modes = ['smart', 'legacy', 'solo', 'parallel', 'panel', 'review', 'team', 'economy'];
const depths = ['host', 'relative', 'root'];
function record(value, allowed) {
    if (!value || typeof value !== 'object' || ![Object.prototype, null].includes(Object.getPrototypeOf(value))
        || Object.keys(value).some(k => ['__proto__', 'constructor', 'prototype'].includes(k) || (allowed && !allowed.includes(k)))) {
        throw new Error('Invalid registry policy object or field');
    }
    return value;
}
function parsePolicy(value) {
    const { depthPolicy, delegationMode, roles } = record(value, ['depthPolicy', 'delegationMode', 'roles']);
    if (!depths.some(d => d === depthPolicy) || !modes.some(m => m === delegationMode))
        throw new Error('Invalid depth or delegation mode');
    const policies = Object.create(null);
    for (const [id, raw] of Object.entries(record(roles))) {
        validateId(id);
        const role = record(raw, ['allowTools', 'denyTools', 'budgetEnabled', 'maxRounds', 'timeoutMs']);
        const clean = {};
        for (const key of ['allowTools', 'denyTools']) {
            const list = role[key];
            if (list === undefined)
                continue;
            if (!Array.isArray(list) || list.length > 512 || list.some(t => typeof t !== 'string' || !t || t.length > 256 || /[\s\p{Cc}]/u.test(t))) {
                throw new Error(`Invalid ${id}.${key}`);
            }
            clean[key] = [...new Set(list)].sort();
        }
        if (role.budgetEnabled !== undefined) {
            if (typeof role.budgetEnabled !== 'boolean')
                throw new Error('Invalid budgetEnabled');
            clean.budgetEnabled = role.budgetEnabled;
        }
        for (const key of ['maxRounds', 'timeoutMs']) {
            const n = role[key];
            if (n === undefined)
                continue;
            if (typeof n !== 'number' || !Number.isSafeInteger(n) || n < 1 || n > 2147483647)
                throw new Error(`Invalid ${id}.${key}`);
            clean[key] = n;
        }
        policies[id] = clean;
    }
    return { depthPolicy, delegationMode, roles: policies };
}
export function atomicJson(path, value) {
    const temp = `${path}.${randomUUID()}.tmp`;
    writeFileSync(temp, JSON.stringify(value), { mode: 0o600, flag: 'wx' });
    try {
        renameSync(temp, path);
    }
    finally {
        rmSync(temp, { force: true });
    }
}
export function readJson(path) {
    const stat = lstatSync(path, { throwIfNoEntry: false });
    if (!stat)
        return undefined;
    if (!stat.isFile() || stat.size > 1024 * 1024)
        throw new Error('Invalid registry data file');
    return JSON.parse(readFileSync(path, 'utf8'));
}
const filename = '.registry-policy.json';
export function readPolicy(dir) {
    const value = readJson(join(dir, filename));
    return value === undefined ? { depthPolicy: 'host', delegationMode: 'smart', roles: Object.create(null) } : parsePolicy(value);
}
export function savePolicy(dir, value) {
    const policy = parsePolicy(value);
    if (Buffer.byteLength(JSON.stringify(policy)) > 1024 * 1024)
        throw new Error('Registry policy is too large');
    atomicJson(join(dir, filename), policy);
    return policy;
}
//# sourceMappingURL=policy.js.map