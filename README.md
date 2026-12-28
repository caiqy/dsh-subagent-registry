# dsh-subagent-registry

[English](./README.en.md)

开发分支：见 [DSH 0.3 / 0.4 验证与子代理优化建议](docs/SUBAGENT-COMPATIBILITY.md)。已安装不代表正在启用；排查工具缺失先核对当前 profile 的 bundle 状态，再看角色开关与本轮工具准入。

个人发行包为 `@caiqy/dsh-subagent-registry@dsh`，基于上游 v0.17.0（`36b4acf`），选择性移植 v0.20.0 的兼容修复与名册管理。保留上游作者署名；本次移植的 Apache-2.0 代码及原 MIT 贡献声明见 LICENSE、LICENSE-MIT 和 NOTICE。上游历史见 CHANGELOG.md。个人发行从 `caiqy/dsh-subagent-registry` 的 `main` 分支运行 [publish-caiqy.yml](.github/workflows/publish-caiqy.yml)，个人 tag 前缀为 `caiqy-subagent-registry-v`。不与上游包同时启用：两者共享 Cordis id、工具和技能。

发布使用 GitHub-hosted Node 24 / npm 11、npm Trusted Publishing（OIDC）、Environment `npm-publish`。先推送源码，再从父工作区运行 `pnpm release subagent-registry 0.17.0-dsh.1 --check`，去掉 `--check` 才发布同一已验证 tarball 到 npm `dsh` tag（含 provenance）；发布后校验 npm SRI 与实际下载字节。首次 npm 包与 Trusted Publisher 配置需由维护者完成。安装可使用 `dsh plugin --profile <profile> add @caiqy/dsh-subagent-registry@dsh`。

把 `~/.dsh/agents/*.md` 定义的自定义 agent（frontmatter 元数据 + markdown
正文作为 persona/system prompt）注册成 [dsh](https://github.com/deepseek-ai/deepseek-harness)
可按名调用的 subagent：主对话通过 `use_agent` 点名调用，`ask_agent` 对后台
代理追问并等回复。跑在 dsh 自带的 `spawn` provider 上，纯插件、不改 dsh 本体。

## 特点

- **一个 markdown 文件就是一个 agent** — frontmatter 写模型/思考强度，正文就是
  system prompt，改完即生效。
- **断点续跑** — 长任务中断（报错/取消/限额/崩溃）后再次调用，自动从已保存的
  中间进度继续，不从头重来。
- **按角色优先委派** — 使用精简英文委派指导，要求选择名册中匹配的自定义角色并提供完整任务上下文；独立任务后台并行，仅在必须继承当前对话时使用 `subagent_fork`。指导只在当前作用域可见本插件工具时生效，卸载后恢复官方指导。
- **后台派发 + 双向追问** — `background: true` 把代理放到后台跑，主对话继续干活；
  `ask_agent` 发追问并等它的回复。
- **五个研发角色** — 主代理按需委派分析、设计、实现、审查和测试，简单任务直接完成。
- **站在官方 subagent 机制之上** — 不自建执行器：每个自定义 agent 都通过 dsh
  官方的 `spawn` provider 启动，子代理就是货真价实的 dsh subagent（完整会话、
  持久化、continuable）。官方 subagent 栈的新能力（如双向通信）本插件自动
  继承；官方原生 `subagent` 工具继续可用，两者并存、互不干扰。
- **纯插件** — 沿用 DSH 的公开 subagent 机制。开发版已在 `0.3.0-rc.5` 和 `0.4.0-rc.1` 做隔离回归；Alpha 仅作前瞻测试，不承诺支持。

按宿主公开 API 自动选择派发方式（功能探测，无版本号分支）：0.2.1 线使用 `startActivation`，前台/后台分别以 `caller` / `parent` 投递；0.2.0 线使用 `start` / `startContinuable`。已选择的接口失败后直接报错，不尝试另一接口重复派发。0.2.1 线的启动请求不再携带 persona 与 leaf 工具限制——本插件在 `subagent/start` 边缘把预留的 persona 段与 leaf 工具限制安装到子代理自身作用域（宿主自身合成同一窗口的同一 section/restrict），语义与 0.2.0 线的请求字段一致。前台续跑使用公开 `agents.resume`，支持当前 persona/model/工具配置及调用取消，但不占用 manager 并发槽，也不能由 `interrupt_agent` 打断；续跑子代理不能使用 stock `send_message` 联系父级。后台追问继续由 manager 管理。已选中的旧会话若读取或恢复失败，会报错；显式 `fresh: true` 才重新派发。

## 五个预置研发角色

主代理担任技术负责人，明确目标、划分可写范围、决定方案并整合结果。按任务缺少的专业判断选人，不要求每次走完五个步骤。

| 什么时候派 | 角色 | 要拿回什么 |
| --- | --- | --- |
| 需要理解系统或定位故障 | [技术分析师 `analyst`](templates/agents/zh/analyst.md) | 调用链、关键证据和区分假设的最小检查 |
| 接口或模块边界有多种设计 | [软件架构师 `architect`](templates/agents/zh/architect.md) | 可行方案的取舍、推荐理由、兼容与回退条件 |
| 目标和修改范围明确 | [开发工程师 `developer`](templates/agents/zh/developer.md) | 代码改动、回归用例和自测结果 |
| 方案或代码需要第二意见 | [代码审查员 `reviewer`](templates/agents/zh/reviewer.md) | 按影响排序的缺陷、触发条件与后果，或明确未发现可证实的问题 |
| 需要设计用例或验收候选版本 | [测试工程师 `tester`](templates/agents/zh/tester.md) | 场景、预期、实际结果、复现步骤和未测原因 |

五个角色均为 `deep: 0`，默认前台，不指定模型或思考强度；工作区按角色设置的覆盖仍然生效。只有开发工程师负责改源码。只读等职责是提示词约定，不是沙箱；需要强制限制时，在「协作策略」中配置角色工具权限并核对宿主能力。

## 用法

> 后台追问偶尔显示上一轮回复。请技术分析师沿消息回执查原因，只读，不修复。

主代理可调用 `use_agent(agent: "analyst", prompt: "追问偶尔读到上一轮回复。只读追踪回执与回合匹配，给出触发顺序及证据。", fresh: true)`。新任务用 `fresh: true` 避免接续同角色的旧任务。后台任务追问用 `ask_agent(agent_id: "返回的实例 ID", message: "…")`。

如果只是匹配条件写错，直接把修复范围和验收条件交给 `developer`。如果多个回执会合并到同一回合，且需要改变存储契约，先让 `architect` 比较兼容旧记录的方案。主代理选定方案后再实施。候选固定后，`reviewer` 可审查并发下的归属逻辑，`tester` 则独立复现迟到回执。

**升级已有目录：** 挂载时仅在 `agentsDir` 顶层没有 Markdown 文件时初始化。旧角色 `workhorse`、`oldfox`、`rubber-duck` 不删除、不改名，也不自动映射或补齐新角色。需要时从上表选择模板，将所需文件以原名复制到实际角色目录，遇到同名先比较；不要清空目录。新 ID 的模型覆盖、停用和权限需单独核对。

## 子智能体预设管理

在 Web 左侧主导航栏选择 **子智能体**，进入主工作区的完整管理页。页面自动读取实际 `agentsDir`，支持新增、复制、编辑、原文修复和删除；错误文件保留诊断，不会因刷新空目录而补文件。内部名称创建后固定；显示名变更前确认历史按名续跑或追问的影响。

保存、删除或刷新后，后续请求采用新名册；正在运行的调用保留原 persona。外部 Markdown 保存会合并刷新，监听不可用时可手动刷新或重新挂载。派发时仍从磁盘读取。

### 协作策略和运行记录

在「子智能体 → 协作策略」调整深度、指导模式、角色允许/禁止工具及预算。新装和升级默认 `host`：`deep` 只能收紧宿主及祖先的上限，达到上限即为叶子。原有多层任务可能被拒绝。`relative` 恢复逐层相对预算；`root` 仅允许主代理派发。`smart` 默认按需委派，`legacy` 恢复原指导。

- `list_custom_agents` 分页查看可用角色、工作区路由和限制。单智能体、并行、专家会审、开发审核、团队和经济模式是提示指导，不替代权限检查或自动调度。
- `list_custom_agents({ name: "analyst", check_route: true })` 可查单个角色的实际路由和思考强度。默认列名册不访问模型服务。`routeCheck.status` 为 `resolved` 只代表适配器接受元数据，不代表联网生成成功或原生子代理选择器允许该模型。继承或无法检查时返回 `inherited`、`inherited-model` 或 `unchecked`；解析失败不会自动换模型。
- `use_agent` 可附官方 `team_task_id` 与 `team_revision`。先查依赖、写入冲突和版本再认领；后台按真实实例名交接。认领后报错先查任务板，不重复启动。没有团队能力时省略两字段，改为普通委派。
- `ask_agent` 同名多实例必须传 `agent_id`；超时后用 `get_agent_result(agent_id, message_id)` 查原回执，不要重发。`send_message` 只送达，用返回的 `subagentName`。
- `use_agent` 的可选 `deep` 是本次请求的额外上限。例如 `deep: 0` 使本次派发成为叶子，不会改变角色文件。省略时续跑与冷恢复沿用原请求，不能借续跑放宽限制。
- 「运行记录」按授权工作区展示最近 500 条记录。回执逐条可查，括号是有数据的记录数 / 总记录数。首次激活和多次追问可能共享回复，按实例和会话事件位置累计用量，同一条模型消息只算一次。未知值不计零；账本空间不足时优先舍弃旧的用量明细。完整正文仅由原父级按实例查询。
- 新记录绑定工作区 ID 和父会话，不按目录归组。共享目录不会合并统计；移出原工作区的父会话不能从新工作区查询或续跑原绑定。无工作区归属时仅保留会话内记录，不列入面板。旧记录须能核对父会话的唯一归属及原目录摘要，浏览不会改写，后续通过校验的续跑或追问才更新绑定。
- 刷新时按回执核对迟到结果，展示最近一次团队认领或交接记录（不是实时任务板）。只有前台中断后继续才计入续跑。原生 `send_message` 不经过插件的追问前置校验；缺少绑定时不能区分原生与插件子级，请勿以原生投递绕过恢复失败。

策略文件 `agentsDir/.registry-policy.json` 与 `agentsDir/.registry-runs/` 记录共用角色目录，后者每实例最多 100 条激活，不写入正文。历史无绑定、身份或有效配置改变、删除重建及替换文件均可能阻止恢复；确认后显式 `fresh: true` 新建。不要用显示名推断归属。宿主只公开 `run_code` 而不公开程序绑定时，普通子任务不带工具，要求显式工具权限时拒绝派发。

在支持 `getRegistration` 的 PTC 宿主（已测 `0.4.0-rc.1`）上，插件在模型步骤组装和派发时核对同一工具定义。默认候选包括文件读写、搜索、补丁、命令、作业、技能、网页和注册表工具；其他工具可在角色 `allowTools` 中显式列出（设置后只允许名单内工具）。父级限制、角色禁止项和叶节点限制仍然生效。工具名单只约束工具调用，不隔离程序运行时或 Shell 的文件系统访问。

保存检测外部修改并保留未知字段、注释及未编辑正文；不能安全局部更新的文件转原文编辑。取消自身放弃/刷新确认或保存失败时保留草稿。切到宿主其他页再回来仍可继续本客户端草稿，重启或卸载不保证恢复。目录可能被多个 profile 共享，删除需确认此影响。

本次客户端包需要重新构建和安装；已有进程若未重载插件需重启以加载新的客户端入口。加载入口后，预设 CRUD 本身不需要重启。

## 定义自己的 agent

往 `~/.dsh/agents/` 丢一个文件：

```markdown
---
name: my-agent
description: "一行简介，显示在 use_agent 名册里"
model: opencode-go/deepseek-flash
thinking: high
---

You are my-agent. 这段 markdown 正文会原样作为 system prompt。
```

Frontmatter 字段：`name`（必填）、`description`、`display_name`、`model`
（`provider/model`，缺省继承）、`thinking`（`off/low/medium/high/max`，缺省继承）、
`deep`（`0` = 叶子不许再开子代理，缺省 `1`）、`background`（`true` = 默认后台跑）、`maxRounds`（正整数，启用角色预算时作为默认轮次）。
未知字段静默忽略。

### 并发与轮数上限（0.1.7 起）

**并发数与嵌套深度由官方 dsh-subagent 托管**，本插件不自管并发计数与排队
（官方 ActivationManager 统一调度）：`maxActiveSubagents`（同时活跃子代理上限，
默认 `8`）与 `maxDepth`（委托嵌套深度上限，默认 `1`）。两者都是 volatile 字段，
免重启热调——在 profile patch 里写 `subagent: { maxActiveSubagents: N, maxDepth: M }`，
或运行时 `settings.update('subagent', …)`。详见[深度语义](docs/AGENT-FORMAT.md#deep-semantics)。

角色预算默认关闭。开启时，每次激活独立计算模型请求次数及墙钟时限；策略的 `maxRounds` 优先于角色同名字段。触限取消并阻止自动续跑。无法强制执行的显式限制会在派发前报错。

→ **完整参考**：[docs/AGENT-FORMAT.md](./docs/AGENT-FORMAT.md)（英文）——每个字段
的校验与失败行为、`deep`/`thinking` 语义、续跑机制、后台派发、配置项、已知边界。

## 插件配置（entry config 八键）

配置挂在加载本插件的 patch 挂载块上（cordis.patch.yml 的 `config:` 段）：

| 键              | 默认            | 说明                                                                                             |
| --------------- | --------------- | ------------------------------------------------------------------------------------------------ |
| `agentsDir`     | `~/.dsh/agents` | agent 文件目录；默认字面量按 `$DSH_HOME` 解析，自定义值展开 `~` 后原样使用。                       |
| `provider`      | `spawn`         | 子代理 provider（复用 dsh-base 的 spawn）。                                                       |
| `toolName`      | `use_agent`     | 派发工具名。                                                                                      |
| `askToolName`   | `ask_agent`     | 追问工具名。                                                                                      |
| `leafDenyTools` | `[]`            | `deep: 0` 叶子子的禁用工具表；空 = 静态默认再与宿主已注册工具取交集。                              |
| `resume`        | `auto`          | 续跑档位：`auto` / `opt-in` / `off`。                                                             |
| `language`      | `zh`            | 管理界面、命令和配置指南的语言：`zh`（默认）/ `en` / `ru`，重启后生效。五个预置角色统一使用中文，切换语言不会重写已有角色。 |

## 内置技能

插件随包注册一个名为 `dsh-subagent-registry-config` 的技能（bundled skill）。对话涉及自定义
子代理、agent `.md` 编写、子代理续跑或本插件配置时，dsh 会自动加载这份使用与配置指南，
主模型可以据此用 `ask_user_question` 代写 agent 文件、调整插件配置，无需翻 README。
技能与插件同版本发布，随 npm 包携带（`skills/dsh-subagent-registry-config/SKILL.md`，
另有英文版 `SKILL.en.md` 与俄文版 `SKILL.ru.md`，由 `language` 键选择，见上表）。

## 安装

**要求 dsh >= 0.2.0-rc.2**（RC/稳定线；不承诺支持 Alpha）。不同宿主的[验证范围](docs/SUBAGENT-COMPATIBILITY.md)不同。宿主须挂载会话持久化及 `sessionQuery` 服务；续跑与追问使用各版本自身的会话格式，不提供跨版本迁移。

方式 A — 把本地 checkout 挂进 dsh profile：

```sh
dsh plugin --profile tui add ~/github/dsh-subagent-registry
```

方式 B — npm 依赖：`npm i @caiqy/dsh-subagent-registry`，然后在 profile
配置里以稳定 id `dsh-subagent-registry` 加载，或通过 bundle patch 挂载
（挂法见本仓 `cordis.patch.yml`）。

## 卸载

```sh
dsh plugin --profile <name> remove @caiqy/dsh-subagent-registry
```

宿主会把插件从 profile 里摘除；重启 dsh 后 `use_agent` / `ask_agent` 工具
消失。**`~/.dsh/agents/` 里的 agent 文件会保留**——它们归你所有，不会被
重新植入或覆盖。没有本插件时 dsh-tui-pi 会优雅降级（只是失去自定义 agent
派发能力）。

## 开发

```sh
npm run check    # tsc --noEmit
npm run build    # tsc -> lib/
npm test         # 单元回归及临时目录中的真实 npm 安装检查（无 LLM）
npm run test:host # 当前 SDK 的真实服务/持久化/manager/spawn；脚本化模型，无网络
npm run test:hosts # 同一编译插件分别加载两套实际发布 SDK，并核实版本
```

发布包没有安装生命周期脚本，不需要批准本插件的构建脚本。开发仓库安装依赖后，如需使用宿主闭包进行类型检查，显式运行 `npm run link-closure`（可设置 `DSH_CLOSURE_DIR`）。该命令不会在用户安装时自动执行。

从插件目录初始化隔离 SDK（已有环境无需重复安装）：

```sh
npm install --prefix ../../.tmp/dsh-type-closure-rc2 --ignore-scripts @deepseek-ai/dsh@0.2.0-rc.2 @deepseek-ai/dsh-session-query@0.2.0-rc.2
npm install --prefix ../../.tmp/dsh-type-closure --ignore-scripts @deepseek-ai/dsh@0.2.1-rc.2 @deepseek-ai/dsh-session-query@0.2.1-rc.2 @deepseek-ai/dsh-working-directory@0.2.1-rc.2
```

可用 `DSH_TEST_RC2_CLOSURE_DIR` / `DSH_TEST_021_CLOSURE_DIR` 指向其他隔离环境的 `node_modules`；测试只将模型脚本化，服务与持久化使用对应版本的真实实现。

对于 `0.3.0-rc.5`、`0.4.0-rc.1`，先构建，再将 `DSH_TEST_CLOSURE_DIR` 指向对应 SDK 的 `node_modules`、`DSH_TEST_HOST_VERSION` 设为精确版本。每个脚本单独启动，使用临时数据和脚本模型：

```sh
node --import ./test/host-sdk-imports.mjs test/host-workspace.test.mjs
node --import ./test/host-sdk-imports.mjs test/host-registry.test.mjs
node --import ./test/host-sdk-imports.mjs test/guard-host.test.mjs
node --import ./test/host-sdk-imports.mjs test/team.test.mjs
node --import ./test/host-sdk-imports.mjs test/host-client.test.mjs
```

工作区回归使用真实宿主服务和插件派发、进程内 RPC 请求；0.4 另测主目录重叠、多目录和会话转移。客户端回归验证真实 ModuleLoader 加载，不代表已在 Desktop 实机启用或验收页面。
Windows 上的 `0.4.0-rc.1` 闭包可另跑 `node --import ./test/host-sdk-imports.mjs test/host-ptc.test.mjs`。只在可信本机执行：临时宿主使用禁用 Node API 的程序运行器、真实文件工具和本机 PowerShell，执行固定的本地 Node 测试，不调用在线模型，不改在用配置。

展示钩子的独立回归支持 0.2.1-rc.2 和 0.2.2-rc.1；后者还验证真实 ToolRuntime 的每步条件准入、原生及 PTC 展示。使用 Node 24，设置 `DSH_TEST_CLOSURE_DIR` 为对应隔离 SDK 的 `node_modules`，`DSH_TEST_HOST_VERSION` 为准确版本，然后执行 `npm run test:guidance`。测试读取源码，不安装或重启 profile。0.2.2-rc.1 已使用从实际 Desktop 归档提取的完整闭包验证；这不等同于完整会话生命周期或在线模型验证。

### `@deepseek-ai/*` 依赖契约（为什么是 optional peer）

本仓对 `@deepseek-ai/*`（`cordis`、`dsh-subagent`、`dsh-llm`、`schemastery` 等）
在发布包中声明 **optional peerDependencies**（`>=0.2.0-rc.2 || >=0.2.1-rc.1`）。这是有意的两层分工：

- **发布语义（给消费者）**：声明表达「使用宿主自带的同名包、版本下限
  `>=0.2.0-rc.2 || >=0.2.1-rc.1`」。optional peer 不会被 pnpm / npm 自动安装，因此不会在
  profile 的 `node_modules` 里生成第二份拷贝去遮蔽（shadow）宿主 bundled 的
  闭包。会出事的是硬 dependency 精确钉旧 rc 版——那会把宿主 0.2.x 弄到无法
  boot（已知社区事故模式）。
- **开发 typecheck（给本仓）**：devDependencies 钉住新版 SDK，`scripts/link-dsh-closure.mjs`
  （显式 `npm run link-closure`）把 `node_modules/@deepseek-ai/*` 软链到 `DSH_CLOSURE_DIR` 指定或全局 dsh 安装的闭包，
  保证类型图里只有一份 `@deepseek-ai/cordis`——出现第二份会打断 cordis 的
  `declare module` 类型增强（`Property 'settings' does not exist on type
  'Context'`）。

维护守则：这些包永远保持 optional peer 形态——不要移回 dependencies /
devDependencies，也不要去掉 `optional: true`（非 optional peer 在
`auto-install-peers` 开启的 pnpm 下会被自动安装，第二副本问题即复发）；同样不要新增任何硬 dependencies——钉死的第二份拷贝会以同样方式遮蔽宿主闭包。

## Integration tests

`e2e/podman-install/` installs the **published** tarballs of this plugin, dsh-dcp, dsh-cron, dsh-llm-proxy, and dsh-profile-switch inside a container with a real dsh CLI, using a real npm client with dependency lifecycle scripts on — the exact intersection that let the packaged-`postinstall` breakage (#2) ship unnoticed. It asserts the install exits clean, the closure linker stands down in the consumer tree, the real host composes and boots each profile, and dcp's schema default + explicit-empty semantics survive the real config layer.

- Local (macOS, podman machine up): `e2e/podman-install/run.sh`
- The same assertions run bare on Linux (no podman needed) via the weekly scheduled `e2e install` workflow; `bash e2e/podman-install/entry.sh` works on any node 22+ machine with the global dsh CLI.

## License

Apache-2.0; original MIT contributions are retained in LICENSE-MIT and NOTICE.


## 代理启停与 rc.2 选择性适配

新增第八个 entry config 键 `disabledAgents`：要停用的 agent 名字数组，默认 `[]`，支持热更新，不修改 agent 文件。停用后从派发和追问工具名册中隐藏，并拒绝按名字派发或追问；按 `agent_id` 追问也会拒绝。示例：`disabledAgents: [reviewer]`。

在提供命令及问答服务的宿主中运行 `/registry-config`，勾选所有要停用的代理（已有停用项需继续勾选），取消勾选恢复启用。保存后刷新两个工具的名册。取消不写配置；未出现在名册中的缺失或损坏文件保留原停用状态。无问答面板时，按提示在插件 entry config 手工修改 `disabledAgents`。

本分支选择性移植上游 v0.20.0 的 rc.2 启动、直接子代理查找，以及续跑、等待和清理修复；保留现有每步工具准入增强。排除新增可选模板、Native/Codemode 宿主预设及 PTC 工具链。单元检查与真实宿主检查分别记录。
