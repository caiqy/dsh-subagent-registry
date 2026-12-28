import { PRESETS_CHANNEL, PRESETS_ENDPOINT_PREFIX } from "./preset-contract.js";
import { createPresetStore, validateId } from "./preset-store.js";
import { writeRegistryConfig } from "./subagents-command.js";
import { currentDisabledAgents } from "./tool-run-agent.js";
import { createHash } from 'node:crypto';
import { dashboardScope, listWorkspaces } from "./workspace-scope.js";
import { readPolicy, savePolicy } from "./policy.js";
import { readDashboard } from "./run-ledger.js";
import { getLiveSession, messageReply, receiptSummary } from "./interactive.js";
import { readStoredEvents } from "./resume.js";
function revision(policy) {
    return { policy, version: createHash('sha256').update(JSON.stringify(policy)).digest('hex') };
}
function fail(code, message) {
    throw Object.assign(new Error(message), { code });
}
function fields(payload, keys) {
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)
        || Object.keys(payload).length !== keys.length || !keys.every(key => Object.hasOwn(payload, key))) {
        fail('invalid_input', 'Invalid request fields');
    }
    return payload;
}
// Exact Connection routes admit only the authenticated host owner. The main panel
// has no implicit session: accept an opaque selection, never a client cwd or path.
async function loadDashboard(ctx, directory, payload, signal) {
    const { workspaceId } = fields(payload, ['workspaceId']);
    if (typeof workspaceId !== 'string' || !workspaceId)
        fail('invalid_input', 'Expected a workspace ID');
    const scope = dashboardScope(ctx, workspaceId);
    try {
        const dashboard = readDashboard(directory, scope);
        // Resolve late receipts only within the selected, authorized workspace. Never wake
        // an agent or persist a stale dashboard snapshot over an in-flight ledger write.
        const pending = new Map();
        for (const row of dashboard.runs) {
            if (row.status !== 'received' || !row.receiptId)
                continue;
            const group = pending.get(row.agentId) ?? [];
            group.push(row);
            pending.set(row.agentId, group);
        }
        for (const [id, group] of pending) {
            signal.throwIfAborted();
            const child = id;
            const live = getLiveSession(ctx, child);
            const events = live?.snapshotEvents(0) ?? await readStoredEvents(ctx, child, { signal });
            if (!events)
                continue;
            for (const row of group) {
                const reply = messageReply(events, row.receiptId, 0, blocks => {
                    row.status = blocks.length ? 'partial' : live ? 'running' : 'interrupted';
                });
                if (reply)
                    Object.assign(row, receiptSummary(reply, row.startedAt));
            }
        }
        return dashboard;
    }
    catch {
        fail('dashboard_error', 'Could not read run records');
    }
}
function loadPolicy(directory) {
    try {
        return revision(readPolicy(directory));
    }
    catch {
        fail('policy_error', 'Cannot read policy; check .registry-policy.json');
    }
}
function updatePolicy(directory, payload) {
    const { version, policy } = fields(payload, ['version', 'policy']);
    // No await between comparing the effective policy and replacing it.
    if (loadPolicy(directory).version !== version)
        fail('conflict', 'Policy changed. Reload before saving.');
    try {
        return revision(savePolicy(directory, policy));
    }
    catch {
        fail('policy_write_failed', 'Could not save policy; check values and directory permissions');
    }
}
/** Public exact Connection routes inherit the /api authentication and Host/Origin fence. */
export async function registerPresetsRpc(ctx, directory, refreshRoster, getLanguage, disabledAgents) {
    const store = createPresetStore(directory);
    const { clientRequestSchema } = await import('@deepseek-ai/dsh-client-connection');
    let pendingToggle = Promise.resolve();
    const serialToggle = (operation) => {
        const result = pendingToggle.then(operation);
        pendingToggle = result.then(() => undefined, () => undefined);
        return result;
    };
    const hasSettings = () => {
        const settings = ctx.get?.('settings');
        return typeof settings?.describe === 'function' && typeof settings?.mutate === 'function';
    };
    const togglePreset = (payload) => serialToggle(async () => {
        if (payload === null || typeof payload !== 'object' || Array.isArray(payload)
            || ![Object.prototype, null].includes(Object.getPrototypeOf(payload))) {
            throw Object.assign(new Error('Expected an object'), { code: 'invalid_input' });
        }
        for (const key of Reflect.ownKeys(payload)) {
            if (typeof key !== 'string' || (key !== 'id' && key !== 'enabled')) {
                throw Object.assign(new Error(`Unknown field: ${String(key)}`), { code: 'invalid_input', field: String(key) });
            }
        }
        const raw = payload;
        validateId(raw.id);
        if (typeof raw.enabled !== 'boolean') {
            throw Object.assign(new Error('Expected a boolean'), { code: 'invalid_input', field: 'enabled' });
        }
        const id = raw.id;
        const enabled = raw.enabled;
        const { entries } = await store.list();
        if (!entries.some(entry => entry.id === id)) {
            throw Object.assign(new Error(`Preset "${id}" does not exist`), { code: 'not_found', field: 'id' });
        }
        if (!hasSettings()) {
            throw Object.assign(new Error('Settings service is not available.'), { code: 'settings_unavailable' });
        }
        const current = [...currentDisabledAgents(disabledAgents)];
        const next = enabled
            ? current.filter(name => name !== id)
            : (current.includes(id) ? current : [...current, id]);
        const changed = next.length !== current.length || next.some((name, index) => name !== current[index]);
        if (changed) {
            const failure = await writeRegistryConfig(ctx, [{ op: 'set', path: ['disabledAgents'], value: next }]);
            if (failure !== undefined) {
                throw Object.assign(new Error(failure), { code: 'settings_write_failed' });
            }
        }
        return { id, enabled, disabledAgents: next };
    });
    for (const endpoint of ['list', 'save', 'remove', 'toggle', 'policy', 'save-policy', 'workspaces', 'dashboard']) {
        const method = `${PRESETS_ENDPOINT_PREFIX}${endpoint}`;
        // rpc.handle captures the provider's shadow context, which cannot read webServer
        // on either supported SDK. Exact Connection routes use the existing authenticated bridge.
        ctx.connection.fetch.register({
            path: `${PRESETS_CHANNEL}/${method}`, methods: ['POST'], requestBody: 'buffered',
            async fetch(request) {
                if (request.headers.get('content-type')?.split(';', 1)[0]?.trim().toLowerCase() !== 'application/json')
                    return new Response('expected application/json', { status: 415 });
                let raw;
                try {
                    raw = await request.json();
                }
                catch {
                    return new Response('invalid JSON', { status: 400 });
                }
                const envelope = clientRequestSchema.safeParse(raw);
                if (!envelope.success || envelope.data.method !== method)
                    return new Response('invalid RPC envelope', { status: 400 });
                let reply;
                try {
                    request.signal.throwIfAborted();
                    const payload = envelope.data.payload;
                    let value;
                    const readOnly = endpoint === 'workspaces' || endpoint === 'dashboard' || endpoint === 'policy';
                    if (endpoint === 'workspaces' || endpoint === 'policy') {
                        if (payload != null)
                            fail('invalid_input', 'This request takes no arguments');
                        value = endpoint === 'policy' ? loadPolicy(directory)
                            : listWorkspaces(ctx);
                    }
                    else if (endpoint === 'dashboard')
                        value = await loadDashboard(ctx, directory, payload, request.signal);
                    else if (endpoint === 'save-policy')
                        value = updatePolicy(directory, payload);
                    else if (endpoint === 'list') {
                        if (payload !== null && payload !== undefined)
                            throw Object.assign(new Error('列表请求不接受参数'), { code: 'invalid_input' });
                        value = {
                            ...(await store.list()),
                            language: getLanguage(),
                            disabledAgents: [...currentDisabledAgents(disabledAgents)],
                            canToggle: hasSettings(),
                        };
                    }
                    else if (endpoint === 'save')
                        value = await store.save(payload);
                    else if (endpoint === 'toggle')
                        value = await togglePreset(payload);
                    else {
                        await store.remove(payload);
                        value = null;
                    }
                    // A completed file operation stays committed even if the request is then cancelled.
                    try {
                        if (!readOnly)
                            await refreshRoster();
                    }
                    catch (error) {
                        throw Object.assign(new Error(`文件操作已完成，但名册刷新失败，请刷新重试：${error instanceof Error ? error.message : String(error)}`), { code: 'roster_refresh_failed' });
                    }
                    reply = { ok: true, value };
                }
                catch (error) {
                    const detail = error instanceof Error ? error : new Error(String(error));
                    const code = 'code' in detail && typeof detail.code === 'string' ? detail.code : 'io_error';
                    const field = 'field' in detail && typeof detail.field === 'string' ? detail.field : undefined;
                    reply = { ok: false, error: detail.message, code, ...(field === undefined ? {} : { field }) };
                }
                return Response.json({ type: 'server-response', rpcId: envelope.data.rpcId, result: { ok: true, value: reply } });
            },
        });
    }
}
//# sourceMappingURL=presets-rpc.js.map