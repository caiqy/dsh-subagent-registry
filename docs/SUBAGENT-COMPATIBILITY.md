# 子代理注册表：版本核对、修复与演进建议

核对日期：2026-12-24。对象是 `@caiqy/dsh-subagent-registry` 当时的开发版本，不代表已发布或已在用户 profile 上启用。当前个人发行分支为 `main`。

> 下文为演进前的历史基线。2026-12-25 协作候选已改为宿主深度上限、智能委派、精确实例和回执查询。升级行为、受限宿主降级与预算开关见 [当前使用说明](../README.md#协作策略和运行记录)。原基线的测试不替代候选验收。

## 功能和边界

| 能力 | 当前行为 | 不能假定的事 |
| --- | --- | --- |
| 角色定义与路由 | Markdown 正文提供 persona，元数据控制模型、思考强度、显示名、前后台默认值及深度；支持工作区模型配置覆盖。首次空目录播种，损坏项提供诊断。 | 编辑文件不等于所有已运行实例换角色；工具名册是注册时的快照。 |
| 名册与 Web 管理 | 新增、复制、编辑、修复、删除、启停、冲突检测和草稿保留。面板操作、刷新或配置向导更新名册。 | `disabledAgents` 隐藏角色并拒绝按名调用，不负责启用插件，也不撤销已派发的实例。 |
| 前台 | `use_agent` 等结果。按配置选择自动续跑、显式续跑或全新开始。新宿主通过 `[fg]` 等标签区分前台，不能只用 `continuable` 判断是否后台。 | 续跑沿用原会话，不恢复尚未持久化的半步结果；当前走 `agents.resume`，不受管理器并发槽与 `interrupt_agent` 管理。失败不自动另派。 |
| 后台 | `background: true` 新建一条会话；`ask_agent` 投递后按消息 ID 关联实际消费回合；`send_message` 只确认送达。 | `inactive` 不等于成功；按名选择最新匹配实例，精确追问使用 `agent_id`。后台不能用 `resume: true`。 |
| 协作和限制 | 使用宿主 `spawn`、并发管理及原生工具。`deep: 0` 设置叶子禁用列表；非叶子传相对深度参数。 | 显式请求深度不等于宿主默认上限。自定义 `leafDenyTools` 替换默认列表，不能把角色提示词当作权限控制。`maxRounds` 被解析不代表 Web 已强制执行。 |

## 版本与证据

- [官方发布](https://github.com/deepseek-ai/deepseek-harness/releases)：截至核对日，[0.3.0-rc.5](https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.3.0-rc.5) 和 [0.4.0-alpha.1](https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.4.0-alpha.1) 均为 12 月 23 日预发布。[@deepseek-ai/dsh 的 npm 标签](https://registry.npmjs.org/-/package/@deepseek-ai/dsh/dist-tags) 当时分别为 `latest=0.3.0-rc.4`、`next=0.3.0-rc.5`、`alpha=0.4.0-alpha.1`。不要从目录名或单个 SDK 子包的 latest 推断宿主。
- [宿主子代理契约](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.3.0-rc.5/docs/subsystems/subagent.md)：`caller` / `parent` 决定结果送给谁，不等价于是否可续。新版 `ToolStep` 固定当步的工具定义，见[实现](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.3.0-rc.5/packages/core/tools/src/step.ts)。Alpha 已移除子代理结构化输出协议；不要把任务结果依赖于该字段。
- [插件上游 v0.28.2](https://github.com/fan56/dsh-subagent-registry/releases/tag/v0.28.2) 与个人分支不是同一条版本线。上游[顶层调用限制](https://github.com/fan56/dsh-subagent-registry/blob/v0.28.2/src/caller-guard.ts)与本地保留嵌套的设计冲突，不整包覆盖。

## 本次变更与回归

1. 以当前步骤和当前作用域都可用的定义生成指导；旧宿主保留原生声明和 `schemas(scope, toolSet)` 路径。仅替换宿主委派起始句，保留并发数、通知、并行写入与验收要求。根注册表只暴露程序入口时不臆测其内部工具。
2. `ask_agent` 用 `subagentId` 精确追问，原生 `send_message` 用宿主返回的 `subagentName`，不再将显示名当成实例地址。等待超时保留回执、不建议重发。等待期间只要同一驻留会话的序号没变，就无需重复取全量快照；有新事件时仍重建完整收件箱，避免误配其他回合。
3. 模型目录优先取 `remote.models.catalog()`，旧宿主用 `remote.session.modelCatalog()`。已选接口报错时原样显示，不尝试第二次调用。

| 验证对象 | 已验证范围 |
| --- | --- |
| `0.2.0-rc.2`、`0.2.1-rc.2` | `npm run test:hosts`：前后台、断点续跑、取消、后代等待与清理；后者还验证客户端模块加载。 |
| `0.2.2-rc.1` | `test:guidance`：真实条件准入、原生及 PTC 展示，不包括 PTC 程序执行。 |
| `0.3.0-rc.5` | Desktop 提取闭包和 npm 闭包分别通过新测试：注册与卸载、工具快照、同名遮蔽、叶子隔离、中断后原 ID 续跑、后台寻址和追问；另验客户端工厂加载。 |
| `0.4.0-alpha.1` | npm 隔离环境通过同一注册表、客户端加载探针，仅用于提前发现变更，不扩大支持承诺。 |

新版复测：先在包目录执行 `npm run check`、`npm run build`、`npm test`，指定同版本的完整 SDK，不混用宿主模块。

```powershell
$env:DSH_TEST_CLOSURE_DIR = (Resolve-Path '../../.tmp/registry-sdk-030rc5/node_modules').Path
$env:DSH_TEST_HOST_VERSION = '0.3.0-rc.5'
node --import ./test/host-sdk-imports.mjs ./test/host-registry.test.mjs
node --import ./test/host-sdk-imports.mjs ./test/host-client.test.mjs
```

测试使用真实宿主服务、持久化与脚本化模型，客户端加载器不等于浏览器渲染。该次命令行 Node 为 `24.21.0`，低于两个新版官方 engines `^24.22.3 || >=26.13.1`，发版前须在符合要求的 Node 上复验。未做在用 profile 重启、真实模型、跨进程角色恢复或在线 UI 验收。

## 建议按风险分阶段推进（未实现）

| 优先级 | 方案 | 验收条件 |
| --- | --- | --- |
| P0 | **跨重启身份与权限**。当前 `pendingChildCompositions` 是内存映射。按宿主允许的持久化扩展点绑定父子 ID、角色稳定身份、配置版本及必要限制；无法证明归属或恢复限制时停止追问，不能静默换角色。 | 父释放、重启、改名、删除角色后逐项验证；不会把 A 的消息发给 B，叶子工具不扩大，失败不新建会话。 |
| P0 | **明确嵌套策略**。保留既有行为作为兼容模式，另评估“遵循宿主上限”和“只有主代理可派发”。不要把每次重新计算的 `childDepth + deep` 当成整棵树的固定预算。 | 深度 0、1、3，前台、后台、续跑、改名工具逐项覆盖；受限路径启动次数为 0。切换默认策略需用户确认。 |
| P1 | **追问与查询分离**。同名多实例时提示选 ID；增加只读回执查询，不靠再次发送更新状态。区分已收、执行中、部分结果、完成、不可观测。 | 超时后迟到回复、消息替换、取消、两个同角色并发场景都仅投递一次，且不串线。 |
| P1 | **沿用官方 [Agent Teams](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.3.0-rc.5/packages/team/tool-agent-team/src/index.ts)**。仅在宿主提供时用实例名认领任务，写入范围冲突就串行；任务变为可执行不会自动唤醒代理。 | 并行只读、同文件单写者、按版本认领、失败可转交；无 Teams 时原有工具照常运行，不自建并发队列。 |
| P2 | **名册与预算**。参考上游[角色开关](https://github.com/fan56/dsh-subagent-registry/blob/v0.28.2/src/agent-switches.ts)与[每次激活的轮数控制](https://github.com/fan56/dsh-subagent-registry/blob/v0.28.2/src/round-cap.ts)，外部文件变动合并刷新，控制长名册描述，Web 轮数预算默认关闭。 | 只改正文不重注册；卸载释放监听；只限制本插件拥有的实例，预算中止不触发无限自动续跑。 |

相关实践：[Claude Code 子代理](https://code.claude.com/docs/en/sub-agents)、[OpenAI Agents SDK 条件工具](https://openai.github.io/openai-agents-python/tools/#conditional-tool-enabling)。可借鉴稳定身份、按需暴露和权限收紧，不假设 DSH 具备相同的会话或沙箱接口。
