# Agent format & configuration reference

The full reference for dsh-subagent-registry: every frontmatter key the
parser recognizes, the exact validation and failure modes, the `deep` /
`thinking` semantics, resume mechanics, background dispatch and the
configuration surface. For a quick start, see the [README](../README.md).

## Supported hosts

The same package is tested on published DSH `0.2.0-rc.2` and `0.2.1-rc.2` SDK closures. It selects public APIs before dispatch: `start` / `startContinuable` on the old host, `startActivation` with `caller` / `parent` delivery on the new host. A failed accepted call never falls back to another dispatch API.

Both hosts support foreground resume and background follow-ups within their own persisted session format; cross-version session migration is not provided. Older resume waits use scoped public lifecycle events and descendant queries, including live grandchildren and parked continuables. Cancellation drains the owning forest using the host's available drain API. Session persistence and the host's `sessionQuery` service are required for catalog lookup and follow-ups.

## Web preset management

The **子智能体** sidebar entry opens a full workspace page with separate create, copy, edit and complete-source repair forms. It uses the configured directory, including shared profile directories. Existing names remain fixed; display-name changes require confirmation because historical runs retain their old labels. File identity must match the frontmatter name. Invalid files remain visible with diagnostics.

Structured saves patch only edited fields and body text, preserving comments and unknown keys; opaque frontmatter uses source editing. Hash revisions reject stale saves and deletes. Publication uses a synced temporary file, exclusive creation and replacement rather than truncation. Operations are serialized within this store; an external process can still race the final revision check and rename/unlink. New names use 1–64 ASCII letters, digits, underscores or hyphens. Existing safe Unicode basenames remain manageable. Links and path fragments are refused. Text submissions are capped at 8 MiB; reading existing larger files is supported.

Opening, refreshing and successful CRUD update real scoped tool registrations for subsequent model requests. Running calls, descendants and their captured personas continue unchanged. The optional authenticated Connection/WebServer integration does not disable CLI/TUI dispatch when Web services are absent. Page-local discard actions ask for confirmation; switching host pages retains a client-lifetime draft, without a global navigation interception or persistence across restart/unload.

## Agent definition format

An agent is `<agents-dir>/<name>.md` — a loose `key: value` frontmatter block
(delimited by `---` lines) followed by a markdown body that is used **verbatim**
as the child's persona (system prompt). The table below lists every key
this plugin recognizes:

| Key            | Type                              | Default                  | Validation / failure mode                                                                                                                                                                                       |
| -------------- | --------------------------------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`         | string                            | —                        | **Required.** Missing or empty → whole file dropped: `` missing required frontmatter key `name` ``.                                                                                                             |
| `deep` | non-negative integer | `1` | Zero means leaf; positive values grant at most this many more generations under the selected policy. |
| `display_name` | string | absent | UI label, not an ownership or delivery address. |
| `description`  | string                            | absent                   | One-line roster subtitle; rendered under the agent name in the `use_agent` tool description.                                                                                                                     |
| `model`        | `provider/model` route            | absent (= inherit)       | Split at the first `/` into `agentOptions.{provider,model}`; a value with no slash is taken as a provider name with an inherited model. Absent → the child inherits the deployment's default model.                |
| `thinking`     | `off` / `low` / `medium` / `high` / `max` | absent (= inherit) | Case-sensitive. **Any other value drops the whole file** at parse time: `` invalid `thinking`: expected one of off/low/medium/high/max, got "<value>" ``. See *Adapter support* under `thinking` semantics below.     |
| `background`   | strict `true` / `false`           | absent (= foreground)    | Case-sensitive, no abbreviations. **Any other value drops the whole file**: `` invalid `background`: expected true or false, got "<value>" ``. When `true`, `use_agent` dispatches as a durable background conversation. |

The parser is deliberately tolerant: `key: value`, optional surrounding
quotes, CRLF or LF, no template substitution. **Unknown frontmatter keys are
silently ignored** — no warning, no error. In particular, the `extensions`
field from the pi-side fun-agent convention **is not supported here**:
writing `extensions: ["*", "workhorse-gate"]` parses cleanly, then does
nothing. Leave it out. The same is true for `tools`, `system_prompt`, `color`,
or any other field the parser doesn't read. Note the empty-value asymmetry: a
key line that parses to `''` (`name:` with nothing after the colon) drops the
file only for `name` and `deep` (they require a value); for `thinking`,
`background`, and the optional `display_name` / `description` / `model` keys,
an empty value is treated as if the key were absent and the file is kept.
Frontmatter lines that do not match `<key>: <value>` — leading whitespace,
comment-looking lines, etc. — are silently ignored.

Minimal working template:

```markdown
---
name: my-agent
display_name: 我的代理
description: "Short subtitle shown in the use_agent roster"
model: opencode-go/deepseek-v4-flash
thinking: high
deep: 0
---

You are my-agent. The markdown body is used verbatim as the system prompt.
```

## Configuration

| Config field  | Default              | Description                                                              |
| ------------- | -------------------- | ------------------------------------------------------------------------ |
| `agentsDir`   | `$DSH_HOME/agents` (falls back to `~/.dsh/agents`) | Directory holding `<name>.md` agent definitions. Only the schema default literal `~/.dsh/agents` is resolved against the dsh home (so `$DSH_HOME` is honored); any other value is used verbatim after `~` expansion, NOT re-anchored to the dsh home. |
| `provider`    | `spawn`              | Subagent provider the child runs through (reuses dsh-base's `spawn`).    |
| `toolName`    | `use_agent`          | Name of the dispatch tool.                                               |
| `askToolName` | `ask_agent`          | Name of the follow-up tool (send a message to a background run and wait for its reply). |
| `leafDenyTools` | `[]` (computed default) | Explicit tool-deny list installed on `deep: 0` (leaf) children. Empty = computed default (every agent-spawning tool in the dsh base distribution plus `toolName`). |
| `resume`      | `auto`               | When `use_agent` continues a prior interrupted run: `auto` resumes whenever one exists, `opt-in` only when the caller passes `resume: true`, `off` never (an explicit `resume: true` still overrides). |

## Resuming interrupted runs

Long subagent runs (>10 min) die for many reasons — API errors, cancellation,
a crashed dsh process, a token limit — and re-dispatching the same agent used
to mean redoing everything from zero. It doesn't anymore.

**Nothing extra is logged**: dsh already persists every in-process subagent
child as a full session under the deployment's session store
(`~/.dsh/sessions/...`), interrupted runs included. What was missing is the
recall layer, which this plugin now provides on top of the stock mechanisms:

1. On each `use_agent` call, the plugin enumerates the calling conversation's
   direct foreground children. The newest candidate must have a verified binding for this parent, workspace, role file and effective settings. Label-only history is insufficient. Background children are excluded.
2. The child's persisted event log is classified by its **last accounting
   `turn/end`**: anything other than `completed` (error, aborted, max-tokens,
   crash with no recorded turn result) marks the run as interrupted and
   resumable. Cancelled pending input or a later unclosed turn also count,
   even when an earlier accounting turn completed.
3. The child session is resumed (`ctx.agents.resume`) with the same
   composition a fresh dispatch applies — the current agent-file body as the
   persona, the frontmatter `model` route, and the leaf tool scoping for
   `deep: 0` agents — and driven for exactly one continuation turn with a
   "continue where you left off, don't redo finished work" instruction. The
   original task and all partial work are already in the child's replayed
   context.
4. The result flows back to the parent like any `use_agent` result, prefixed
   with a provenance line naming the resumed session. If the continuation
   fails again, the next call simply resumes it again — each retry keeps
   accumulating progress.

Tool-call parameters:

| Parameter  | Effect                                                                       |
| ---------- | ---------------------------------------------------------------------------- |
| `fresh: true`  | Force a clean start, ignoring any interrupted prior run.                 |
| `resume: true` | Require resuming; the call fails loudly if no interrupted run exists.    |

A failed lookup, unreadable selected log, busy session, failed setup, or failed
cleanup is reported without starting another child. Explicit `fresh: true`
skips lookup and starts a new conversation.

Foreground resume binds the exact live parent and validates the persisted
parent id before publication. It applies current persona/model/tool options,
observes caller and parent-scope cancellation, waits for descendants, and
releases both descendants and the handle even when cleanup fails.

**Host limitation (both supported versions):** the public API cannot cold-resume with
caller-only delivery and composition overrides under the manager. This
foreground compatibility path therefore does not occupy manager capacity,
cannot be stopped by `interrupt_agent`, and cannot send a stock
`send_message` to the parent. Cancel the owning foreground call to stop it.
New dispatch and background follow-ups use managed activations.

The host descriptor parser decides cross-version continuation compatibility.
Unknown/external catalog entries are not selected. Explicit `resume: true`
reports no compatible candidate; use `fresh: true` to restart deliberately.

## Interactive subagents (background + follow-ups)

dsh ≥ 0.1.2-rc.1 made parent↔child conversations bidirectional: a parent and
its **continuable** children exchange follow-up messages via `send_message`,
and every continuable child keeps a durable session across residency epochs
(a finished child goes cold and is transparently resumed by the next
message). This plugin brings custom agents onto that machinery:

**Dispatch** — either declare it in the agent file or per call:

```markdown
---
name: worker
background: true
---
You are the worker …
```

```sh
use_agent(agent: "worker", prompt: "…", background: true)   # per call overrides frontmatter
# → started background agent "worker" (durable subagent id <id>)
```

The call returns the child's durable subagent id **immediately**; the parent
keeps working while the child runs, and the runtime delivers a settlement
notice when the run ends. The selected depth policy, `model`, and `thinking`
apply equally to foreground and background runs. Background dispatch always opens a
**new** conversation — it is mutually exclusive with `resume: true` and
ignores `fresh` (foreground calls continue interrupted foreground runs).

**Follow up** — the new `ask_agent` tool closes the loop:

```sh
ask_agent(agent: "worker", message: "how far did you get?")
```

It addresses a unique background run of that role (or an exact owned run by
`agent_id`), and **waits for the reply**: a mid-turn child takes the message
at its nearest step boundary; a finished child's durable session resumes and
the message starts a new turn. Pass **exactly one** of `agent` (an agent
name) or `agent_id` (the durable id a background dispatch returned); passing
both or neither is rejected at validation. The tool result is the child's
reply text, with a status line when the turn ended abnormally
(`max-tokens`, error, …) and the partial output preserved. Optional
`timeout` (seconds) bounds the wait; passing `0` or a negative number is
treated as omitting it (the call waits until the conversation moves on).
The wait reconstructs the persisted inbox and matches the accepted message id
to its consuming turn, including messages delivered during a running step.
Prefer `ask_agent(agent_id: "<subagentId>", message: "…")` when several runs
share a label. For delivery only, pass the returned `subagentName` (when
available) to `send_message` as `agent`; never guess it from the display label.
A reply timeout after delivery does not retract the message. Wait for the
notification instead of sending the same instruction again.

Notes:

- Background dispatch and follow-ups need the deployment's session
  persistence and `sessionQuery`; missing required services fail loudly.
- Only a unique background instance is addressable by name. Use `get_agent_result(agent_id, message_id)` for a late receipt, never resend on timeout. A label cannot prove ownership. Missing bindings or changed identity, workspace, model or limits block recovery.
- `send_message` is delivery-only. Other messaging tools depend on host and role permissions.

## `deep` semantics

New installs and upgrades default to `host`: `deep` can only tighten the host and ancestor ceilings. Existing nested tasks may be rejected. Choose `relative` for the old per-child limit or `root` for root-only dispatch. Delegation defaults to `smart`; `legacy` restores the old guidance.

`use_agent` accepts an optional nonnegative integer `deep`. It can only reduce the role budget. A value of zero forces a leaf. Recovery retains that bound when omitted; an incompatible change is refused. Native messages bypass the plugin’s preflight. Without a binding, native children cannot be distinguished from historical custom children: do not use native delivery as recovery. The dashboard shows the latest recorded handoff, not a live team board.

The effective ceiling is the minimum of child depth plus `deep`, the host ceiling and the inherited ceiling. `root` caps it at one. Zero means leaf. Strict mode removes native spawners that cannot propagate the ceiling. Role allow-lists intersect the parent and host tool set; denies and leaf restrictions win. Opaque PTC roots provide no verifiable bindings: child tools are withheld, and explicit tool restrictions fail closed.

On PTC hosts with scoped `getRegistration`, common development tools and role-listed names are checked at prompt assembly and again at dispatch. Replaced or withdrawn definitions are excluded. Use binding names, not `run_code`, in role policies. Tool filtering is not filesystem isolation. `list_custom_agents` with `name` and `check_route: true` checks adapter metadata and explicit effort, not credentials or live generation.

### Who owns the concurrency and depth limits (since dsh 0.1.7)

The official dsh-subagent service owns both budgets; this plugin keeps **no
concurrency counter or queue of its own** (the official ActivationManager
admits, parks, and drains children):

- `maxActiveSubagents` — maximum live children sharing uninterrupted
  continuable parent links. Volatile, default `8`.
- `maxDepth` — volatile, normally `1`; read as a tree ceiling by default.

Tune them without a restart (both fields are `.volatile()`): put
`subagent: { maxActiveSubagents: N, maxDepth: M }` into the profile patch, or
call `settings.update('subagent', …)` at runtime. `deep: 0` leaves stay
tool-denied regardless of these values.

Role budgets are opt-in. Each activation counts model requests and elapsed time. The policy maxRounds overrides the role frontmatter. Exceeding the budget cancels the activation and blocks automatic continuation. Unsupported hard restrictions fail before dispatch.

## `thinking` semantics

The optional frontmatter `thinking` key sets the reasoning effort used for
the dispatched child's model calls:

| Value                        | Meaning                                                                     |
| ---------------------------- | --------------------------------------------------------------------------- |
| `off` / `low` / `medium` / `high` / `max` | Reasoning effort stamped onto every model call of the child.                   |
| *(key absent)*               | Nothing is injected — the child runs at the model's default effort.         |

Values outside this whitelist are **not** clamped: the agent file is marked
**broken** at parse time (`invalid \`thinking\`: expected one of
off/low/medium/high/max, got "…"`) and excluded from the roster until fixed.

Mechanically the effort travels natively: the declared level is stamped into
the start request's `agentOptions.reasoningEffort` — identically across the
fresh-dispatch and resume branches — and the host's subagent service hands it
to the provider when composing the child. It requires the provider's
`agentOptions` capability: the in-process `spawn` provider (this plugin's
default) declares it, and a provider without the capability is rejected
loudly at start rather than silently dropping the declared level.

Adapter support for `medium` depends on the route: `llm-deepseek` routing
advertises only `off` / `low` / `high` / `max`, so a declared `medium` fails
loudly with an unsupported reasoning-effort error before any network I/O;
pi-ai-style routes accept whatever efforts the model catalog advertises for
the selected model.

## Known limitations

- The local `.registry-policy.json` and `.registry-runs/` are under `agentsDir`. Protect that directory like the role files. File replacement (including atomic editor saves) may require a fresh dispatch. Never remove records to try to change permissions.
- A reply belongs to the consumption turn. Several messages consumed together can share that output. Timeout does not retract a message. Use `get_agent_result` with the exact receipt; long text supports `offset`.
- Team claims require `team_task_id` and `team_revision` and an authorized native step. A failed transfer does not start another run. Use the official board to resolve conflicts. No automatic wake-up.

## Publishing note (maintainers)

This plugin is a **dsh plugin**: its `@deepseek-ai/*` imports must resolve to
the single dsh closure instance the host provides. Never declare
`@deepseek-ai/*` in `dependencies` — pnpm would install a **second** copy of
the cordis/dsh-session closure, breaking module identity and surfacing as
bizarre runtime errors like
`Cannot read properties of undefined (reading 'prepare')` in
session-persistence. Keep them in `peerDependencies` (and `devDependencies`
for local typecheck/build), matching `@aiwayds/dsh-tui-pi`'s convention.


## Roster controls and selective rc.2 integration

`disabledAgents` is an eighth entry-config key: an array of agent names, default `[]`, hot-reloaded without changing agent files. Disabled agents are omitted from both tool rosters; dispatch and follow-ups by name are rejected. Disabled roles also reject follow-ups by `agent_id`.

Run `/registry-config` on a host with command and question services. Check every agent that should be disabled, including currently disabled names; uncheck to re-enable. Saving refreshes both tool descriptions. Cancellation writes nothing; names missing from the displayed roster retain their existing configuration. Without an interactive question surface, edit `disabledAgents` in the plugin entry config. Example: `disabledAgents: [reviewer]`.

This fork selectively integrates upstream v0.20.0 rc.2 activation, direct-child lookup and resume/join/drain fixes, preserving per-step delegation-tool admission. It excludes the new opt-in templates, Native/Codemode host presets and PTC toolchain. Integration checks and real-host checks are reported separately.
