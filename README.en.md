# dsh-subagent-registry

Personal distribution: `@caiqy/dsh-subagent-registry@dsh`, based on upstream v0.17.0 (`36b4acf`) with selectively ported v0.20.0 compatibility fixes and roster controls. Upstream attribution is preserved; see LICENSE, LICENSE-MIT and NOTICE for Apache-2.0 integration and original MIT contributions. Personal releases use the `main` branch of `caiqy/dsh-subagent-registry` and [publish-caiqy.yml](.github/workflows/publish-caiqy.yml), with tags `caiqy-subagent-registry-v<version>`. Do not enable both distributions together: they share Cordis, tool and skill IDs. Releases use GitHub-hosted Node 24 / npm 11, OIDC with environment `npm-publish`, the `dsh` dist-tag and provenance; the workflow verifies public SRI and downloaded bytes. First run `pnpm release subagent-registry 0.17.0-dsh.1 --check` in the parent workspace after pushing source.

[中文](./README.md)

Register locally-defined custom agents (`~/.dsh/agents/*.md`) as callable
subagents in [dsh](https://github.com/deepseek-ai/deepseek-harness) — the main
conversation invokes them by name through `use_agent`, background runs take
follow-ups via `ask_agent`, and interrupted runs resume from their saved
partial work. No host patching, no code — a markdown file per agent.

## Why

- **One markdown file is one agent** — frontmatter carries the model/thinking
  settings, the body is the system prompt, changes take effect immediately.
- **Resumes interrupted runs** — after an error, cancellation, token limit or
  crash, the next call for the same agent continues from the saved partial
  work instead of starting over.
- **Role-aware delegation guidance** — Concise English guidance directs delegation to a matching custom role with a self-contained prompt, runs independent tasks in the background, and uses `subagent_fork` only when conversation inheritance is necessary. It applies only where this plugin's dispatch tool is visible; unloading restores the host guidance.
- **Background dispatch + two-way follow-ups** — `background: true` runs the
  agent as a durable background conversation while the parent keeps working;
  `ask_agent` sends a follow-up and waits for the reply.
- **Five development roles** — use only the specialist needed; handle simple tasks directly.
- **Built on the official subagent machinery** — no reimplementation: every
  custom agent starts through dsh's stock `spawn` provider, so each child is a
  real dsh subagent (full session, persistence, continuable). New capabilities
  in the official subagent stack (bidirectional messaging, say) are inherited
  automatically; the native `subagent` tool keeps working alongside — the two
  coexist without interference.
- **Pure plugin** — uses the host's public subagent machinery. The development branch has isolated checks on `0.3.0-rc.5` and `0.4.0-rc.1` in addition to the older RC matrix. Alpha probes do not imply support. See the [compatibility report (Chinese)](docs/SUBAGENT-COMPATIBILITY.md).

Dispatch is selected by public API availability (feature detection, no version-number branches): the 0.2.1 line uses `startActivation` with `caller` / `parent` delivery for foreground/background work; the 0.2.0 line uses `start` / `startContinuable`. A selected call's failure is propagated without retrying through another dispatch API. On the 0.2.1 line the start request no longer carries a child persona or the leaf tool filter — the plugin installs the reserved persona section and leaf restriction on the child's own agent scope at the `subagent/start` edge (the same section and window the host's own composition uses), matching the 0.2.0-line request-field semantics. Foreground resume uses public `agents.resume` with current composition and caller cancellation, but is outside manager capacity and `interrupt_agent` control; resumed children cannot use stock `send_message` to contact the parent. Background follow-ups remain managed. Failure to inspect or resume a selected session is an error; use explicit `fresh: true` to restart.

## Five bundled roles (Chinese only)

The lead decides scope, assigns disjoint writes and integrates results. Choose by the missing deliverable, not a mandatory sequence.

| When | Role | Deliverable |
| --- | --- | --- |
| A system or symptom needs explanation | [Technical Analyst](templates/agents/zh/analyst.md) · `analyst` | Call path, evidence and a discriminating check |
| A design or interface needs a decision | [Software Architect](templates/agents/zh/architect.md) · `architect` | Viable options, trade-offs, compatibility and rollback |
| Behavior and write scope are clear | [Software Engineer](templates/agents/zh/developer.md) · `developer` | Focused change, regression tests and self-checks |
| A proposal or diff needs a second opinion | [Code Reviewer](templates/agents/zh/reviewer.md) · `reviewer` | Substantiated risks by impact, trigger and consequence, or no findings |
| Test design or acceptance evidence is needed | [QA Engineer](templates/agents/zh/tester.md) · `tester` | Scenarios, expected vs observed results, reproductions and untested cases |

All five are foreground leaves (`deep: 0`) by default, inheriting model and reasoning settings unless overridden by workspace profiles. Only the Software Engineer is asked to edit source. Role instructions are not a sandbox: configure tool restrictions in collaboration policy for enforcement and check host support.

## Usage

Example: `use_agent(agent: "analyst", prompt: "A follow-up sometimes returns the previous reply. Trace the receipt mapping without edits and identify a triggering sequence.", fresh: true)`. Use `fresh: true` for a separate task; follow up on background work with `ask_agent(agent_id: "returned instance ID", message: "…")`.

For a local matching bug, give `developer` the write scope and acceptance criteria. If batched receipts require a new storage contract, ask `architect` to compare backward-compatible options first. The lead chooses one. On the same candidate, `reviewer` can inspect concurrency hazards while `tester` reproduces a late receipt independently.

**Upgrades:** Mounting seeds defaults only if `agentsDir` has no top-level Markdown files. Existing roles (`workhorse`, `oldfox`, `rubber-duck` included) are not replaced, renamed or aliased. Copy selected templates above under their original names without overwriting files. Check model, disable and permission settings for each new ID.

## Subagent preset manager

Select **子智能体** in the left sidebar navigation to open a full workspace page. It reads the configured `agentsDir` and supports creating, copying, editing, repairing complete source, and deleting presets. Broken files keep their diagnostics; reading or refreshing an empty directory does not seed files. Existing internal names are fixed. Display-name changes require confirmation because older runs may no longer be found by name.

The manager and external Markdown saves refresh the roster without interrupting running calls. Refresh manually or remount if watching is unavailable. Dispatch always rereads the file.

Use the collaboration and runs tabs to edit policy and inspect workspace-specific summaries. `list_custom_agents` pages through the active roles. Only a unique background instance is addressable by name. Use `get_agent_result(agent_id, message_id)` for a late receipt, never resend on timeout. A label cannot prove ownership. Missing bindings or changed identity, workspace, model or limits block recovery.

Run history uses workspace IDs and current parent-session membership, not shared directories. Unassigned runs stay session-local. Legacy records require a matching parent and directory digest. Browsing never rewrites the ledger; verified continuations and follow-ups upgrade the binding.

Updates preserve unknown fields, comments and untouched body text, reject external revisions, and use full source editing when local changes cannot be preserved safely. Failed saves and cancelled discard confirmations retain the draft. Switching host pages retains the current client's draft; restarting or unloading the plugin does not. Deletion confirms the impact on profiles sharing the directory.

Build and install the client artifact; an existing process may need a restart to load this new plugin entry. Once loaded, preset CRUD needs no restart.

## Define your own

Drop a file into `~/.dsh/agents/`:

```markdown
---
name: my-agent
description: "One-line subtitle shown in the use_agent roster"
model: opencode-go/deepseek-flash
thinking: high
---

You are my-agent. This markdown body is used verbatim as the system prompt.
```

Frontmatter keys: `name` (required), `description`, `display_name`, `model`
(`provider/model`; absent = inherit), `thinking`
(`off/low/medium/high/max`; absent = inherit), `deep` (`0` = leaf, may not
spawn subagents; default `1`), `background` (`true` = dispatch in the
background by default). Unknown keys are silently ignored.

### Concurrency and round limits (since 0.1.7)

**Concurrency and nesting depth are owned by the official dsh-subagent
service** — this plugin keeps no concurrency counter or queue of its own (the
official ActivationManager schedules): `maxActiveSubagents` (live-children
cap, default `8`) and `maxDepth` (delegation-depth cap, default `1`). Both are
volatile fields, tunable without a restart — via a profile patch
`subagent: { maxActiveSubagents: N, maxDepth: M }` or at runtime with
`settings.update('subagent', …)`. New installs and upgrades default to `host`: `deep` can only tighten the host and ancestor ceilings. Existing nested tasks may be rejected. Choose `relative` for the old per-child limit or `root` for root-only dispatch. Delegation defaults to `smart`; `legacy` restores the old guidance.

Role budgets are opt-in. Each activation counts model requests and elapsed time. The policy maxRounds overrides the role frontmatter. Exceeding the budget cancels the activation and blocks automatic continuation. Unsupported hard restrictions fail before dispatch.

→ **Full reference**: [docs/AGENT-FORMAT.md](docs/AGENT-FORMAT.md) — every key's
validation and failure modes, `deep`/`thinking` semantics, resume mechanics,
background dispatch, configuration fields, known limitations.

## Plugin config (entry config, seven keys)

The config hangs on the patch mount block that loads the plugin (the `config:`
section of the cordis.patch.yml `insert` entry):

| Key             | Default         | Description                                                                                       |
| --------------- | --------------- | ------------------------------------------------------------------------------------------------- |
| `agentsDir`     | `~/.dsh/agents` | Agent file directory; the default literal is resolved against `$DSH_HOME`, custom values are used verbatim after `~` expansion. |
| `provider`      | `spawn`         | Subagent provider (reuses dsh-base's `spawn`).                                                    |
| `toolName`      | `use_agent`     | Dispatch tool name.                                                                               |
| `askToolName`   | `ask_agent`     | Follow-up tool name.                                                                              |
| `leafDenyTools` | `[]`            | Tool deny list for `deep: 0` leaf children; empty = static default intersected with the host's registered tools. |
| `resume`        | `auto`          | Resume mode: `auto` / `opt-in` / `off`.                                                           |
| `language`      | `zh`            | UI, commands and configuration guide: `zh` (default), `en` or `ru`. Restart after changes. The five bundled roles are always in Chinese; existing agent files are never rewritten. |

## Bundled skill

The plugin ships a bundled skill named `dsh-subagent-registry-config`. Whenever the
conversation touches custom subagents, agent `.md` authoring, resume semantics,
or this plugin's configuration, dsh loads the bundled usage & configuration
guide, so the model can write agent files for you (collecting choices via
`ask_user_question`) and adjust the plugin config without digging through the
README. The skill is versioned and published with the package
(`skills/dsh-subagent-registry-config/SKILL.md`, plus an English `SKILL.en.md`
and a Russian `SKILL.ru.md` selected by the `language` key — see the table above).

## Installation

**Requires dsh >= 0.2.0-rc.2** (the RC/stable line; the alpha line is not supported). Compatibility validated through `0.2.0-rc.2` and `0.2.1-rc.2`. The host must mount session persistence and `sessionQuery`. Resume and follow-ups use each host's own session format; cross-version migration is not provided.

Option A — mount a checkout into a dsh profile:

```sh
dsh plugin --profile tui add ~/github/dsh-subagent-registry
```

Option B — npm dependency: `npm i @caiqy/dsh-subagent-registry`, then load
the plugin under the stable id `dsh-subagent-registry` in your profile's
config, or mount it through a bundle patch (see `cordis.patch.yml` in this
repo for the pattern).

## Uninstall

```sh
dsh plugin --profile <name> remove @caiqy/dsh-subagent-registry
```

The host splices the plugin out of the profile; restart dsh and the
`use_agent` / `ask_agent` tools are gone. **Your agent files in
`~/.dsh/agents/` stay** — they are user-owned and never re-seeded or
overwritten. dsh-tui-pi degrades gracefully without this plugin (you just
lose custom-agent dispatch).

## Development

```sh
npm run check    # tsc --noEmit
npm run build    # tsc -> lib/
npm test         # unit regressions and real npm install in a temporary directory (no LLM)
npm run test:host # current SDK's real services/persistence/manager/spawn; scripted model, no network
npm run test:hosts # same compiled plugin, two published SDK closures with version checks
```

The published package has no install lifecycle hooks and needs no build-script approval for this plugin. After installing repository dependencies, explicitly run `npm run link-closure` when typechecking against the host closure (optionally set `DSH_CLOSURE_DIR`). Consumer installs never run this command automatically.

Prepare isolated SDKs from the plugin directory (reuse existing closures when available):

```sh
npm install --prefix ../../.tmp/dsh-type-closure-rc2 --ignore-scripts @deepseek-ai/dsh@0.2.0-rc.2 @deepseek-ai/dsh-session-query@0.2.0-rc.2
npm install --prefix ../../.tmp/dsh-type-closure --ignore-scripts @deepseek-ai/dsh@0.2.1-rc.2 @deepseek-ai/dsh-session-query@0.2.1-rc.2 @deepseek-ai/dsh-working-directory@0.2.1-rc.2
```

Override `DSH_TEST_RC2_CLOSURE_DIR` / `DSH_TEST_021_CLOSURE_DIR` with other isolated `node_modules` directories. Only model responses are scripted; host services and persistence use their actual published implementations.

### The `@deepseek-ai/*` dependency contract (why optional peers)

This repo declares the `@deepseek-ai/*` packages (`cordis`, `dsh-subagent`,
`dsh-llm`, `schemastery`, …) as **optional peerDependencies** in releases
(`>=0.2.0-rc.2 || >=0.2.1-rc.1`). That is a deliberate two-layer split:

- **Release semantics (for consumers)**: the declaration says "use the host's
  own copies, range `>=0.2.0-rc.2 || >=0.2.1-rc.1`". Optional peers are never auto-installed
  by pnpm or npm, so they cannot materialize a second copy in the profile's
  `node_modules` that shadows the host's bundled closure. What does break
  hosts is a hard dependency pinned to an old rc — that can render a 0.2.x
  host unbootable (a known community failure mode).
- **Dev typecheck (for this repo)**: devDependencies pin the newer SDK;
  `scripts/link-dsh-closure.mjs` (explicit `npm run link-closure`) symlinks
  `node_modules/@deepseek-ai/*` to `DSH_CLOSURE_DIR` or the global dsh install's closure, keeping
  exactly one `@deepseek-ai/cordis` in the type graph — a second copy breaks
  the cordis `declare module` augmentation (`Property 'settings' does not
  exist on type 'Context'`).

Maintenance rule: keep these entries as optional peers — never move them back
to dependencies/devDependencies, and never drop `optional: true` (a
non-optional peer is auto-installed under pnpm's `auto-install-peers` and the
second-copy breakage returns). Likewise never add a hard dependency on any of
them: a pinned second copy shadows the host's bundled closure just the same.

## Integration tests

`e2e/podman-install/` installs the **published** tarballs of this plugin, dsh-dcp, dsh-cron, dsh-llm-proxy, and dsh-profile-switch inside a container with a real dsh CLI, using a real npm client with dependency lifecycle scripts on — the exact intersection that let the packaged-`postinstall` breakage (#2) ship unnoticed. It asserts the install exits clean, the closure linker stands down in the consumer tree, the real host composes and boots each profile, and dcp's schema default + explicit-empty semantics survive the real config layer.

- Local (macOS, podman machine up): `e2e/podman-install/run.sh`
- The same assertions run bare on Linux (no podman needed) via the weekly scheduled `e2e install` workflow; `bash e2e/podman-install/entry.sh` works on any node 22+ machine with the global dsh CLI.

## License

Apache-2.0; original MIT contributions are retained in LICENSE-MIT and NOTICE.


## Roster controls and selective rc.2 integration

`disabledAgents` is an eighth entry-config key: an array of agent names, default `[]`, hot-reloaded without changing agent files. Disabled agents are omitted from both tool rosters; dispatch and follow-ups by name are rejected. Disabled roles also reject follow-ups by `agent_id`.

Run `/registry-config` on a host with command and question services. Check every agent that should be disabled, including currently disabled names; uncheck to re-enable. Saving refreshes both tool descriptions. Cancellation writes nothing; names missing from the displayed roster retain their existing configuration. Without an interactive question surface, edit `disabledAgents` in the plugin entry config. Example: `disabledAgents: [reviewer]`.

This fork selectively integrates upstream v0.20.0 rc.2 activation, direct-child lookup and resume/join/drain fixes, preserving per-step delegation-tool admission. It excludes the new opt-in templates, Native/Codemode host presets and PTC toolchain. Integration checks and real-host checks are reported separately.
