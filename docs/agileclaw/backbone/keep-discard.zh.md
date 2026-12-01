# dsh 骨干的保留与丢弃表

[English](keep-discard.md) | 中文

状态：v0.4（2026-12-01）。本文只回答一个问题：从本仓库这份 dsh 副本里，哪些可分离单元进 AgileClaw、哪些直接丢弃、哪些需要负责人拍板。删除动作按第 5 节的顺序单独立项执行；步骤 ①②③ 已在 M14 执行，步骤 ④ 已在 M15 执行，步骤 ⑤ 与 ⑥ 已在 M16 执行，执行状态见文末。

依据：[产品需求文档](../prd/PRD.zh.md)（下称 PRD）第 4 节分级、第 7 节 MVP 路线、8.1 决策 D1 至 D7、附录 A 与附录 B；`docs/agileclaw/survey/` 下四份调研报告，其中 `community-plugin-scan-2026-11-30.txt` 第 5 节给出兼容层必须保留的服务与包清单。基准版本是 tag `dsh-v0.2.3-alpha.3`。

## 摘要

清点范围是所有可分离单元：`packages/**` 421 个包、`vendor/**` 17 个包、`apps/**` 6 个应用，共 444 个。合计生产代码 762,193 行、4,423 个源文件（不含测试、fixture、`lib/`、`dist/`）。

| 判定 | 单元数 | 生产代码行数 | 含义 |
|---|---|---|---|
| 保留 | 295 | 484,823 | 进 AgileClaw 骨干 |
| 丢弃 | 134 | 267,781 | 从新仓库删除，需要时从 git 历史取回 |
| 未定 | 15 | 9,589 | 需要负责人拍板，本文各给一个建议默认 |

三条结论值得先说：

- 保留面里，多数不是因为某个 Must 功能，而是 AG-37 兼容契约与内核常驻件：PRD 附录 B 与扫描报告第 5 节点名的 10 个 Cordis 服务、7 个 Web 侧包、`dsh.*` 清单键与 `engines.dsh`、`dsh` 命令与 `DSH_HOME` 别名，决定了核心与 Web 控制台几乎整体保留。
- 丢弃面集中在三处：`packages/experimental` 79 个里丢掉 72 个（只留浏览器 provider、Webhook、会话检索、侧会话与 Discover 索引）、`packages/connector` 9 个全丢、桌面壳 3 个应用全丢。
- 与 PRD 有一处口径冲突，本文按 PRD 处理并写明：任务口径要求"只服务 Later 的功能一律丢弃"，而 PRD 第 4 节把 Later 定义为"明确保留但暂不排期"。凡是已经挂在默认 web profile 上、且被保留包源码引用的 Later 能力（目标、计划、待办、团队、工作流、PTC），本文判为保留，整体裁剪方式见附录 A。

## 判定尺子

| 规则 | 判据 | 证据形式 |
|---|---|---|
| R1 | Must 功能依赖它（AG-01 至 AG-37 中的 Must 项） | PRD 第 4 节 ID，加包名引用者 |
| R2 | Should 功能依赖它 | PRD 第 4 节 ID |
| R3 | AG-37 兼容契约要求它：服务名、`dsh.*` 清单键、`engines.dsh`、`dsh` 命令、`DSH_HOME`、`@deepseek-ai/*` 模块解析条目，以及被采用社区插件注入的缝 | PRD 4 节兼容层表、AG-37；扫描报告第 5 节 |
| R4 | 内核常驻件：被保留包直接 import，或保留面要启动、落盘、跑测试就必须有 | 引用者清单（总表第 4 列） |
| R5 | 只服务 Later 或 Won't 功能，且可分离（独立 bundle 或独立包，默认 profile 不挂载） | PRD 第 4 节分级、附录 A；bundle 表 |
| R6 | 证据不足或需要负责人权衡 | 单列为未定 |

引用分两种，处理方式不同：**源代码 import** 会让丢弃候选翻转成保留（或写清改造点），**清单与补丁登记**（`cordis.patch.yml`、`official-bundles` 目录、`apps/web` 的 e2e 清单、CLI 的 profile 名）只是删除时要同时改的行。总表"引用者"一列是文本匹配的上界，含测试文件、manifest 与注释。

## 总表

判定按包分列；"引用者"是仓库内除自身以外、文本中出现该包名的单元数。分组只影响阅读顺序，不改变判定。

### 应用与组合（12 个：保留 5、丢弃 4、未定 3）

| 单元 | 目录 | 生产行数 | 引用者 | 判定 | 依据 |
|---|---|---|---|---|---|
| `dsh` | `apps/cli` | 1098 | 12 | 保留 | 启动器，`dsh` 别名命令的宿主（AG-37(d), AG-01） |
| `dsh-desktop` | `apps/desktop` | 24475 | 2 | 丢弃 | 桌面壳已定不做（D6, AG-12） |
| `dsh-desktop-host` | `apps/desktop-host` | 959 | 2 | 丢弃 | 桌面宿主进程（D6, AG-12） |
| `dsh-desktop-publisher` | `apps/desktop-publisher` | 2278 | 2 | 丢弃 | 桌面安装包发布（D6, AG-12） |
| `dsh-plugin-market-generator` | `apps/plugin-market-generator` | 1453 | 0 | 未定 | 插件索引生成器，只在发行自有索引时需要（AG-37） |
| `dsh-web-frontend` | `apps/web` | 914 | 2 | 保留 | Web 控制台前端外壳（AG-11, AG-03） |
| `dsh-acp-app` | `packages/bundle/acp-app` | 48 | 4 | 丢弃 | ACP 组合随 ACP 一起裁掉（AG-34） |
| `dsh-base` | `packages/bundle/base` | 9 | 10 | 保留 | 默认骨干组合（AG-11, AG-37） |
| `dsh-headless` | `packages/bundle/headless` | 978 | 6 | 保留 | headless 冒烟 profile（MVP-0） |
| `dsh-sdk-app` | `packages/bundle/sdk-app` | 62 | 5 | 未定 | SDK 组合随 SDK 决策（AG-34） |
| `dsh-sdk-minimal` | `packages/bundle/sdk-minimal` | 9 | 4 | 未定 | SDK 精简组合（AG-34） |
| `dsh-web-app` | `packages/bundle/web-app` | 428 | 11 | 保留 | Web 控制台组合（AG-11） |

### 内核与运行时（113 个：保留 100、丢弃 10、未定 3）

| 单元 | 目录 | 生产行数 | 引用者 | 判定 | 依据 |
|---|---|---|---|---|---|
| `dsh-app-boot` | `packages/boot/app-boot` | 5681 | 50 | 保留 | 清单键、引擎门与运行时解析表（AG-37(a,b,c,f)） |
| `dsh-cmdline` | `packages/boot/cmdline` | 239 | 13 | 保留 | 命令行解析（AG-37(d)） |
| `dsh-config-editor` | `packages/boot/config-editor` | 291 | 12 | 保留 | 配置读写（AG-02） |
| `dsh-hmr` | `packages/boot/hmr` | 1747 | 14 | 保留 | 插件热替换，社区插件适配期需要（AG-37） |
| `dsh-plugin-manager` | `packages/boot/plugin-manager` | 4338 | 17 | 保留 | 插件安装与版本豁免（AG-37） |
| `dsh-plugin-market` | `packages/boot/plugin-market` | 2088 | 6 | 保留 | 插件索引读取（AG-37） |
| `dsh-command-compact` | `packages/compaction/command-compact` | 109 | 7 | 保留 | 压缩命令（AG-13） |
| `dsh-compaction` | `packages/compaction/compaction` | 514 | 16 | 保留 | 压缩服务定义（AG-13） |
| `dsh-compaction-basic` | `packages/compaction/compaction-basic` | 1806 | 8 | 保留 | 基础压缩实现（AG-13） |
| `dsh-compaction-image-offload` | `packages/compaction/compaction-image-offload` | 197 | 9 | 保留 | 图片卸载（AG-13） |
| `dsh-compaction-tool-result-pruner` | `packages/compaction/compaction-tool-result-pruner` | 303 | 7 | 保留 | 工具结果裁剪（AG-13） |
| `dsh-agent-instructions` | `packages/context/agent-instructions` | 2114 | 6 | 保留 | 工作区指令注入（AG-16） |
| `dsh-file-reference` | `packages/context/file-reference` | 112 | 8 | 保留 | 文件引用服务定义（AG-16） |
| `dsh-file-reference-local` | `packages/context/file-reference-local` | 523 | 4 | 保留 | 本地文件引用实现（AG-16） |
| `dsh-harness-dev-context` | `packages/context/harness-dev-context` | 173 | 2 | 丢弃 | DeepSeek Harness 检出说明注入（AG-03） |
| `dsh-session-reference` | `packages/context/session-reference` | 1012 | 6 | 保留 | 会话引用（AG-13） |
| `dsh-time-context` | `packages/context/time-context` | 374 | 5 | 保留 | 时间上下文（AG-11） |
| `dsh-tmux-context` | `packages/context/tmux-context` | 272 | 2 | 丢弃 | tmux 上下文，运维旁支（AG-34） |
| `dsh-agent` | `packages/core/agent` | 1846 | 154 | 保留 | `ctx.agents` 服务（AG-37） |
| `dsh-agent-default-model` | `packages/core/agent-default-model` | 113 | 8 | 保留 | `ctx.agentDefaultModel` 服务（AG-37） |
| `dsh-agent-loop` | `packages/core/agent-loop` | 2145 | 74 | 保留 | Agent 循环（AG-16） |
| `dsh-agent-tool-presentation` | `packages/core/agent-tool-presentation` | 54 | 3 | 保留 | 工具展示元数据（AG-16） |
| `dsh-scope` | `packages/core/scope` | 486 | 47 | 保留 | 作用域与生命周期（AG-37） |
| `dsh-session` | `packages/core/session` | 3791 | 238 | 保留 | `ctx.sessions` 与会话事件（AG-37） |
| `dsh-system-prompt` | `packages/core/system-prompt` | 1133 | 118 | 保留 | `ctx.systemPrompt` 服务（AG-37） |
| `dsh-tool-registry-native` | `packages/core/tool-registry-native` | 20 | 73 | 保留 | `ctx.tools` 原生注册（AG-37） |
| `dsh-tool-registry-ptc` | `packages/core/tool-registry-ptc` | 1745 | 31 | 保留 | 被 5 个客户端包与 agent-tool-presentation 源码引用，翻转保留（AG-16） |
| `dsh-tools` | `packages/core/tools` | 4468 | 109 | 保留 | 工具注册与执行（AG-37） |
| `dsh-session-log-export` | `packages/session-query/session-log-export` | 2022 | 5 | 保留 | 会话导出（AG-13） |
| `dsh-session-query` | `packages/session-query/session-query` | 2285 | 17 | 保留 | `ctx.sessionQuery` 服务（AG-37） |
| `dsh-session-query-sqlite` | `packages/session-query/session-query-sqlite` | 1782 | 7 | 保留 | SQLite 全文检索（AG-13） |
| `dsh-tool-session-list` | `packages/session-query/tool-session-list` | 223 | 1 | 保留 | 会话列表工具（AG-13） |
| `dsh-message-quotes` | `packages/session/message-quotes` | 227 | 4 | 保留 | 消息引用（AG-11） |
| `dsh-session-checkpoint-policy` | `packages/session/session-checkpoint-policy` | 83 | 13 | 保留 | 检查点策略（AG-13） |
| `dsh-session-format` | `packages/session/session-format` | 958 | 12 | 保留 | 会话格式与版本（AG-13） |
| `dsh-session-format-catalog` | `packages/session/session-format-catalog` | 163 | 9 | 保留 | 格式目录（AG-13） |
| `dsh-session-format-v0-to-v1` | `packages/session/session-format-v0-to-v1` | 2892 | 5 | 保留 | 历史格式迁移（AG-13） |
| `dsh-session-format-v1-to-v2` | `packages/session/session-format-v1-to-v2` | 1269 | 4 | 保留 | 历史格式迁移（AG-13） |
| `dsh-session-format-v2-to-v3` | `packages/session/session-format-v2-to-v3` | 828 | 4 | 保留 | 历史格式迁移（AG-13） |
| `dsh-session-format-v3-to-v4` | `packages/session/session-format-v3-to-v4` | 1729 | 5 | 保留 | 历史格式迁移（AG-13） |
| `dsh-session-log-deepseek` | `packages/session/session-log-deepseek` | 417 | 6 | 未定 | 向 DeepSeek 官方接口上传会话日志（A12） |
| `dsh-session-persistence` | `packages/session/session-persistence` | 659 | 28 | 保留 | 持久化缝（AG-13） |
| `dsh-session-persistence-jsonl` | `packages/session/session-persistence-jsonl` | 5246 | 51 | 保留 | JSONL 后端，默认后端（AG-13） |
| `dsh-session-persistence-sqlite` | `packages/session/session-persistence-sqlite` | 3814 | 5 | 保留 | SQLite 后端，附录 B 记为原生（AG-13） |
| `dsh-session-projection` | `packages/session/session-projection` | 1031 | 154 | 保留 | 会话投影（AG-13） |
| `dsh-session-projection-cache` | `packages/session/session-projection-cache` | 579 | 12 | 保留 | 投影缓存（AG-13） |
| `dsh-session-stats` | `packages/session/session-stats` | 299 | 5 | 保留 | 会话统计（AG-25） |
| `dsh-session-telemetry` | `packages/session/session-telemetry` | 479 | 2 | 未定 | 会话遥测（A12） |
| `dsh-session-telemetry-otel` | `packages/session/session-telemetry-otel` | 661 | 3 | 未定 | OTel 会话遥测（A12） |
| `dsh-session-title` | `packages/session/session-title` | 1025 | 19 | 保留 | 会话标题（AG-13） |
| `dsh-session-title-first-prompt-llm` | `packages/session/session-title-first-prompt-llm` | 166 | 3 | 保留 | 首条消息生成标题（AG-13） |
| `dsh-session-title-llm` | `packages/session/session-title-llm` | 291 | 4 | 保留 | 模型生成标题（AG-13） |
| `dsh-session-turn-outline` | `packages/session/session-turn-outline` | 229 | 4 | 保留 | 轮次大纲（AG-11） |
| `dsh-tool-session-control` | `packages/session/tool-session-control` | 130 | 2 | 保留 | 会话控制工具（AG-14） |
| `dsh-working-directory` | `packages/session/working-directory` | 319 | 52 | 保留 | 会话工作目录（AG-11） |
| `dsh-shared-texture` | `packages/shared-texture/shared-texture` | 179 | 6 | 保留 | Host 与 Client 的纹理共享（AG-21） |
| `dsh-storage` | `packages/storage/storage` | 364 | 20 | 保留 | 非会话存储缝（AG-13） |
| `dsh-storage-domain` | `packages/storage/storage-domain` | 910 | 18 | 保留 | 领域存储（AG-13） |
| `dsh-storage-json` | `packages/storage/storage-json` | 844 | 12 | 保留 | JSON 存储后端（AG-13） |
| `dsh-storage-sqlite` | `packages/storage/storage-sqlite` | 516 | 1 | 丢弃 | SQLite 存储后端，未挂载（AG-13） |
| `dsh-agent-loop-testkit` | `packages/test-support/agent-loop-testkit` | 211 | 90 | 保留 | 测试基础设施（AG-16） |
| `dsh-client-test-runtime` | `packages/test-support/client-runtime` | 3309 | 86 | 保留 | 测试基础设施（AG-11） |
| `dsh-llm-mock-server` | `packages/test-support/llm-mock-server` | 1027 | 5 | 保留 | 测试基础设施（AG-04） |
| `dsh-llm-replay` | `packages/test-support/llm-replay` | 1212 | 6 | 保留 | 测试基础设施（AG-04） |
| `dsh-loader-smoke` | `packages/test-support/loader-smoke` | 375 | 21 | 保留 | 测试基础设施（AG-37） |
| `dsh-remote-mock` | `packages/test-support/remote-mock` | 935 | 17 | 保留 | 测试基础设施（AG-11） |
| `dsh-session-snapshot` | `packages/test-support/session-snapshot` | 4825 | 4 | 保留 | 测试基础设施（AG-13） |
| `dsh-tool-testkit` | `packages/test-support/tool-testkit` | 141 | 79 | 保留 | 测试基础设施（AG-16） |
| `dsh-typert-generator` | `packages/typert/generator` | 7602 | 1 | 保留 | RPC 类型图生成器，构建需要（AG-11） |
| `dsh-typert-loader` | `packages/typert/loader` | 507 | 2 | 保留 | 类型图加载（AG-11） |
| `dsh-typert-protocol` | `packages/typert/protocol` | 1805 | 88 | 保留 | RPC 协议（AG-11） |
| `dsh-typert-registry` | `packages/typert/registry` | 980 | 26 | 保留 | RPC 注册表（AG-11） |
| `dsh-atomic-write` | `packages/util/atomic-write` | 293 | 14 | 保留 | 原子写入（AG-13） |
| `dsh-brand` | `packages/util/brand` | 39 | 251 | 保留 | 品牌类型（AG-37） |
| `dsh-chunked-list` | `packages/util/chunked-list` | 58 | 2 | 保留 | 分块列表（AG-16） |
| `dsh-util-code-language` | `packages/util/code-language` | 233 | 3 | 保留 | 代码语言识别（AG-16） |
| `dsh-util-crypto` | `packages/util/crypto` | 41 | 19 | 保留 | 哈希工具（AG-13） |
| `dsh-deque` | `packages/util/deque` | 131 | 9 | 保留 | 双端队列（AG-16） |
| `dsh-error` | `packages/util/error` | 22 | 44 | 保留 | 错误类型（AG-02） |
| `dsh-util-file-drag` | `packages/util/file-drag` | 76 | 6 | 保留 | 拖拽工具（AG-22） |
| `dsh-home-paths` | `packages/util/home-paths` | 238 | 18 | 保留 | 主目录布局与 `DSH_HOME`（AG-37(e)） |
| `dsh-http-proxy` | `packages/util/http-proxy` | 737 | 15 | 保留 | HTTP 代理（AG-04） |
| `dsh-launch-environment` | `packages/util/launch-environment` | 137 | 21 | 保留 | 启动环境（AG-01） |
| `dsh-lazy-require` | `packages/util/lazy-require` | 24 | 8 | 保留 | 延迟加载（AG-11） |
| `dsh-native-command` | `packages/util/native-command` | 1052 | 10 | 保留 | 原生命令调用（AG-16） |
| `dsh-official-bundles` | `packages/util/official-bundles` | 308 | 11 | 保留 | Bundle 名单与模板表（AG-37） |
| `dsh-output-retention` | `packages/util/output-retention` | 460 | 13 | 保留 | 输出保留策略（AG-16） |
| `dsh-package-manifest` | `packages/util/package-manifest` | 185 | 27 | 保留 | 包清单读取（AG-37） |
| `dsh-plugin-detail` | `packages/util/plugin-detail` | 485 | 4 | 保留 | 插件详情归一（AG-37） |
| `dsh-plugin-market-index` | `packages/util/plugin-market-index` | 535 | 4 | 保留 | 插件索引校验（AG-37） |
| `dsh-util-ripgrep` | `packages/util/ripgrep` | 109 | 3 | 保留 | ripgrep 调用（AG-16） |
| `dsh-util-text-search` | `packages/util/text-search` | 301 | 11 | 保留 | 文本检索（AG-13） |
| `dsh-util-time` | `packages/util/time` | 1708 | 8 | 保留 | 时间与时制（AG-08） |
| `dsh-timeout` | `packages/util/timeout` | 212 | 48 | 保留 | 超时工具（AG-16） |
| `dsh-util-values` | `packages/util/values` | 975 | 114 | 保留 | 值工具（AG-37） |
| `dsh-util-workspace-path` | `packages/util/workspace-path` | 232 | 20 | 保留 | 工作区路径（AG-11） |
| `cordis` | `vendor/cordis` | 2881 | 435 | 保留 | 插件框架本体（AG-37） |
| `cosmokit` | `vendor/cosmokit` | 591 | 23 | 保留 | Cordis 依赖的工具库（AG-37） |
| `cordis-element` | `vendor/element` | 434 | 2 | 丢弃 | 仅 vendor/im 使用（附录 B） |
| `cordis-fetch-file` | `vendor/fetch-file` | 105 | 2 | 保留 | HTTP 插件的文件抓取（AG-16） |
| `cordis-plugin-group` | `vendor/group` | 3 | 6 | 保留 | patch 分组行（AG-37） |
| `cordis-plugin-hmr` | `vendor/hmr` | 464 | 1 | 丢弃 | 未被任何保留包引用（AG-37） |
| `cordis-plugin-http` | `vendor/http` | 511 | 6 | 保留 | HTTP 客户端插件（AG-11） |
| `cordis-plugin-im-adapter-lark` | `vendor/im/adapter-lark` | 11149 | 2 | 丢弃 | 飞书适配器（附录 B） |
| `cordis-plugin-im-adapter-qq` | `vendor/im/adapter-qq` | 4531 | 2 | 丢弃 | QQ 适配器（附录 B） |
| `cordis-plugin-im-core` | `vendor/im/core` | 6774 | 7 | 丢弃 | Satori 重写内核（附录 B） |
| `satori-element` | `vendor/im/element` | 1279 | 5 | 丢弃 | IM 元素（附录 B） |
| `cordis-plugin-im-markdown` | `vendor/im/markdown` | 500 | 5 | 丢弃 | IM Markdown（附录 B） |
| `cordis-plugin-include` | `vendor/include` | 1199 | 89 | 保留 | 配置包含（AG-37） |
| `cordis-plugin-loader` | `vendor/loader` | 1580 | 135 | 保留 | 插件加载器（AG-37） |
| `cordis-plugin-logger-console` | `vendor/logger-console` | 169 | 3 | 保留 | 控制台日志（AG-02） |
| `schemastery` | `vendor/schemastery` | 979 | 218 | 保留 | 配置模式（AG-37） |
| `cordis-plugin-timer` | `vendor/timer` | 153 | 18 | 保留 | 定时器插件（AG-08） |

### 模型、凭据与设置（25 个：保留 24、丢弃 1、未定 0）

| 单元 | 目录 | 生产行数 | 引用者 | 判定 | 依据 |
|---|---|---|---|---|---|
| `dsh-deepseek-account` | `packages/account/deepseek-account` | 1575 | 17 | 保留 | DeepSeek 账号登录，作为 provider 鉴权（AG-04） |
| `dsh-deepseek-auth` | `packages/account/deepseek-auth` | 372 | 24 | 保留 | 账号令牌换取请求凭据（AG-04） |
| `dsh-authorization` | `packages/credentials/authorization` | 541 | 6 | 保留 | `ctx.credentials` 授权流程（AG-37） |
| `dsh-credentials` | `packages/credentials/credentials` | 485 | 30 | 保留 | 凭据引用与记录（AG-15） |
| `dsh-credentials-local` | `packages/credentials/credentials-local` | 930 | 15 | 保留 | env 与 `.env` 提供者（AG-15） |
| `dsh-anonymous-user-id` | `packages/identity/anonymous-user-id` | 100 | 5 | 保留 | 被 llm-deepseek 与 subagent 引用（AG-04） |
| `dsh-deepseek-llm-api-extensions` | `packages/llm/deepseek-llm-api-extensions` | 308 | 9 | 保留 | DeepSeek API 扩展字段（AG-04） |
| `dsh-llm` | `packages/llm/llm` | 4273 | 192 | 保留 | `ctx.llm` 服务（AG-37） |
| `dsh-llm-deepseek` | `packages/llm/llm-deepseek` | 3861 | 23 | 保留 | DeepSeek provider（AG-04） |
| `dsh-llm-deepseek-account` | `packages/llm/llm-deepseek-account` | 272 | 8 | 保留 | 账号鉴权的 DeepSeek provider（AG-04） |
| `dsh-llm-deepseek-api-key` | `packages/llm/llm-deepseek-api-key` | 198 | 20 | 保留 | API key 鉴权的 DeepSeek provider（AG-04） |
| `dsh-llm-pi-ai` | `packages/llm/llm-pi-ai` | 5230 | 8 | 保留 | pi-ai 目录与 OpenAI 兼容端点（AG-04） |
| `dsh-llm-retry` | `packages/llm/llm-retry` | 334 | 11 | 保留 | 步边界重试（AG-04） |
| `dsh-plugin-package-inventory-deepseek` | `packages/llm/plugin-package-inventory-deepseek` | 233 | 6 | 丢弃 | DeepSeek 官方插件清单（AG-03） |
| `dsh-token-meter` | `packages/llm/token-meter` | 1627 | 20 | 保留 | token 与费用统计（AG-25） |
| `dsh-mcp-account` | `packages/mcp/mcp-account` | 559 | 6 | 保留 | MCP 账号授权（AG-20） |
| `dsh-mcp-client` | `packages/mcp/mcp-client` | 3630 | 12 | 保留 | MCP 客户端，记忆路线唯一依赖（AG-19, AG-20） |
| `dsh-mcp-manager` | `packages/mcp/mcp-manager` | 872 | 12 | 保留 | MCP 服务管理（AG-20） |
| `dsh-mcp-resources` | `packages/mcp/mcp-resources` | 224 | 10 | 保留 | MCP 资源（AG-20） |
| `dsh-settings` | `packages/settings/settings` | 704 | 33 | 保留 | 用户设置缝（AG-04） |
| `dsh-tool-web` | `packages/web/tool-web` | 1139 | 7 | 保留 | 联网工具（AG-16） |
| `dsh-web` | `packages/web/web` | 545 | 9 | 保留 | 联网缝（AG-16） |
| `dsh-web-deepseek-api` | `packages/web/web-deepseek-api` | 943 | 3 | 保留 | DeepSeek 搜索后端（AG-16） |
| `dsh-web-fetch-http` | `packages/web/web-fetch-http` | 601 | 3 | 保留 | HTTP 抓取（AG-16） |
| `dsh-web-search-deepseek` | `packages/web/web-search-deepseek` | 740 | 2 | 保留 | 搜索实现（AG-16） |

### 执行、沙箱与作业（45 个：保留 28、丢弃 17、未定 0）

| 单元 | 目录 | 生产行数 | 引用者 | 判定 | 依据 |
|---|---|---|---|---|---|
| `dsh-fs` | `packages/fs/fs` | 685 | 40 | 保留 | 文件系统缝（AG-16） |
| `dsh-fs-local` | `packages/fs/fs-local` | 1424 | 50 | 保留 | 本地实现（AG-16） |
| `dsh-fs-observation-policy` | `packages/fs/fs-observation-policy` | 170 | 8 | 保留 | 读观察策略（AG-16） |
| `dsh-fs-patch` | `packages/fs/fs-patch` | 350 | 5 | 保留 | 补丁式写入（AG-16） |
| `dsh-fs-sandbox` | `packages/fs/fs-sandbox` | 278 | 15 | 保留 | 沙箱内文件访问（AG-15） |
| `dsh-tool-fs` | `packages/fs/tool-fs` | 2462 | 13 | 保留 | 文件工具（AG-16） |
| `dsh-tool-fs-search` | `packages/fs/tool-fs-search` | 1531 | 6 | 保留 | glob 与 grep（AG-16） |
| `dsh-tool-str-replace-editor` | `packages/fs/tool-str-replace-editor` | 537 | 4 | 保留 | 改动记录依赖的编辑工具（AG-16） |
| `dsh-repeat-tool-reminder` | `packages/guard/repeat-tool-reminder` | 245 | 2 | 保留 | 重复调用提醒（AG-16） |
| `dsh-tool-call-timeout-policy` | `packages/guard/timeout-policy` | 81 | 7 | 保留 | 工具超时策略（AG-16） |
| `dsh-jobs` | `packages/jobs/jobs` | 722 | 14 | 保留 | 后台作业运行时，shell 工具依赖（AG-16） |
| `dsh-jobs-local` | `packages/jobs/jobs-local` | 1055 | 12 | 保留 | 本地作业实现（AG-16） |
| `dsh-tool-jobs` | `packages/jobs/tool-jobs` | 699 | 13 | 保留 | 作业控制工具（AG-16） |
| `dsh-lsp` | `packages/lsp/lsp` | 320 | 4 | 丢弃 | LSP 缝，产品不需要（AG-16） |
| `dsh-lsp-stdio` | `packages/lsp/lsp-stdio` | 1757 | 3 | 丢弃 | LSP stdio provider（AG-16） |
| `dsh-tool-lsp` | `packages/lsp/tool-lsp` | 439 | 1 | 丢弃 | LSP 工具（AG-16） |
| `dsh-ptc-runtime` | `packages/ptc-runtime/ptc-runtime` | 391 | 24 | 保留 | PTC 服务定义，被 13 个保留包引用（AG-16） |
| `dsh-ptc-runtime-node` | `packages/ptc-runtime/ptc-runtime-node` | 4137 | 14 | 保留 | PTC 注册表的配套 provider，与注册表同进退（AG-16） |
| `dsh-sandbox` | `packages/sandbox/sandbox` | 760 | 44 | 保留 | 沙箱服务定义（AG-15） |
| `dsh-sandbox-local` | `packages/sandbox/sandbox-local` | 686 | 27 | 保留 | 本地沙箱后端（AG-15） |
| `dsh-sandbox-policy` | `packages/sandbox/sandbox-policy` | 351 | 57 | 保留 | 权限档位策略（AG-15） |
| `dsh-sandbox-windows-acl` | `packages/sandbox/sandbox-windows-acl` | 2210 | 3 | 丢弃 | Windows ACL 后端，Windows 不作宿主（A2） |
| `dsh-bash-local` | `packages/shell/bash-local` | 404 | 11 | 保留 | 本地 bash（AG-16） |
| `dsh-bash-sandbox` | `packages/shell/bash-sandbox` | 206 | 7 | 保留 | 沙箱内 bash（AG-15） |
| `dsh-pwsh-local` | `packages/shell/pwsh-local` | 528 | 8 | 丢弃 | PowerShell，Windows 不作宿主（A2） |
| `dsh-pwsh-sandbox` | `packages/shell/pwsh-sandbox` | 320 | 5 | 丢弃 | 沙箱内 PowerShell（A2） |
| `dsh-shell` | `packages/shell/shell` | 377 | 18 | 保留 | 命令执行缝（AG-16） |
| `dsh-shell-env` | `packages/shell/shell-env` | 255 | 9 | 保留 | shell 环境（AG-16） |
| `dsh-tool-bash` | `packages/shell/tool-bash` | 872 | 12 | 保留 | bash 工具（AG-16） |
| `dsh-tool-bash-persistent` | `packages/shell/tool-bash-persistent` | 488 | 4 | 丢弃 | 常驻 shell 工具，只在精简 preset（AG-16） |
| `dsh-tool-pwsh` | `packages/shell/tool-pwsh` | 946 | 5 | 丢弃 | PowerShell 工具（A2） |
| `dsh-tool-pwsh-persistent` | `packages/shell/tool-pwsh-persistent` | 500 | 4 | 丢弃 | 常驻 PowerShell 工具（A2） |
| `dsh-spill` | `packages/spill/spill` | 138 | 6 | 保留 | 溢出存储缝（AG-16） |
| `dsh-spill-local` | `packages/spill/spill-local` | 727 | 6 | 保留 | 本地溢出实现（AG-16） |
| `dsh-spill-policy` | `packages/spill/spill-policy` | 346 | 5 | 保留 | 工具结果落盘策略（AG-16） |
| `dsh-fs-ssh` | `packages/ssh/fs-ssh` | 136 | 3 | 丢弃 | SSH 文件访问（A2） |
| `dsh-sandbox-ssh` | `packages/ssh/sandbox-ssh` | 33 | 3 | 丢弃 | SSH 沙箱（A2） |
| `dsh-ssh` | `packages/ssh/ssh` | 1533 | 5 | 丢弃 | SSH 连接，PRD 不需要（A2） |
| `dsh-ssh-helper-runtime` | `packages/ssh/ssh-helper-runtime` | 39 | 1 | 丢弃 | SSH helper 运行时（A2） |
| `dsh-subprocess-ssh` | `packages/ssh/subprocess-ssh` | 345 | 3 | 丢弃 | SSH 子进程（A2） |
| `dsh-subprocess` | `packages/subprocess/subprocess` | 591 | 57 | 保留 | 子进程缝（AG-16） |
| `dsh-subprocess-local` | `packages/subprocess/subprocess-local` | 5171 | 58 | 保留 | 本地子进程（AG-16） |
| `dsh-win32-process` | `packages/subprocess/win32-process` | 1195 | 4 | 丢弃 | Windows 进程树，Windows 不作宿主（A2） |
| `dsh-terminal` | `packages/terminal/terminal` | 694 | 12 | 丢弃 | PTY 服务，只服务精简 preset 的常驻 shell（AG-16） |
| `dsh-terminal-bash` | `packages/terminal/terminal-bash` | 1369 | 7 | 丢弃 | PTY 的 bash 后端（AG-16） |

### 交互与能力（57 个：保留 45、丢弃 9、未定 3）

| 单元 | 目录 | 生产行数 | 引用者 | 判定 | 依据 |
|---|---|---|---|---|---|
| `dsh-attachment` | `packages/attachment/attachment` | 717 | 41 | 保留 | 附件标识与校验（AG-22） |
| `dsh-attachment-local` | `packages/attachment/attachment-local` | 1622 | 21 | 保留 | 内容寻址的本地存储（AG-22） |
| `dsh-browser-use` | `packages/browser-use/browser-use` | 65 | 5 | 保留 | 浏览器 provider 注册缝（AG-24） |
| `dsh-computer-use` | `packages/computer-use/computer-use` | 65 | 9 | 丢弃 | 电脑操作注册缝，Later（AG-30） |
| `dsh-deliverable-file-references` | `packages/deliverables/deliverable-file-references` | 31 | 3 | 保留 | 交付文件引用（AG-22） |
| `dsh-tool-present` | `packages/deliverables/tool-present` | 127 | 8 | 保留 | 文件投递工具（AG-22） |
| `dsh-workspace-changes` | `packages/deliverables/workspace-changes` | 1320 | 4 | 保留 | 工作区改动记录（AG-22） |
| `dsh-office-kit` | `packages/document/office-kit` | 1922 | 8 | 保留 | Office 渲染、转换与重算（AG-21） |
| `dsh-tool-document` | `packages/document/tool-document` | 791 | 4 | 保留 | 文档工具（AG-21） |
| `dsh-cordis-client-runner` | `packages/extensions/cordis-client-runner` | 11429 | 5 | 保留 | 客户端插件运行时（AG-37） |
| `dsh-cordis-host-runner` | `packages/extensions/cordis-host-runner` | 16990 | 7 | 保留 | Host 插件运行时（AG-37） |
| `dsh-creation-recommendations` | `packages/extensions/creation-recommendations` | 558 | 4 | 丢弃 | 创作推荐服务（AG-03） |
| `dsh-plugin-recommendations` | `packages/extensions/plugin-recommendations` | 468 | 5 | 丢弃 | 插件推荐服务（AG-03） |
| `dsh-tool-cordis` | `packages/extensions/tool-cordis` | 72 | 4 | 丢弃 | 面向插件作者的运行时自省（AG-37） |
| `dsh-client-ui-cordis` | `packages/extensions/ui-cordis` | 2783 | 3 | 丢弃 | 历史 Cordis 面板（AG-37） |
| `dsh-command-feedback` | `packages/feedback/command-feedback` | 197 | 11 | 未定 | 命令反馈上报，随反馈决策（A12） |
| `dsh-message-feedback` | `packages/feedback/message-feedback` | 490 | 6 | 未定 | 消息反馈上报，随反馈决策（A12） |
| `dsh-command-goal` | `packages/goal/command-goal` | 200 | 9 | 保留 | 目标命令，Later 但已挂载（AG-27） |
| `dsh-goal` | `packages/goal/goal` | 1324 | 13 | 保留 | 目标状态，被 schedule 引用（AG-27） |
| `dsh-goal-round-driver` | `packages/goal/goal-round-driver` | 525 | 5 | 保留 | 目标轮次驱动（AG-27） |
| `dsh-tool-goal` | `packages/goal/tool-goal` | 483 | 5 | 保留 | 目标工具（AG-27） |
| `dsh-action-cards` | `packages/interaction/action-cards` | 653 | 9 | 保留 | 审批与提问卡片模型（AG-15） |
| `dsh-commands` | `packages/interaction/commands` | 734 | 28 | 保留 | 斜杠命令（AG-11） |
| `dsh-permission-presets` | `packages/interaction/permission-presets` | 641 | 15 | 保留 | 权限预设（AG-15, AG-37） |
| `dsh-tool-ask-user` | `packages/interaction/tool-ask-user` | 332 | 5 | 保留 | 向人提问工具（AG-15） |
| `dsh-user-approval` | `packages/interaction/user-approval` | 445 | 21 | 保留 | 审批请求与应答（AG-15） |
| `dsh-user-questions` | `packages/interaction/user-questions` | 985 | 17 | 保留 | 提问状态（AG-15） |
| `dsh-plan-mode` | `packages/plan/plan-mode` | 617 | 11 | 保留 | 计划模式，被 commands 引用（AG-27） |
| `dsh-agent-preset` | `packages/preset/agent-preset` | 54 | 8 | 保留 | preset 挂载行（AG-37） |
| `dsh-agent-preset-registry` | `packages/preset/agent-preset-registry` | 1096 | 27 | 保留 | `ctx.agentPresets` 服务（AG-37） |
| `my-decoration` | `packages/preset/agent-preset/skills/dsh-doc/templates/decoration` | 24 | 0 | 保留 | 被保留技能的通用示例包模板（AG-17）；M16 改判 |
| `demo-mcp` | `packages/preset/agent-preset/skills/dsh-doc/templates/mcp` | 0 | 0 | 保留 | 被保留技能的通用示例包模板（AG-17）；M16 改判 |
| `dsh-persona` | `packages/preset/persona` | 67 | 5 | 保留 | 人格与语气注入（AG-03） |
| `dsh-schedule` | `packages/schedule/schedule` | 3806 | 13 | 保留 | 定时任务与七种时制（AG-08） |
| `dsh-tool-schedule` | `packages/schedule/tool-schedule` | 492 | 6 | 保留 | 定时任务工具（AG-08） |
| `dsh-skill` | `packages/skill/skill` | 902 | 23 | 保留 | 技能缝（AG-17） |
| `dsh-skill-filesystem` | `packages/skill/skill-filesystem` | 1064 | 10 | 保留 | SKILL.md 加载与优先级（AG-17） |
| `dsh-skill-office` | `packages/skill/skill-office` | 139 | 4 | 保留 | 办公技能包（AG-21） |
| `dsh-tool-skill` | `packages/skill/tool-skill` | 453 | 7 | 保留 | 技能工具（AG-17） |
| `dsh-tool-workspace-dependencies` | `packages/skill/tool-workspace-dependencies` | 388 | 5 | 保留 | 工作区依赖工具，被 skill-office 引用（AG-21） |
| `dsh-subagent` | `packages/subagent/subagent` | 5539 | 42 | 保留 | 子代理缝（AG-14） |
| `dsh-subagent-acp` | `packages/subagent/subagent-acp` | 747 | 1 | 丢弃 | ACP 子代理（AG-34） |
| `dsh-subagent-claude-code` | `packages/subagent/subagent-claude-code` | 893 | 7 | 丢弃 | Claude Code 子代理，Later（AG-26） |
| `dsh-subagent-codex` | `packages/subagent/subagent-codex` | 1277 | 8 | 丢弃 | Codex 子代理，Later（AG-26） |
| `dsh-subagent-dsh-sdk` | `packages/subagent/subagent-dsh-sdk` | 561 | 1 | 丢弃 | SDK 子代理（AG-34） |
| `dsh-subagent-fork-in-process` | `packages/subagent/subagent-fork-in-process` | 83 | 7 | 保留 | 进程内 fork 子代理，subagent 的默认 provider（AG-14） |
| `dsh-subagent-spawn-in-process` | `packages/subagent/subagent-spawn-in-process` | 59 | 12 | 保留 | 进程内 spawn 子代理（AG-14） |
| `dsh-tool-subagent` | `packages/subagent/tool-subagent` | 928 | 14 | 保留 | 子代理工具（AG-14） |
| `dsh-tool-subagent-control` | `packages/subagent/tool-subagent-control` | 388 | 7 | 保留 | 子代理控制工具（AG-14） |
| `dsh-agent-team` | `packages/team/agent-team` | 1130 | 9 | 保留 | 团队任务板，Later 但已挂载（AG-26） |
| `dsh-tool-agent-team` | `packages/team/tool-agent-team` | 258 | 3 | 保留 | 团队工具（AG-26） |
| `dsh-otel` | `packages/telemetry/otel` | 553 | 6 | 未定 | OTel 上报通道，默认关闭仍要决定去留（A12） |
| `dsh-tool-todo` | `packages/todo/tool-todo` | 493 | 9 | 保留 | 待办工具，被 session-query 与 app-boot 引用（AG-27） |
| `dsh-tool-workflow` | `packages/workflow/tool-workflow` | 621 | 5 | 保留 | 工作流工具，Later 但已挂载（AG-26） |
| `dsh-workflow` | `packages/workflow/workflow` | 397 | 5 | 保留 | 工作流缝（AG-26） |
| `dsh-workflow-ptc` | `packages/workflow/workflow-ptc` | 1367 | 7 | 保留 | 工作流引擎（AG-26） |
| `dsh-workspace` | `packages/workspace/workspace` | 1475 | 23 | 保留 | `ctx.workspaceRegistry` 服务（AG-37） |

### Web 控制台（100 个：保留 86、丢弃 11、未定 3）

| 单元 | 目录 | 生产行数 | 引用者 | 判定 | 依据 |
|---|---|---|---|---|---|
| `dsh-api-gateway` | `packages/api/gateway` | 5742 | 31 | 保留 | Client 与 Host 的 RPC 网关（AG-11） |
| `dsh-api-job-controller` | `packages/api/job-controller` | 1004 | 4 | 保留 | 后台命令作业的 Web 接口（AG-16） |
| `dsh-api-remote-access` | `packages/api/remote-access` | 1080 | 30 | 保留 | 远程访问与所有者令牌（AG-11） |
| `dsh-api-remotes` | `packages/api/remotes` | 486 | 63 | 保留 | 客户端远程调用表，插件面板依赖（AG-11, AG-37） |
| `dsh-api-session-controller` | `packages/api/session-controller` | 9736 | 53 | 保留 | 会话读写与流式接口（AG-11, AG-13） |
| `dsh-api-settings-controller` | `packages/api/settings-controller` | 461 | 5 | 保留 | 设置写回接口（AG-04, AG-11） |
| `dsh-api-terminal-controller` | `packages/api/terminal-controller` | 2864 | 6 | 丢弃 | 终端面板接口，面板不保留（AG-16） |
| `dsh-api-workspace-controller` | `packages/api/workspace-controller` | 1970 | 19 | 保留 | 工作区与会话列表接口（AG-11, AG-13） |
| `dsh-api-workspace-files` | `packages/api/workspace-files` | 1721 | 13 | 保留 | 工作区文件浏览与上传（AG-11, AG-22） |
| `dsh-client-config` | `packages/client/config` | 62 | 11 | 保留 | 客户端配置表（AG-11） |
| `dsh-client-connection` | `packages/client/connection` | 2315 | 56 | 保留 | Host 连接与重连（AG-11） |
| `dsh-client-file-upload` | `packages/client/file-upload` | 978 | 10 | 保留 | 文件上传（AG-22） |
| `dsh-client-hmr` | `packages/client/hmr` | 390 | 5 | 保留 | 客户端插件热替换（AG-37） |
| `dsh-client-locale` | `packages/client/locale` | 1338 | 79 | 保留 | 文案词典与语言切换（AG-03） |
| `dsh-client-modules` | `packages/client/modules` | 3892 | 17 | 保留 | 客户端插件加载器（AG-37） |
| `dsh-client-product-analytics` | `packages/client/product-analytics` | 498 | 15 | 未定 | 产品分析上报，默认关闭仍要决定去留（A12） |
| `dsh-client-remote-connection` | `packages/client/remote-connection` | 3735 | 3 | 保留 | 浏览器到 Host 的远程连接（AG-11） |
| `dsh-client-resources` | `packages/client/resources` | 374 | 11 | 保留 | 静态资源（AG-11） |
| `dsh-client-script-realm` | `packages/client/script-realm` | 146 | 4 | 保留 | 插件脚本域（AG-37） |
| `dsh-client-script-realm-iframe` | `packages/client/script-realm-iframe` | 192 | 3 | 保留 | 插件脚本域 iframe（AG-37） |
| `dsh-client-shortcuts` | `packages/client/shortcuts` | 1262 | 20 | 保留 | 快捷键（AG-11） |
| `dsh-client-store` | `packages/client/store` | 433 | 81 | 保留 | 客户端状态存储（AG-11） |
| `dsh-client-ui-account-notifications` | `packages/client/ui-account-notifications` | 596 | 2 | 丢弃 | DeepSeek 账号通知，非产品功能（AG-04） |
| `dsh-client-ui-action-cards` | `packages/client/ui-action-cards` | 538 | 7 | 保留 | 审批与提问卡片（AG-15） |
| `dsh-client-ui-agent-preset` | `packages/client/ui-agent-preset` | 3271 | 4 | 保留 | preset 选择器，社区插件依赖该槽（AG-37） |
| `dsh-client-ui-agent-team` | `packages/client/ui-agent-team` | 1204 | 3 | 保留 | 团队面板，Later 但已挂载（AG-26） |
| `dsh-client-ui-approval` | `packages/client/ui-approval` | 851 | 5 | 保留 | 审批界面（AG-15） |
| `dsh-client-ui-attachment` | `packages/client/ui-attachment` | 1541 | 3 | 保留 | 附件预览（AG-22） |
| `dsh-client-ui-brand-official` | `packages/client/ui-brand-official` | 481 | 4 | 保留 | 官方品牌位，品牌改造点（AG-03） |
| `dsh-client-ui-chat` | `packages/client/ui-chat` | 19635 | 28 | 保留 | 会话输入区（AG-11） |
| `dsh-client-ui-commands` | `packages/client/ui-commands` | 1995 | 10 | 保留 | 命令面板（AG-11） |
| `dsh-client-ui-connector-account` | `packages/client/ui-connector-account` | 1020 | 13 | 保留 | MCP 账号授权界面（AG-20） |
| `dsh-client-ui-context-menu` | `packages/client/ui-context-menu` | 864 | 20 | 保留 | 右键菜单（AG-11） |
| `dsh-client-ui-conversation` | `packages/client/ui-conversation` | 20806 | 52 | 保留 | 会话正文（AG-11, AG-13） |
| `dsh-client-ui-creation-recommendations` | `packages/client/ui-creation-recommendations` | 630 | 3 | 丢弃 | DeepSeek 创作推荐位（AG-03） |
| `dsh-client-ui-deliverables` | `packages/client/ui-deliverables` | 2796 | 6 | 保留 | 交付物展示（AG-22） |
| `dsh-client-ui-directory-picker-browse` | `packages/client/ui-directory-picker-browse` | 1752 | 5 | 保留 | 目录选择，浏览器实现（AG-11） |
| `dsh-client-ui-directory-picker-native` | `packages/client/ui-directory-picker-native` | 124 | 3 | 丢弃 | 原生目录选择，仅桌面壳（D6） |
| `dsh-client-ui-dockkit` | `packages/client/ui-dockkit` | 5467 | 12 | 保留 | 底部面板布局（AG-11） |
| `dsh-client-ui-entry-customization` | `packages/client/ui-entry-customization` | 261 | 2 | 丢弃 | 插件推广入口，DeepSeek 生态内容（AG-03） |
| `dsh-client-ui-file-actions` | `packages/client/ui-file-actions` | 427 | 4 | 保留 | 文件操作（AG-11） |
| `dsh-client-ui-file-drag` | `packages/client/ui-file-drag` | 277 | 6 | 保留 | 拖拽上传（AG-22） |
| `dsh-client-ui-goal` | `packages/client/ui-goal` | 1036 | 2 | 保留 | 目标面板，Later 但已挂载（AG-27） |
| `dsh-client-ui-input-trigger` | `packages/client/ui-input-trigger` | 2135 | 12 | 保留 | 输入触发器（AG-11） |
| `dsh-client-ui-jobs` | `packages/client/ui-jobs` | 1304 | 4 | 保留 | 作业面板（AG-16） |
| `dsh-client-ui-layout` | `packages/client/ui-layout` | 1510 | 29 | 保留 | 整体布局（AG-11） |
| `dsh-client-ui-message-feedback` | `packages/client/ui-message-feedback` | 1335 | 3 | 未定 | 消息反馈入口，随反馈决策（A12） |
| `dsh-client-ui-model-selection` | `packages/client/ui-model-selection` | 2099 | 3 | 保留 | 模型选择器（AG-04） |
| `dsh-client-ui-open-in-app` | `packages/client/ui-open-in-app` | 1678 | 4 | 丢弃 | 在桌面应用中打开（D6） |
| `dsh-client-ui-permission-presets` | `packages/client/ui-permission-presets` | 1445 | 2 | 保留 | 权限档位界面（AG-15） |
| `dsh-client-ui-plan` | `packages/client/ui-plan` | 907 | 3 | 保留 | 计划模式界面，Later 但已挂载（AG-27） |
| `dsh-client-ui-plugin-manager` | `packages/client/ui-plugin-manager` | 10566 | 20 | 保留 | 插件管理页（AG-37） |
| `dsh-client-ui-plugin-market` | `packages/client/ui-plugin-market` | 2672 | 2 | 保留 | Discover 索引页（AG-37） |
| `dsh-client-ui-plugin-recommendations` | `packages/client/ui-plugin-recommendations` | 549 | 3 | 丢弃 | 插件推荐位，DeepSeek 生态内容（AG-03） |
| `dsh-client-ui-primitives` | `packages/client/ui-primitives` | 19231 | 84 | 保留 | 基础组件库（AG-11） |
| `dsh-client-ui-reference` | `packages/client/ui-reference` | 874 | 3 | 保留 | 引用展示（AG-11） |
| `dsh-client-ui-renderer` | `packages/client/ui-renderer` | 3285 | 88 | 保留 | 消息渲染器（AG-11） |
| `dsh-client-ui-responsive` | `packages/client/ui-responsive` | 80 | 12 | 保留 | 窄屏适配（AG-11） |
| `dsh-client-ui-schedule` | `packages/client/ui-schedule` | 10972 | 5 | 保留 | 定时任务界面（AG-08） |
| `dsh-client-ui-secret-mask` | `packages/client/ui-secret-mask` | 975 | 2 | 保留 | 凭据遮罩（AG-15） |
| `dsh-client-ui-session` | `packages/client/ui-session` | 677 | 45 | 保留 | 会话列表（AG-13） |
| `dsh-client-ui-session-panel` | `packages/client/ui-session-panel` | 2023 | 7 | 保留 | 会话侧面板（AG-11） |
| `dsh-client-ui-session-status` | `packages/client/ui-session-status` | 742 | 12 | 保留 | 会话状态条（AG-11） |
| `dsh-client-ui-settings` | `packages/client/ui-settings` | 1119 | 27 | 保留 | 设置页与插件配置槽（AG-11, AG-37） |
| `dsh-client-ui-settings-account` | `packages/client/ui-settings-account` | 3856 | 5 | 保留 | 账号设置（AG-04） |
| `dsh-client-ui-settings-agent-loop` | `packages/client/ui-settings-agent-loop` | 313 | 2 | 保留 | Agent 循环设置（AG-11） |
| `dsh-client-ui-settings-general` | `packages/client/ui-settings-general` | 2990 | 5 | 保留 | 通用设置（AG-11） |
| `dsh-client-ui-settings-models` | `packages/client/ui-settings-models` | 8187 | 5 | 保留 | 模型与 provider 设置（AG-04） |
| `dsh-client-ui-settings-session-log` | `packages/client/ui-settings-session-log` | 231 | 2 | 保留 | 会话日志设置（AG-02） |
| `dsh-client-ui-settings-shell` | `packages/client/ui-settings-shell` | 351 | 2 | 保留 | Shell 设置（AG-16） |
| `dsh-client-ui-settings-subagent` | `packages/client/ui-settings-subagent` | 1596 | 2 | 保留 | 子代理设置（AG-14） |
| `dsh-client-ui-settings-web-search` | `packages/client/ui-settings-web-search` | 1615 | 2 | 保留 | 联网搜索设置（AG-16） |
| `dsh-client-ui-shortcuts` | `packages/client/ui-shortcuts` | 1121 | 2 | 保留 | 快捷键说明（AG-11） |
| `dsh-client-ui-sidebar` | `packages/client/ui-sidebar` | 2235 | 15 | 保留 | 侧栏（AG-11, AG-13） |
| `dsh-client-ui-sidebar-browser` | `packages/client/ui-sidebar-browser` | 2062 | 7 | 保留 | 侧栏浏览器（AG-24） |
| `dsh-client-ui-sidebar-documentpreview` | `packages/client/ui-sidebar-documentpreview` | 7620 | 6 | 保留 | 文档预览侧栏（AG-21） |
| `dsh-client-ui-sidebar-files` | `packages/client/ui-sidebar-files` | 4722 | 4 | 保留 | 文件侧栏（AG-11） |
| `dsh-client-ui-sidebar-right` | `packages/client/ui-sidebar-right` | 5224 | 21 | 保留 | 右侧栏（AG-11） |
| `dsh-client-ui-sidebar-terminal` | `packages/client/ui-sidebar-terminal` | 1040 | 3 | 丢弃 | 终端侧栏，终端不在 PRD（AG-16） |
| `dsh-client-ui-skill` | `packages/client/ui-skill` | 789 | 2 | 保留 | 技能界面（AG-17） |
| `dsh-client-ui-slots` | `packages/client/ui-slots` | 2076 | 91 | 保留 | 客户端槽位注册（AG-37） |
| `dsh-client-ui-subagent` | `packages/client/ui-subagent` | 2710 | 4 | 保留 | 子代理界面（AG-14） |
| `dsh-client-ui-theme` | `packages/client/ui-theme` | 3009 | 12 | 保留 | 主题（AG-03） |
| `dsh-client-ui-tool` | `packages/client/ui-tool` | 6512 | 12 | 保留 | 工具调用卡片（AG-16） |
| `dsh-client-ui-trajectory` | `packages/client/ui-trajectory` | 14270 | 6 | 保留 | 执行轨迹（AG-11） |
| `dsh-client-ui-user-questions` | `packages/client/ui-user-questions` | 3343 | 5 | 保留 | 提问界面（AG-15） |
| `dsh-client-ui-workflow-run` | `packages/client/ui-workflow-run` | 1193 | 3 | 保留 | 工作流运行界面，Later 但已挂载（AG-26） |
| `dsh-client-ui-workspace` | `packages/client/ui-workspace` | 8416 | 19 | 保留 | 工作区界面（AG-11） |
| `dsh-client-web` | `packages/client/web` | 1152 | 5 | 保留 | 客户端启动（AG-11） |
| `dsh-host-authentication-desktop` | `packages/host/authentication-desktop` | 42 | 3 | 丢弃 | 桌面鉴权（D6） |
| `dsh-host-authentication-token` | `packages/host/authentication-token` | 629 | 6 | 保留 | 所有者令牌鉴权（AG-11） |
| `dsh-host-directory-picker` | `packages/host/directory-picker` | 154 | 6 | 保留 | 目录选择缝（AG-11） |
| `dsh-host-directory-picker-auto` | `packages/host/directory-picker-auto` | 217 | 2 | 保留 | 目录选择装配（AG-11） |
| `dsh-host-directory-picker-browse` | `packages/host/directory-picker-browse` | 339 | 6 | 保留 | 服务端目录浏览（AG-11） |
| `dsh-host-directory-picker-native` | `packages/host/directory-picker-native` | 812 | 4 | 丢弃 | 原生目录选择（D6） |
| `dsh-host-frontend-static` | `packages/host/frontend-static` | 153 | 7 | 保留 | 前端静态文件服务（AG-11） |
| `dsh-host-open-in-app` | `packages/host/open-in-app` | 1682 | 3 | 丢弃 | 在桌面应用中打开（D6） |
| `dsh-host-plugin-inventory` | `packages/host/plugin-inventory` | 198 | 5 | 保留 | 插件清单状态（AG-37） |
| `dsh-host-product-telemetry-otel` | `packages/host/product-telemetry-otel` | 121 | 3 | 未定 | 产品遥测出口，默认关闭仍要决定去留（A12） |
| `dsh-host-webserver` | `packages/host/webserver` | 991 | 30 | 保留 | HTTP 与 WS 服务，健康端点将挂在这里（AG-11, AG-02） |

### 实验能力与连接器（88 个：保留 7、丢弃 81、未定 0）

| 单元 | 目录 | 生产行数 | 引用者 | 判定 | 依据 |
|---|---|---|---|---|---|
| `dsh-cli-account` | `packages/connector/cli-account` | 886 | 6 | 丢弃 | 厂商 CLI 账号，连接器专用（附录 B） |
| `dsh-dingtalk` | `packages/connector/dingtalk` | 1006 | 5 | 丢弃 | 官方 dws CLI 工具，不是通道（附录 B, D2） |
| `dsh-feishu` | `packages/connector/feishu` | 981 | 5 | 丢弃 | lark-cli 工具，不是通道（附录 B, D3） |
| `dsh-linear` | `packages/connector/linear` | 234 | 4 | 丢弃 | Linear 连接器（附录 B） |
| `dsh-notion` | `packages/connector/notion` | 232 | 4 | 丢弃 | Notion 连接器（附录 B） |
| `dsh-tencent-docs` | `packages/connector/tencent-docs` | 235 | 4 | 丢弃 | 腾讯文档连接器（附录 B） |
| `dsh-tencent-meeting` | `packages/connector/tencent-meeting` | 663 | 5 | 丢弃 | 腾讯会议连接器（附录 B） |
| `dsh-upstream-skills` | `packages/connector/upstream-skills` | 514 | 4 | 丢弃 | 连接器随附的上游技能（附录 B） |
| `dsh-wecom` | `packages/connector/wecom` | 609 | 5 | 丢弃 | 企业微信连接器（附录 B） |
| `dsh-experimental-api-speech-to-text` | `packages/experimental/api-speech-to-text` | 140 | 4 | 丢弃 | 语音转写接口，Later（AG-28） |
| `dsh-experimental-auto-review` | `packages/experimental/auto-review` | 876 | 5 | 丢弃 | 自动评审 bundle，PRD 无此功能（AG-16） |
| `dsh-experimental-badge-skill-bundle` | `packages/experimental/badge-skill-bundle` | 2 | 5 | 丢弃 | 技能徽章 bundle（AG-17） |
| `dsh-experimental-browser-use-chrome-devtools-mcp` | `packages/experimental/browser-use-chrome-devtools-mcp` | 43 | 1 | 丢弃 | 三选一之外的浏览器 provider（AG-24） |
| `dsh-experimental-browser-use-playwright-mcp` | `packages/experimental/browser-use-playwright-mcp` | 51 | 1 | 保留 | PRD 要求三选一，选 Playwright（AG-24） |
| `dsh-experimental-browser-use-runtime` | `packages/experimental/browser-use-runtime` | 502 | 4 | 保留 | 浏览器 provider 宿主（AG-24） |
| `dsh-experimental-browser-use-stagehand-native` | `packages/experimental/browser-use-stagehand-native` | 752 | 1 | 丢弃 | 三选一之外的浏览器 provider（AG-24） |
| `dsh-experimental-claude-code-mods` | `packages/experimental/claude-code-mods` | 4209 | 3 | 丢弃 | Claude Code 兼容改造，Later（AG-26） |
| `dsh-experimental-client-ui-claude-code-mods` | `packages/experimental/client-ui-claude-code-mods` | 468 | 1 | 丢弃 | Claude Code 改造界面（AG-26） |
| `dsh-client-ui-connectors` | `packages/experimental/client-ui-connectors` | 3045 | 6 | 丢弃 | 连接器界面（附录 B） |
| `dsh-experimental-client-ui-cot-translation` | `packages/experimental/client-ui-cot-translation` | 783 | 3 | 丢弃 | 思维链翻译界面（AG-03） |
| `dsh-experimental-client-ui-forge` | `packages/experimental/client-ui-forge` | 34310 | 4 | 丢弃 | Forge 界面，PRD 无此功能（AG-16） |
| `dsh-client-ui-office-frame-forwarding` | `packages/experimental/client-ui-office-frame-forwarding` | 5245 | 2 | 丢弃 | Office 帧转发的另一种预览（AG-21） |
| `dsh-client-ui-read-aloud` | `packages/experimental/client-ui-read-aloud` | 1230 | 2 | 丢弃 | 朗读界面，Later（AG-28） |
| `dsh-client-ui-sidechat` | `packages/experimental/client-ui-sidechat` | 421 | 1 | 保留 | 侧会话界面，MVP-9（AG-14） |
| `dsh-experimental-client-ui-stats` | `packages/experimental/client-ui-stats` | 7522 | 3 | 丢弃 | Inspector 统计界面（AG-16） |
| `dsh-experimental-client-ui-voice-input` | `packages/experimental/client-ui-voice-input` | 2236 | 4 | 丢弃 | 语音输入界面，Later（AG-28） |
| `dsh-experimental-computer-use-cua-driver-mcp` | `packages/experimental/computer-use-cua-driver-mcp` | 72 | 1 | 丢弃 | CUA 驱动，Later（AG-30） |
| `dsh-experimental-computer-use-cua-driver-native` | `packages/experimental/computer-use-cua-driver-native` | 183 | 1 | 丢弃 | CUA 原生驱动，Later（AG-30） |
| `dsh-experimental-cot-translation-bundle` | `packages/experimental/cot-translation-bundle` | 5 | 7 | 丢弃 | 思维链翻译 bundle（AG-03） |
| `dsh-cua` | `packages/experimental/cua` | 4636 | 7 | 丢弃 | 电脑操作核心，Later（AG-30） |
| `dsh-cua-bundle` | `packages/experimental/cua-bundle` | 2 | 8 | 丢弃 | 电脑操作 bundle（AG-30） |
| `dsh-cua-macos` | `packages/experimental/cua-macos` | 857 | 4 | 丢弃 | macOS 电脑操作（AG-30） |
| `dsh-cua-mcp` | `packages/experimental/cua-mcp` | 586 | 4 | 丢弃 | 电脑操作 MCP（AG-30） |
| `dsh-cua-windows` | `packages/experimental/cua-windows` | 783 | 5 | 丢弃 | Windows 电脑操作（AG-30） |
| `dsh-deepseek-chat-import` | `packages/experimental/deepseek-chat-import` | 3091 | 4 | 丢弃 | 导入 DeepSeek 聊天记录（AG-03） |
| `dsh-environment` | `packages/experimental/environment` | 2160 | 4 | 丢弃 | 环境服务，PRD 无此功能（AG-07） |
| `dsh-environment-local` | `packages/experimental/environment-local` | 91 | 1 | 丢弃 | 本地环境实现（AG-07） |
| `dsh-environment-ssh` | `packages/experimental/environment-ssh` | 670 | 2 | 丢弃 | SSH 环境实现（AG-07） |
| `dsh-environment-ssh-config` | `packages/experimental/environment-ssh-config` | 379 | 1 | 丢弃 | SSH 环境配置（AG-07） |
| `dsh-experimental-forge` | `packages/experimental/forge` | 2160 | 6 | 丢弃 | Forge 自动化，PRD 无此功能（AG-16） |
| `dsh-experimental-forge-bundle` | `packages/experimental/forge-bundle` | 5 | 6 | 丢弃 | Forge bundle（AG-16） |
| `dsh-experimental-forge-github` | `packages/experimental/forge-github` | 3574 | 4 | 丢弃 | GitHub Forge 实现（AG-16） |
| `dsh-forge-gitlab` | `packages/experimental/forge-gitlab` | 3853 | 3 | 丢弃 | GitLab Forge 实现（AG-16） |
| `dsh-experimental-forge-session` | `packages/experimental/forge-session` | 1354 | 6 | 丢弃 | Forge 会话（AG-16） |
| `dsh-frame-forwarding` | `packages/experimental/frame-forwarding` | 2471 | 3 | 丢弃 | 跨进程帧转发（AG-21） |
| `dsh-hook-protocol` | `packages/experimental/hook-protocol` | 759 | 3 | 丢弃 | 外部 hook 协议（AG-16） |
| `dsh-hooks-claude-code` | `packages/experimental/hooks-claude-code` | 492 | 2 | 丢弃 | Claude Code hook 兼容（AG-16） |
| `dsh-hooks-codex` | `packages/experimental/hooks-codex` | 418 | 2 | 丢弃 | Codex hook 兼容（AG-16） |
| `dsh-im` | `packages/experimental/im` | 6876 | 3 | 丢弃 | 实验性 IM 通道，社区插件不用（附录 B） |
| `dsh-im-bundle` | `packages/experimental/im-bundle` | 2 | 1 | 丢弃 | IM bundle（附录 B） |
| `dsh-im-session-commands` | `packages/experimental/im-session-commands` | 600 | 2 | 丢弃 | IM 会话命令（附录 B） |
| `dsh-experimental-inspector` | `packages/experimental/inspector` | 16733 | 4 | 丢弃 | 插件调试器（AG-16） |
| `dsh-experimental-inspector-profile` | `packages/experimental/inspector-profile` | 3 | 5 | 丢弃 | 调试器 profile（AG-16） |
| `dsh-experimental-liveshare` | `packages/experimental/liveshare` | 21601 | 5 | 丢弃 | 会话分享，Later（AG-29） |
| `dsh-experimental-liveshare-protocol` | `packages/experimental/liveshare-protocol` | 1197 | 2 | 丢弃 | 分享协议（AG-29） |
| `dsh-llm-mock` | `packages/experimental/llm-mock` | 56 | 2 | 丢弃 | 预览用假模型（AG-11） |
| `dsh-office-frame-forwarding-bundle` | `packages/experimental/office-frame-forwarding-bundle` | 2 | 5 | 丢弃 | 帧转发 bundle（AG-21） |
| `dsh-experimental-plugin-market-bundle` | `packages/experimental/plugin-market-bundle` | 5 | 4 | 保留 | Discover 索引 bundle（AG-37） |
| `dsh-experimental-ralph-bundle` | `packages/experimental/ralph-bundle` | 2 | 5 | 丢弃 | Ralph 循环 bundle（AG-16） |
| `dsh-read-aloud` | `packages/experimental/read-aloud` | 636 | 4 | 丢弃 | 朗读，Later（AG-28） |
| `dsh-read-aloud-bundle` | `packages/experimental/read-aloud-bundle` | 5 | 5 | 丢弃 | 朗读 bundle（AG-28） |
| `dsh-sandbox-policy-git` | `packages/experimental/sandbox-policy-git` | 221 | 2 | 丢弃 | git 沙箱策略，worktree 专用（AG-15） |
| `dsh-experimental-session-inspector` | `packages/experimental/session-inspector` | 3397 | 3 | 丢弃 | 会话检查器（AG-16） |
| `dsh-experimental-session-search` | `packages/experimental/session-search` | 2 | 6 | 保留 | 会话检索 bundle（AG-13） |
| `dsh-session-title-all-prompts-llm` | `packages/experimental/session-title-all-prompts-llm` | 175 | 4 | 丢弃 | 另一种标题生成策略（AG-13） |
| `dsh-experimental-session-titles-bundle` | `packages/experimental/session-titles-bundle` | 2 | 5 | 丢弃 | 标题 bundle（AG-13） |
| `dsh-skill-badge` | `packages/experimental/skill-badge` | 60 | 3 | 丢弃 | 技能徽章（AG-17） |
| `dsh-experimental-speech-to-text` | `packages/experimental/speech-to-text` | 471 | 7 | 丢弃 | 语音转写，Later（AG-28） |
| `dsh-speech-to-text-deepseek` | `packages/experimental/speech-to-text-deepseek` | 375 | 2 | 丢弃 | DeepSeek 语音转写（AG-28） |
| `dsh-experimental-speech-to-text-sensevoice` | `packages/experimental/speech-to-text-sensevoice` | 925 | 2 | 丢弃 | SenseVoice 转写（AG-28） |
| `dsh-experimental-subagent-oar` | `packages/experimental/subagent-oar` | 471 | 1 | 丢弃 | OAR 子代理，Later（AG-26） |
| `dsh-experimental-terminal-bundle` | `packages/experimental/terminal-bundle` | 2 | 5 | 丢弃 | 终端 bundle（AG-16） |
| `dsh-terminal-panel` | `packages/experimental/terminal-panel` | 755 | 2 | 丢弃 | 终端面板（AG-16） |
| `dsh-text-to-speech` | `packages/experimental/text-to-speech` | 340 | 5 | 丢弃 | 语音合成，Later（AG-28） |
| `dsh-text-to-speech-deepseek` | `packages/experimental/text-to-speech-deepseek` | 340 | 2 | 丢弃 | DeepSeek 语音合成（AG-28） |
| `dsh-timeline` | `packages/experimental/timeline` | 10927 | 5 | 丢弃 | 时间线视图，PRD 无此功能（AG-11） |
| `dsh-tool-ralph` | `packages/experimental/tool-ralph` | 525 | 3 | 丢弃 | Ralph 工具（AG-16） |
| `dsh-tool-session-query` | `packages/experimental/tool-session-query` | 1414 | 4 | 保留 | 模型侧会话检索工具（AG-13） |
| `dsh-experimental-tool-subagent-oar` | `packages/experimental/tool-subagent-oar` | 103 | 2 | 丢弃 | OAR 子代理工具（AG-26） |
| `dsh-tool-terminal` | `packages/experimental/tool-terminal` | 623 | 3 | 丢弃 | 终端工具（AG-16） |
| `dsh-experimental-tool-worktree` | `packages/experimental/tool-worktree` | 86 | 7 | 丢弃 | worktree 工具（AG-16） |
| `dsh-experimental-translator` | `packages/experimental/translator` | 825 | 5 | 丢弃 | 翻译服务（AG-03） |
| `dsh-experimental-voice-input-bundle` | `packages/experimental/voice-input-bundle` | 5 | 7 | 丢弃 | 语音输入 bundle（AG-28） |
| `dsh-webhook` | `packages/experimental/webhook` | 457 | 4 | 保留 | 外部事件入口（AG-09） |
| `dsh-webhook-github` | `packages/experimental/webhook-github` | 353 | 2 | 丢弃 | 示例 provider，AG-09 只要一个事件源（AG-09） |
| `dsh-experimental-webworker-packer` | `packages/experimental/webworker-packer` | 1490 | 2 | 丢弃 | 预览镜像打包器（AG-11） |
| `dsh-experimental-webworker-runtime` | `packages/experimental/webworker-runtime` | 14905 | 3 | 丢弃 | 预览运行时，只服务 PR 预览（AG-11） |
| `dsh-experimental-worktree` | `packages/experimental/worktree` | 1445 | 5 | 丢弃 | 并行 worktree，PRD 无此功能（AG-16） |

### 自动化接口（4 个：保留 0、丢弃 1、未定 3）

| 单元 | 目录 | 生产行数 | 引用者 | 判定 | 依据 |
|---|---|---|---|---|---|
| `dsh-acp` | `packages/acp/acp` | 1786 | 3 | 丢弃 | ACP 明确不做（AG-34） |
| `dsh-sdk-client` | `packages/sdk/client` | 1438 | 4 | 未定 | JSON-RPC 客户端（AG-34） |
| `dsh-sdk-protocol` | `packages/sdk/protocol` | 577 | 5 | 未定 | SDK 协议（AG-34） |
| `dsh-sdk-jsonrpc-server` | `packages/sdk/server` | 1299 | 5 | 未定 | JSON-RPC 服务端（AG-34） |

## 未定清单

15 个未定单元分成三组，每组一个建议默认。非包面另有两项同一性质的决定。

| 单元 | 目录 | 需要决定什么 | 建议默认 |
|---|---|---|---|
| `dsh-plugin-market-generator` | `apps/plugin-market-generator` | 是否保留自有插件索引的生成器；PRD 只说"插件分发复用"，没说要不要自己发行索引 | 丢弃。需要时从 git 历史取回，1,453 行独立 Node 程序，不进运行时 |
| `dsh-sdk-app` | `packages/bundle/sdk-app` | JSON-RPC SDK 是否作为产品能力保留；PRD 未列 SDK，AG-34 只点名 ACP | 丢弃。headless profile 已覆盖脚本化调用，MVP-0 的验收用的就是它 |
| `dsh-sdk-minimal` | `packages/bundle/sdk-minimal` | 同上，无 base 的精简 SDK 组合 | 丢弃，理由同上 |
| `dsh-sdk-client` | `packages/sdk/client` | SDK 客户端 | 丢弃，跟随 SDK 决策 |
| `dsh-sdk-protocol` | `packages/sdk/protocol` | SDK 协议定义 | 丢弃，跟随 SDK 决策 |
| `dsh-sdk-server` | `packages/sdk/server` | SDK 服务端 | 丢弃，跟随 SDK 决策 |
| `dsh-client-product-analytics` | `packages/client/product-analytics` | 产品分析是否随代码删除；A12 只要求默认关闭 | 保留代码、默认关闭。删除要改 13 个客户端包的调用点，收益低于成本 |
| `dsh-product-telemetry-otel` | `packages/host/product-telemetry-otel` | 产品遥测出口 | 同上：保留、默认关闭，品牌化阶段切断端点 |
| `dsh-otel` | `packages/telemetry/otel` | OTel 上报通道 | 同上 |
| `dsh-session-telemetry` | `packages/session/session-telemetry` | 会话遥测 | 同上 |
| `dsh-session-telemetry-otel` | `packages/session/session-telemetry-otel` | 会话遥测的 OTel 实现 | 同上 |
| `dsh-session-log-deepseek` | `packages/session/session-log-deepseek` | 向 DeepSeek 官方接口上传会话日志 | 同上，但品牌化时必须停用，不能默认开启 |
| `dsh-message-feedback` | `packages/feedback/message-feedback` | 消息反馈上报 | 同上：保留、默认关闭 |
| `dsh-command-feedback` | `packages/feedback/command-feedback` | 命令反馈上报 | 同上 |
| `dsh-client-ui-message-feedback` | `packages/client/ui-message-feedback` | 反馈入口界面 | 同上 |

| 非包面 | 路径 | 需要决定什么 | 建议默认 |
|---|---|---|---|
| 文档网站 | `website/`（37 个文件） | 是否继续用 VitePress 投影 `docs/` | 丢弃。文档以 Markdown 留在仓库里就够；需要站点时从 git 历史取回 |
| Python SDK | `python/sdk`、`python/sdk-runtime`（70 个文件） | 是否随 SDK 一起删除 | 丢弃，跟随 SDK 决策 |

## 依赖闭包与删除顺序

136 个丢弃单元里，76 个被至少一个保留单元以包名引用。把这些引用按形态分开，绝大多数是清单改动而不是源代码改动：

| 引用形态 | 涉及丢弃单元 | 处理方式 | 典型位置 |
|---|---|---|---|
| 补丁与清单行 | 约 60 | 删除对应行或条目 | `packages/bundle/base/cordis.patch.yml`（101 行）、`web-app/cordis.patch.yml`（115 行）与 4 个 preset、`packages/util/official-bundles/src/bundles.ts` |
| 生成目录 | 约 20 | 重新生成 | `packages/util/official-bundles/src/catalog.generated.ts`、`src/plugin-manager.ts` |
| 端到端测试 | 约 40 | 随被测包一起删 | `apps/web/tests/*.e2e.ts`、`apps/cli/tests/profiles/**` |
| 生产源代码 | 4 | 改代码 | `packages/api/remotes/src/client/index.ts`（终端面板与插件推荐两条）、`apps/web/src/preview.ts`（预览运行时） |
| 包 manifest 与单测 | 6 | 删除依赖与用例 | `sandbox-local` 与 `sandbox-windows-acl`、`subprocess-local` 与 `win32-process`、`llm-deepseek` 与官方插件清单 |

删除顺序按下表执行。每一步单独提交，仓库在每一步之后都必须构建通过。

| 步骤 | 删除对象 | 非包面同步改动 | 通过门 |
|---|---|---|---|
| 1 桌面壳 | `apps/desktop`、`apps/desktop-host`、`apps/desktop-publisher`、`host/authentication-desktop`、`host/directory-picker-native`、`host/open-in-app`、`client/ui-directory-picker-native`、`client/ui-open-in-app`（8 个） | `package.json` 的 24 条 desktop 脚本、`.github` 的桌面工作流、`apps/desktop/packaging`、网站导航、`docs/user/guide` 的桌面页 | `gen-tsconfig-paths` 与 `verify-tsconfig-paths`、`build`、`hygiene`、`doc-sync` |
| 2 自动化接口 | `acp/acp`、`bundle/acp-app`、`subagent/subagent-acp`、`subagent/subagent-dsh-sdk`、SDK 三包、两个 SDK bundle（4 个，另加未定的 5 个与 Python 两包） | `official-bundles` 的 `acp`、`sdk`、`sdk-minimal` 三个模板；`apps/cli` 的 profile 名表；`snapshots/acp`、`snapshots/sdk`；`scripts/build-exe-for-python-sdk*`；`python/` 打包与 `pytest.ini` | 同步骤 1，另加 `test:snapshot` |
| 3 连接器与 IM | `connector/*` 9 个、`experimental/im`、`im-bundle`、`im-session-commands`、`client-ui-connectors`、`vendor/im/*` 5 个、`vendor/element`（19 个） | `base` 补丁里 `cli-account`、`upstream-skills` 两行；`CONNECTOR_BUNDLES` 与生成目录；`apps/web/tests/*-connection.e2e.ts` | 同步骤 1 |
| 4 实验能力 | `cua*`、`computer-use`、语音与朗读、`liveshare`、`forge*`、`inspector*`、`timeline`、`ralph`、`worktree`、`hooks-*`、`environment*`、`translator`、`read-aloud*`、`deepseek-chat-import`、`auto-review`、`badge-skill*`、`cot-translation*`、`client-ui-stats`、`frame-forwarding*`、`session-titles*`、`llm-mock`、`webworker-*`（71 个） | `OPTIONAL_BUNDLES`、`ON_DEMAND_BUNDLES` 与生成目录；`apps/web/src/preview.ts` 与 `build:preview`；`cordis-client-runner` 的槽目录；约 25 个 Web e2e | 同步骤 1 |
| 5 平台旁支 | `ssh/*` 5 个、`subprocess/win32-process`、`sandbox/sandbox-windows-acl`、`shell/pwsh*` 与 `tool-pwsh*`、`terminal/*` 与终端界面、`tool-bash-persistent`、`lsp/*`、`storage-sqlite`、`tmux-context`、`harness-dev-context`（25 个） | `base` 与 `preset` 里的 pwsh、终端、持久 shell 行；`scripts/build-exe-for-ssh-helper`、`check:windows-wine` 与 Windows 工作流；`subprocess-local`、`sandbox-local` 的条件分支 | 同步骤 1，另加 `verify-no-bare-dispatcher` |
| 6 推荐与自省 | `creation-recommendations`、`plugin-recommendations`、`client/ui-creation-recommendations`、`client/ui-plugin-recommendations`、`client/ui-entry-customization`、`client/ui-account-notifications`、`tool-cordis`、`ui-cordis`、`plugin-package-inventory-deepseek`（9 个） | `api/remotes` 两条导出；`web-app` 补丁行与生成目录；`base` 清单行 | 同步骤 1 |
| 7 遥测与反馈（可选） | 未定清单第三组 9 个 | 13 个客户端包的调用点、`base` 与 `web-app` 行、`api-remotes` | 同步骤 1 |
| 8 品牌化 | 不删单元，改保留面 | 见下节品牌面清点 | `doc-sync`、`test:docs`、`build`、`test:snapshot` |

第 5 步之后 `dsh` 不再支持 Windows 与 SSH 执行，这符合 PRD 假设 A2；代价是这几处只能从 git 历史取回，而本项目不同步上游，历史就是唯一来源（PRD 6.1）。

## 非包面清单

删除任何一组单元都会牵动下面这些位置。它们不是包，但漏掉任何一个，`build` 或 `hygiene` 会直接红。

| 位置 | 内容 | 处置 |
|---|---|---|
| `pnpm-workspace.yaml` | 目录 glob（`packages/*/*`、`apps/*`、`vendor/*` 等） | glob 删除后自动生效；只服务于已删单元的 `minimumReleaseAgeExclude` 条目需一并删除。步骤 ④ 删除了七条 `@trycua/cua-driver*@0.28.0` 与 `@browserbasehq/stagehand@4.4.0` |
| `pnpm-lock.yaml` | 依赖闭包 | 每次删除后 `pnpm install` 重生成 |
| `tsconfig.base.json` | 约 500 行生成的包别名 | `gen-tsconfig-paths` 重生成，`verify-tsconfig-paths` 守卫 |
| `packages/bundle/*` 与 preset | base 101 行、web-app 115 行、4 个 preset | 删除对应行 |
| `packages/util/official-bundles` | 5 个模板、4 张 bundle 表与 2 个生成目录 | 删条目并重新生成 |
| `apps/cli` | profile 名表、命令表、`bin` | 删条目 |
| `.github/workflows` | 36 个工作流，含 Windows、桌面、Python SDK、发布 | 删工作流与其矩阵条目 |
| `scripts/` | 513 个文件：构建、发布、守卫、生成器 | 随单元删生成器与守卫；`release/families.ts` 按目录 glob 自动收缩 |
| `lefthook.yml`、`Makefile` | 本地钩子与常用命令 | 删指向已删目标的条目 |
| `snapshots/` | `session` 1,472 个、`web` 447 个、`sdk` 325 个、`acp` 66 个 | `session` 与 `web` 保留；`acp`、`sdk` 随步骤 2 删除 |
| `benchmarks/` | 10 套性能门、53 个文件 | 保留，覆盖保留包 |
| `native/` | `system` 原生 addon、79 个文件 | 保留，`sandbox` 与 SQLite 后端依赖 |
| `docs/` 与 `.agents/notes/` | 1,485 与 4,384 个文件 | 随步骤同步裁剪；删除包时其 README 与子系统页一并删除，`doc-sync` 会指出 |

## 品牌面清点

保留面的品牌改造量（供下一步估算），口径是保留单元内的非测试源码与 manifest：

| 类别 | 计数 | 代表位置 | AG-37 要求 |
|---|---|---|---|
| `@deepseek-ai/*` 作用域引用 | 2,563 个文件、7,112 处 | 所有保留包的 import 与 manifest | (f) 解析侧为 `@deepseek-ai/dsh-*` 与 `@deepseek-ai/cordis` 保留别名条目 |
| 包名 | 293 个保留包全为 `@deepseek-ai/dsh-*`，其中短名含 `deepseek` 的 8 个 | `packages/account/deepseek-*`、`packages/llm/*deepseek*`、`packages/web/*deepseek*` | 包名可改，别名条目保证旧名可用 |
| `dsh.*` 清单键 | 110 个 `package.json` | bundle 与插件 manifest | (b) 同时读 `dsh.*` 与 `agileclaw.*` |
| `DSH_HOME` | 保留面源码 67 处；全仓 505 个文件 1,303 处 | `packages/util/home-paths` | (e) `DSH_HOME` 作为新主目录变量的别名 |
| `engines.dsh` | 仓库内 0 个 manifest 声明；86 个文件 219 处为文档示例 | `docs/user/develop/basic/publish.md` | (c) 同时读 `engines.dsh` 与 `engines.agileclaw` |
| `agc` 命令 | `apps/cli` 的 `bin.agc`，`bin.dsh` 为别名 | `apps/cli/package.json` | (d) 主命令 `agc`；`dsh` 作为别名保留 |
| 产品文案 | 保留面源码 146 处 `DeepSeek Harness`；86 个 locale 文件 142 处 `DeepSeek` | `packages/client/ui-brand-official`、各包 `locale/*.json` | 无要求，全部要改 |
| 主目录与安装位 | 默认目录 `.dsh` | `packages/util/home-paths` | (e) 新目录 `~/.agileclaw`，旧名保留为别名 |
| 图标与视觉资产 | `client/ui-brand-official`（481 行）与 `apps/web/public` | 控制台品牌位 | 无要求，全部要改 |

## 主要风险

1. 兼容层 (f) 未经验证：模块解析别名与 pnpm overrides 哪一条在实机成立，要装一个社区插件才知道（PRD 4 节已写明，兜底是被接入插件打一行补丁）。
2. Later 能力组保留（附录 A）与"最小骨干"目标有张力：整体裁剪要改 6 处保留包源码，属于第二阶段工作。
3. 第 5 步永久放弃 Windows 与 SSH 执行；本项目不同步上游，取回只能靠 git 历史。
4. 跳步执行会让生成器与清单短暂不一致（`tsconfig` 别名、bundle 目录、CLI 表），`build:check` 会红；每步必须跑完整门。
5. 遥测与反馈保留代码时，DeepSeek 端点字符串仍在；品牌化阶段要逐点核对并默认关闭（A12）。
6. "引用者"是文本匹配的上界，含义是"出现过这个包名"，不等于运行时依赖；总表用它排序阅读优先级，落地前以 `pnpm run verify-package-dependencies` 与构建结果为准。

## 附录 A：Later 但保留的能力组

以下五组功能在 PRD 里是 Later，但它们已经挂在默认 web profile 上，且被保留包源码引用，删除不是删行而是改代码。本文判为保留，整体裁剪留作第二阶段：

| 能力组 | 单元数 | 被谁引用 | 整体裁剪要改的地方 |
|---|---|---|---|
| 目标（AG-27） | 4 | `schedule`、`client-ui-conversation`、`api-remotes`、`web-frontend` | 5 处源码与 `base`、`preset` 行 |
| 计划模式（AG-27） | 1 | `commands`、`client-ui-commands`、`client-ui-conversation`、`web-app` | 4 处源码 |
| 待办（AG-27） | 1 | `session-query`、`app-boot`、`api-session-controller`、`client-ui-conversation` | 4 处源码 |
| 团队（AG-26） | 2 | `tool-subagent-control`、`api-remotes`、`web-frontend` | 3 处源码 |
| 工作流与 PTC（AG-26） | 5 | `tool-workflow`、`client-ui-workflow-run`、`agent-tool-presentation`、5 个客户端包 | 7 处源码 |

## 附注：清点方法

- 单元：`git ls-files` 枚举 `packages/*/*/package.json`、`vendor/**`、`apps/*/package.json`，排除测试 fixture。
- 生产行数：单元目录下 `.ts/.tsx/.js/.mjs/.css` 的行数，排除 `tests/`、`fixtures/`、`*.spec.*`、`*.d.ts`、`lib/`、`dist/`。
- 引用者：同一棵树上，除自身目录外出现该包名的单元数，文件类型限 `.ts/.tsx/.js/.json/.yml`。
- bundle 归属：解析 `packages/bundle/*/cordis.patch.yml`、`web-app/presets/*.patch.yml` 与 `official-bundles/src/bundles.ts` 中登记的包名。
- 本轮只读：没有删除任何文件，`git status --porcelain` 为空。
## 执行状态（M14）

第 5 节依赖闭包与删除顺序的步骤 ①②③ 已于 2026-11-30 在分支 `feat/trim-a-remove-desktop-shell-automation-i` 上执行，每步一个提交。每一步都以 `pnpm install`、`build:artifacts`、`build:check`、`lint`、`hygiene` 与 `doc-sync` 收尾；每个提交上仓库都能构建。

| 步骤 | 提交 | 单元 | 生产行数 | 门禁 |
|---|---|---|---|---|
| ① 桌面壳 | `chore(trim): remove desktop shell` | 8 | 32,050 | 除下方既有的 vendor-rescope 残留外全部通过 |
| ② 自动化接口 | `chore(trim): remove automation interfaces` | 9 个包／应用单元，外加 `python/` 与 `website/` | 包内 7,403 行；两棵树整体删除 | 除下方沙箱化的 PTC 回放外全部通过；`test:snapshot` 亦然 |
| ③ 连接器与 IM | `chore(trim): remove connectors and IM stack` | 19 | 40,550 | 除同一既有 vendor-rescope 残留外全部通过 |

### 步骤 ①：桌面壳（`chore(trim): remove desktop shell`）

| 单元 | 目录 | 生产行数 |
|---|---|---|
| `dsh-desktop` | `apps/desktop` | 24,475 |
| `dsh-desktop-host` | `apps/desktop-host` | 959 |
| `dsh-desktop-publisher` | `apps/desktop-publisher` | 2,278 |
| `dsh-host-authentication-desktop` | `packages/host/authentication-desktop` | 42 |
| `dsh-host-directory-picker-native` | `packages/host/directory-picker-native` | 812 |
| `dsh-host-open-in-app` | `packages/host/open-in-app` | 1,682 |
| `dsh-client-ui-directory-picker-native` | `packages/client/ui-directory-picker-native` | 124 |
| `dsh-client-ui-open-in-app` | `packages/client/ui-open-in-app` | 1,678 |

### 步骤 ②：自动化接口（`chore(trim): remove automation interfaces`）

| 单元 | 目录 | 生产行数 |
|---|---|---|
| `dsh-acp` | `packages/acp/acp` | 1,786 |
| `dsh-acp-app` | `packages/bundle/acp-app` | 48 |
| `dsh-subagent-acp` | `packages/subagent/subagent-acp` | 747 |
| `dsh-subagent-dsh-sdk` | `packages/subagent/subagent-dsh-sdk` | 561 |
| `dsh-sdk-client` | `packages/sdk/client` | 1,438 |
| `dsh-sdk-jsonrpc-server` | `packages/sdk/server` | 1,299 |
| `dsh-sdk-app` | `packages/bundle/sdk-app` | 62 |
| `dsh-sdk-minimal` | `packages/bundle/sdk-minimal` | 9 |
| `dsh-plugin-market-generator` | `apps/plugin-market-generator` | 1,453 |
| Python SDK | `python/` | 整体删除（70 个文件） |
| 文档网站 | `website/` | 整体删除（37 个文件） |

### 步骤 ③：连接器与 IM（`chore(trim): remove connectors and IM stack`）

| 单元 | 目录 | 生产行数 |
|---|---|---|
| `dsh-cli-account` | `packages/connector/cli-account` | 886 |
| `dsh-dingtalk` | `packages/connector/dingtalk` | 1,006 |
| `dsh-feishu` | `packages/connector/feishu` | 981 |
| `dsh-linear` | `packages/connector/linear` | 234 |
| `dsh-notion` | `packages/connector/notion` | 232 |
| `dsh-tencent-docs` | `packages/connector/tencent-docs` | 235 |
| `dsh-tencent-meeting` | `packages/connector/tencent-meeting` | 663 |
| `dsh-upstream-skills` | `packages/connector/upstream-skills` | 514 |
| `dsh-wecom` | `packages/connector/wecom` | 609 |
| `dsh-im` | `packages/experimental/im` | 6,876 |
| `dsh-im-bundle` | `packages/experimental/im-bundle` | 2 |
| `dsh-im-session-commands` | `packages/experimental/im-session-commands` | 600 |
| `dsh-client-ui-connectors` | `packages/experimental/client-ui-connectors` | 3,045 |
| `cordis-plugin-im-core` | `vendor/im/core` | 6,774 |
| `cordis-plugin-im-adapter-lark` | `vendor/im/adapter-lark` | 11,149 |
| `cordis-plugin-im-adapter-qq` | `vendor/im/adapter-qq` | 4,531 |
| `satori-element` | `vendor/im/element` | 1,279 |
| `cordis-plugin-im-markdown` | `vendor/im/markdown` | 500 |
| `cordis-element` | `vendor/element` | 434 |

### 与原计划的偏差

- **`packages/sdk/protocol` 在本步保留。** `packages/subagent/subagent-codex`（本次任务不删除的丢弃单元）引用它的按行传输，删掉协议包会让仍在交付的包无法构建。该包仍留在 workspace 中，只是不再作为任何 SDK 应用的一部分发布；第 ⑥ 步随该消费方一并删除。
- **`scripts/build-exe-for-python-sdk-staging.ts` 与 `scripts/verify-runtime-closure.ts` 保留。** 第 ② 步把 `scripts/build-exe-for-python-sdk*` 列为删除对象，但 `build-exe-for-ssh-helper.ts` 从前者导入暂存助手（`materializeStagedLinks`、`deduplicateStagedWorkspacePackages`），从后者导入闭包检查器，因此两者随第 ⑤ 步的 SSH-helper 构建处理。
- **review-ownership 的 Python 测试迁到独立的 PR 工作流。** `ci-python.yml` 是唯一在每次 PR 中运行 `.github/review-ownership` 的 `unittest` 套件的作业，因此第 ② 步之后，保留的审批与 blame 评分测试不再运行。`.github/workflows/review-ownership.yml` 在 `pull_request` 上恢复该步骤；`weighted-approval.yml` 无法承载它，因为它按设计在 `pull_request_target` 上检出默认分支。
- **`host/directory-picker-auto` 只挂载浏览后端对。** 原生后端已删除，因此选择器的判定、探测及其测试一并移除。
- **`scripts/cua-helper` 及其两个工作流已删除。** 它们引用已删除的桌面打包工具箱。这让 `packages/experimental/cua-macos` 在步骤 ④ 删除该包之前失去随附 helper：暂存脚本不再把已签名 helper 复制进包内，`release:publish` 不再校验 `dsh-cua-macos` tarball 中的 helper，仍在交付的包在缺少 helper 时由 `src/native-build.ts` 抛出错误。
- **被删行为的测试与 fixture 随主体一起删除：** `frame-forwarding` 的桌面桥 e2e、桌面与连接器 Web e2e、ACP 与 SDK 快照适配器、七个连接器会话场景，以及断言已删工作流与包的 SDK/ACP/Python 规格。
- **新增两份持久化类型变更记录：** `2026-11-30-sdk-source-removal` 与 `2026-11-30-im-source-removal`，均为 `same-version`，因为被删单元向 `MessageSourceMap` 贡献了消息来源变体。
- **共归档 26 份 Agent Note，而不是删除。** 本轮返工新归档 7 份——步骤 ① 当初直接删除的 electron 桌面打包决策，以及仍把已删表面描述为现状的 SDK 运行时分发、ACP 仅自动化协议、安装 wheel CI、Windows Python 运行时 CI、锁定 Python 运行时部署与 SDK 原生提问记录——与三步中已归档的 9 份桌面壳与 10 份 IM/连接器记录合计。指向它们的外链已改指归档路径。
- **`packages/extensions/plugin-recommendations` 仍出现已删连接器 bundle 名。** 它是步骤 ⑥ 的丢弃单元，编译可通过，但连接器目录现已为空；本轮删除了其连接器专用测试并更新了其余目录快照。
- **vendor-rescope 门禁在 master 上同样是红的。** `rescope-vendor:check` 报告五处残留（本文、其英文对侧、一份升级指南与一个 apps/web 测试）；把 M14 的工作树 stash 之后该检查同样失败，因此本任务既未造成也未修复它。
- **本容器内无法运行 15 个 `test:snapshot` 回放。** 它们请求 `workspace-write` 沙箱，而 bubblewrap 在此环境无法创建 user namespace；其余回放全部通过。

### 新的总量

| 计数 | 删除前 | 删除后 |
|---|---|---|
| `packages/*/*` 包 | 419 | 393 |
| `vendor/*` 包 | 17 | 11 |
| `apps/*` 应用 | 6 | 2 |

## 执行状态（M15，步骤 ④）

步骤 ④「实验能力」于 2026-12-01 在分支 `feat/trim-b-remove-experimental-packages-per` 上执行，一个提交。步骤 ③ 已删除的 `im`、`im-bundle`、`im-session-commands` 与 `client-ui-connectors` 不在本步重复计数：`packages/experimental` 79 个单元中，步骤 ③ 删除 4 个、本步删除 68 个，保留 7 个（`browser-use-playwright-mcp`、`browser-use-runtime`、`client-ui-sidechat`、`plugin-market-bundle`、`session-search`、`tool-session-query`、`webhook`）。

| 步骤 | 提交 | 单元 | 生产行数 | 门禁 |
|---|---|---|---|---|
| ④ 实验能力 | `chore(trim): remove experimental packages (step 4)` | 68 个实验包，外加 `packages/computer-use/computer-use` | 165,538 | 见下方门禁记录 |

### 步骤 ④：实验能力

| Unit | Directory | Production lines |
|---|---|---|
| `dsh-experimental-api-speech-to-text` | `packages/experimental/api-speech-to-text` | 140 |
| `dsh-experimental-auto-review` | `packages/experimental/auto-review` | 876 |
| `dsh-experimental-badge-skill-bundle` | `packages/experimental/badge-skill-bundle` | 2 |
| `dsh-experimental-browser-use-chrome-devtools-mcp` | `packages/experimental/browser-use-chrome-devtools-mcp` | 43 |
| `dsh-experimental-browser-use-stagehand-native` | `packages/experimental/browser-use-stagehand-native` | 752 |
| `dsh-experimental-claude-code-mods` | `packages/experimental/claude-code-mods` | 4209 |
| `dsh-experimental-client-ui-claude-code-mods` | `packages/experimental/client-ui-claude-code-mods` | 468 |
| `dsh-experimental-client-ui-cot-translation` | `packages/experimental/client-ui-cot-translation` | 783 |
| `dsh-experimental-client-ui-forge` | `packages/experimental/client-ui-forge` | 34310 |
| `dsh-client-ui-office-frame-forwarding` | `packages/experimental/client-ui-office-frame-forwarding` | 5245 |
| `dsh-client-ui-read-aloud` | `packages/experimental/client-ui-read-aloud` | 1230 |
| `dsh-experimental-client-ui-stats` | `packages/experimental/client-ui-stats` | 7522 |
| `dsh-experimental-client-ui-voice-input` | `packages/experimental/client-ui-voice-input` | 2236 |
| `dsh-experimental-computer-use-cua-driver-mcp` | `packages/experimental/computer-use-cua-driver-mcp` | 72 |
| `dsh-experimental-computer-use-cua-driver-native` | `packages/experimental/computer-use-cua-driver-native` | 183 |
| `dsh-experimental-cot-translation-bundle` | `packages/experimental/cot-translation-bundle` | 5 |
| `dsh-cua` | `packages/experimental/cua` | 4636 |
| `dsh-cua-bundle` | `packages/experimental/cua-bundle` | 2 |
| `dsh-cua-macos` | `packages/experimental/cua-macos` | 857 |
| `dsh-cua-mcp` | `packages/experimental/cua-mcp` | 586 |
| `dsh-cua-windows` | `packages/experimental/cua-windows` | 783 |
| `dsh-deepseek-chat-import` | `packages/experimental/deepseek-chat-import` | 3091 |
| `dsh-environment` | `packages/experimental/environment` | 2160 |
| `dsh-environment-local` | `packages/experimental/environment-local` | 91 |
| `dsh-environment-ssh` | `packages/experimental/environment-ssh` | 670 |
| `dsh-environment-ssh-config` | `packages/experimental/environment-ssh-config` | 379 |
| `dsh-experimental-forge` | `packages/experimental/forge` | 2160 |
| `dsh-experimental-forge-bundle` | `packages/experimental/forge-bundle` | 5 |
| `dsh-experimental-forge-github` | `packages/experimental/forge-github` | 3574 |
| `dsh-forge-gitlab` | `packages/experimental/forge-gitlab` | 3853 |
| `dsh-experimental-forge-session` | `packages/experimental/forge-session` | 1354 |
| `dsh-frame-forwarding` | `packages/experimental/frame-forwarding` | 2471 |
| `dsh-hook-protocol` | `packages/experimental/hook-protocol` | 759 |
| `dsh-hooks-claude-code` | `packages/experimental/hooks-claude-code` | 492 |
| `dsh-hooks-codex` | `packages/experimental/hooks-codex` | 418 |
| `dsh-experimental-inspector` | `packages/experimental/inspector` | 16733 |
| `dsh-experimental-inspector-profile` | `packages/experimental/inspector-profile` | 3 |
| `dsh-experimental-liveshare` | `packages/experimental/liveshare` | 21601 |
| `dsh-experimental-liveshare-protocol` | `packages/experimental/liveshare-protocol` | 1197 |
| `dsh-llm-mock` | `packages/experimental/llm-mock` | 56 |
| `dsh-office-frame-forwarding-bundle` | `packages/experimental/office-frame-forwarding-bundle` | 2 |
| `dsh-experimental-ralph-bundle` | `packages/experimental/ralph-bundle` | 2 |
| `dsh-read-aloud` | `packages/experimental/read-aloud` | 636 |
| `dsh-read-aloud-bundle` | `packages/experimental/read-aloud-bundle` | 5 |
| `dsh-sandbox-policy-git` | `packages/experimental/sandbox-policy-git` | 221 |
| `dsh-experimental-session-inspector` | `packages/experimental/session-inspector` | 3397 |
| `dsh-session-title-all-prompts-llm` | `packages/experimental/session-title-all-prompts-llm` | 175 |
| `dsh-experimental-session-titles-bundle` | `packages/experimental/session-titles-bundle` | 2 |
| `dsh-skill-badge` | `packages/experimental/skill-badge` | 60 |
| `dsh-experimental-speech-to-text` | `packages/experimental/speech-to-text` | 471 |
| `dsh-speech-to-text-deepseek` | `packages/experimental/speech-to-text-deepseek` | 375 |
| `dsh-experimental-speech-to-text-sensevoice` | `packages/experimental/speech-to-text-sensevoice` | 925 |
| `dsh-experimental-subagent-oar` | `packages/experimental/subagent-oar` | 471 |
| `dsh-experimental-terminal-bundle` | `packages/experimental/terminal-bundle` | 2 |
| `dsh-terminal-panel` | `packages/experimental/terminal-panel` | 755 |
| `dsh-text-to-speech` | `packages/experimental/text-to-speech` | 340 |
| `dsh-text-to-speech-deepseek` | `packages/experimental/text-to-speech-deepseek` | 340 |
| `dsh-timeline` | `packages/experimental/timeline` | 10927 |
| `dsh-tool-ralph` | `packages/experimental/tool-ralph` | 525 |
| `dsh-experimental-tool-subagent-oar` | `packages/experimental/tool-subagent-oar` | 103 |
| `dsh-tool-terminal` | `packages/experimental/tool-terminal` | 623 |
| `dsh-experimental-tool-worktree` | `packages/experimental/tool-worktree` | 86 |
| `dsh-experimental-translator` | `packages/experimental/translator` | 825 |
| `dsh-experimental-voice-input-bundle` | `packages/experimental/voice-input-bundle` | 5 |
| `dsh-webhook-github` | `packages/experimental/webhook-github` | 353 |
| `dsh-experimental-webworker-packer` | `packages/experimental/webworker-packer` | 1490 |
| `dsh-experimental-webworker-runtime` | `packages/experimental/webworker-runtime` | 14905 |
| `dsh-experimental-worktree` | `packages/experimental/worktree` | 1445 |

`packages/computer-use/computer-use`（65 行）随本步删除：它在步骤 ④ 清单内，且删除后没有任何保留单元引用它，因此整个 `packages/computer-use` 组目录一并退出。

### 步骤 ④ 的非包面改动

- `packages/util/official-bundles`：`OPTIONAL_BUNDLES` 只保留 `session-search` 与 `plugin-market-bundle`；`EXTENSION_BUNDLES`、`MORE_BUNDLES`、`EXPERIMENTAL_BUNDLES`、`HIDDEN_BUNDLES` 删去已删单元，`DESKTOP_ONLY_BUNDLES` 随其唯一成员 `office-frame-forwarding-bundle` 一并移除，客户端插件页同步去掉 Desktop 判定。
- `tsconfig.host.json`、`tsconfig.client.json`、`apps/web/tsconfig.json`、`tsconfig.base.json` 的项目引用与别名由 `gen-tsconfig-paths` 重生成或手工删行。
- `apps/web`：删除 `src/preview.ts`、`build:preview` 脚本、Vite 的 preview 页与 bootstrap 输入；删除 `.github/workflows/build-preview-cloudflare.yml` 与 `scripts/snapshot-diff-page.ts` 及其测试。
- 生成器：`gen-tool-catalog`、`gen-doc-graphs`、`gen-cordis-catalog`、`gen-third-party-notices`、`gen-official-bundle-catalog`、`gen-config-catalog`、`gen-persistence-catalog`、`gen-module-graph`、`gen-client-catalog` 与 `gen-tsconfig-paths` 的清单删条目后重新生成；`docs/config-catalog`、`tool-catalog`、`capability-seams`、`persistence-catalog`、`module-graph`、`experimental-persistence-catalog`、`THIRD_PARTY_NOTICES.md` 由生成器或手工同步。`gen-dependency-catalog` 也重跑过，但该目录记录的是已发布 npm 解析结果，删除工作区包不改变它，因此 `docs/dependency-catalog.json` 无 diff。
- 测试与 fixture：删除约 40 个 Web 端到端用例与其 fixture（CUA、Forge、Timeline、Inspector、语音、朗读、Auto-review、worktree、chat-import、badge），并把仍在使用的用例改用保留单元（例如 `client-isolation` 改用 `ui-goal`、`plugin-config` 改用 `plugin-market-bundle`、`optional-bundle-transitions` 只留 `session-search`）。两个 CLI 本地期望用例另行处理：`apps/cli/tests/dsh-badge.expected.e2e.ts` 随 badge fixture 一起删除，`apps/cli/tests/profiles/headless/tests/headless.expected.e2e.ts` 删去 6 个 Auto 用例与 `auto-review`／`auto-shutdown` fixture（未知 `auto` preset 仍由保留用例拒绝），因此 `pnpm run test:expected` 不再运行已删表面的测试。
- 快照：删除 42 个以已删单元为主题的 `snapshots/session/*` 目录（单元场景、15 个 hook 场景、`packed-chunks`、`ptc-script-retained`）与 7 个 `snapshots/web/*` 目录（含 `plugin-recommendations`）；`text-turn` 只删去两条 hook 行。v0 的 packed-row 覆盖改由真实录制的 `subagent-multi` fixture 承担，其 `packed-row` 声明与 harness 用例一并改指该场景。
- 文档：删除 9 个只描述已删单元的子系统页（`claude-code-mods`、`computer-use`、`environment`、`forge`、`liveshare`、`read-aloud`、`translation`、`voice-input`、`worktrees`）；升级指南保留为历史记录，只修复断链。
- Agent Note：本步归档 35 份三件套（CUA、Forge、环境、Auto-review、worktree、Inspector、终端面板、Liveshare、chat-import、webworker、签名身份等），删除 1 份已被删除能力独占的提案；`dsh-cua-macos-signing` 技能目录（含 Python 脚本与 `scripts/cua-macos-signing.spec.ts`）随其主题整体删除。

### 步骤 ④ 的偏差与残留

- **`packages/extensions/plugin-recommendations` 的真实路径。** 总表把插件推荐写在 packages/experimental 之下，实际是 `packages/extensions/plugin-recommendations`（客户端半侧 `packages/client/ui-plugin-recommendations`）；两者都在，留待步骤 ⑥。
- **PR 预览工作流整体退出。** `build-preview-cloudflare.yml` 的唯一产出是 webworker 预览镜像，随 `webworker-*` 一起删除；它重复执行的 `pnpm run build` 聚合检查仍由 `ci.yml` 的 `check:ci:build` 覆盖。
- **`HOST_BUNDLED_DEPENDENCIES` 现为空表。** 该表的最后一个条目属于 `subagent-oar`；机制保留，等下一个需要披露内嵌依赖的包使用。
- **浏览器 lane 的 goldens 已描述保留的 bundle。** 第 1 轮把 `additional-locales`（5）、`japanese-plugin-metadata`（1）、`plugin-config`（1）与 `plugin-manager`（4：`manager`、`refresh`、`icons`、`live-enabled`）改指 `plugin-market-bundle`／`session-search` 后，本步刷新其提交的 goldens：每处 diff 都是已删卡片文案的替换或已删卡片的移除（`cards: 13` → `8`），内联的 More 列表期望现在包含 `plugin-market-bundle`。四个文件回放 38/38 通过；其余 7 个修改过的 Web 用例回放后只剩本容器的 3 个环境失败（两个 WebKit 用例与一个沙箱后端用例）。对 golden 目录的扫描已无任何已删包名或目录。
- **期望输出 lane 除容器限制外全绿。** `pnpm run test:expected` 运行 21 个文件／134 个用例：131 通过，剩余 3 个是环境失败（两个 headless 沙箱后端用例与 keyless 的 Agent Team workflow），不是已删表面的测试。评审所在提交上的 8 个 `web-failure-matrix` 超时属 M14 遗留——`app-boot` 已不把 `acp` 列为必需启动项——改为指向必需的 `headless-runner` 条目后修复。
- **`access-confirmation` 失去 aria goldens 与保留表面断言。** 删除 `apps/web/tests/access-confirmation.e2e.ts` 的 Auto 部分时一并删除了 `expected/access-confirmation/`——标准访问模式选择器的菜单宽度、触发器相对位置与斜杠选择器宽度断言。保留用例只检查三个标签，因此这部分布局覆盖记为覆盖缺口，而不是某个已删单元的测试。
- **Auto 的关停／恢复覆盖消失。** 删除 `headless.expected.e2e.ts` 的 6 个 Auto 用例后，唯一覆盖「跨关停持久 `auto` 权限预设、缺少集成时拒绝恢复、按调用方归属恢复被拒绝的 Auto 调用」的测试随之消失；该预设本身已不存在，行为随包删除。
- **`plugin-recommendations` 的 Web e2e 提前失去覆盖。** `apps/web/tests/plugin-recommendations.e2e.ts` 与 `snapshots/web/plugin-recommendations` 随本步删除：它验证的是保留的 action-card UI，但录制的模型输出点名了已删的 voice-input bundle，重录需要密钥；该单元本身是步骤 ⑥ 的丢弃对象。
- **`comparesLog` 场景覆盖减少一处。** `packages/test-support/session-snapshot/tests/suite.spec.ts` 原本唯一带 `comparesLog: true` 的 `blocked-log` 场景依赖 `hook/result` 事件，随 hook 包删除；该刷新路径现无场景覆盖，记录为覆盖缺口。
- **`snapshots/web/creation-recommendations` 的录制会话仍提到已删包名。** 它是步骤 ⑥ 单元的 fixture，录制文本不在本步重录（需要密钥）；README 与生成目录已无引用。
- **`docs/upgrade-guide/**` 的历史正文保留。** 指向已删包的链接改为纯文本，指南本身作为历史记录留下。

### 步骤 ④ 之后的总量

| 计数 | 删除前 | 删除后 |
|---|---|---|
| `packages/*/*` 包 | 393 | 324 |
| `vendor/*` 包 | 11 | 11 |
| `apps/*` 应用 | 2 | 2 |

## 执行状态（M16，步骤 ⑤ 与 ⑥）

步骤 ⑤「平台旁支」与步骤 ⑥「推荐与自省」于 2026-12-01 在分支 `feat/trim-c-remove-platform-side-branches-rec` 上执行，每步一个提交。每一步都以 `pnpm install`（非 frozen，随后以 `--frozen-lockfile` 复验）、`build:artifacts`、`build:check`、`typecheck`、`lint`、`hygiene` 与 `doc-sync` 收尾；`hygiene` 只剩 master 上已存在的 vendor-rescope 五文件残留（`apps/web/tests/input-plugin-extensions.e2e.ts`、本文及其英文对侧、`docs/upgrade-guide/v0.2.3-alpha.2/apply-patch-default-on/guide.{md,zh.md}`），本任务既未造成也未修复它。

| 步骤 | 提交 | 单元 | 生产行数 | 门禁 |
|---|---|---|---|---|
| ⑤ 平台旁支 | `chore(trim): remove platform side branches (step 5)` | 25 个包（另含 `vendor/hmr`） | 23,098 | 除上述既有 vendor-rescope 残留外全部通过 |
| ⑥ 推荐与自省 | `chore(trim): remove recommendation and introspection (step 6)` | 9 | 6,150 | 同步骤 ⑤ |

### 步骤 ⑤：平台旁支

| 单元 | 目录 | 生产行数 |
|---|---|---|
| `dsh-ssh` | `packages/ssh/ssh` | 1,533 |
| `dsh-fs-ssh` | `packages/ssh/fs-ssh` | 136 |
| `dsh-subprocess-ssh` | `packages/ssh/subprocess-ssh` | 345 |
| `dsh-sandbox-ssh` | `packages/ssh/sandbox-ssh` | 33 |
| `dsh-ssh-helper-runtime` | `packages/ssh/ssh-helper-runtime` | 39 |
| `dsh-win32-process` | `packages/subprocess/win32-process` | 1,195 |
| `dsh-sandbox-windows-acl` | `packages/sandbox/sandbox-windows-acl` | 2,210 |
| `dsh-pwsh-local` | `packages/shell/pwsh-local` | 528 |
| `dsh-pwsh-sandbox` | `packages/shell/pwsh-sandbox` | 320 |
| `dsh-tool-pwsh` | `packages/shell/tool-pwsh` | 946 |
| `dsh-tool-pwsh-persistent` | `packages/shell/tool-pwsh-persistent` | 500 |
| `dsh-tool-bash-persistent` | `packages/shell/tool-bash-persistent` | 488 |
| `dsh-terminal` | `packages/terminal/terminal` | 694 |
| `dsh-terminal-bash` | `packages/terminal/terminal-bash` | 1,369 |
| `dsh-lsp` | `packages/lsp/lsp` | 320 |
| `dsh-lsp-stdio` | `packages/lsp/lsp-stdio` | 1,757 |
| `dsh-tool-lsp` | `packages/lsp/tool-lsp` | 439 |
| `dsh-api-terminal-controller` | `packages/api/terminal-controller` | 2,864 |
| `dsh-client-ui-sidebar-terminal` | `packages/client/ui-sidebar-terminal` | 1,040 |
| `dsh-storage-sqlite` | `packages/storage/storage-sqlite` | 516 |
| `dsh-tmux-context` | `packages/context/tmux-context` | 272 |
| `dsh-harness-dev-context` | `packages/context/harness-dev-context` | 173 |
| `dsh-subagent-codex` | `packages/subagent/subagent-codex` | 1,277 |
| `dsh-subagent-claude-code` | `packages/subagent/subagent-claude-code` | 893 |
| `dsh-sdk-protocol` | `packages/sdk/protocol` | 577 |
| `cordis-plugin-hmr` | `vendor/hmr` | 464 |

步骤 ⑤ 的非包面改动：

- 组合与清单：`base` 删去 PowerShell 两行与依赖；`web-app` 删去终端接口与界面、`harness-dev-context` 行与依赖；`presets/minimal` 的常驻 shell 组换成沙箱化 `tool-bash`，其余 preset 删去 `tool-pwsh` 与平台门控；`official-bundles` 的 `ON_DEMAND_BUNDLES` 与生成目录清空（机制保留），`MORE_BUNDLES` 删去两个 subagent 条目。
- CI 与脚本：删除 `ci-windows.yml`、`build-exe-for-ssh-helper.yml`、`publish-ssh-helper.yml`、`wine-windows-gates.sh`、`scripts/ssh-helper/`、`build-exe-for-ssh-helper.ts`、两个 `verify-ssh-helper-*`；`ci-master.yml` 删去 wine、ssh-helper、serial-windows 三个作业、两个 suite 选项与 Windows 基准行；根 `package.json` 删去 `check:windows-wine` 与三个 `check:ci:windows-*`；`run-gates` 与 `.github/AGENTS.md` 同步收缩；`scripts/` 的清单、产品分类、入口导出、工具目录、doc-graph、Cordis 目录与 unknown-cast 基线删条目。
- 子系统源码：`subprocess-local` 删除 Windows Job runner（`windows-job.ts` 及其协议、启动与测试），`runnerStdio` 退回单一 POSIX 形态；`sandbox-local` 删除 Windows ACL 档、写授权、探测与配置钩子；`api/remotes` 删去终端 Remote；`official-bundles`、`plugin-manager` 与相关单测改用合成官方目录条目。
- 测试与快照：删除 `apps/web/tests` 的终端、pwsh、open-in-app-ssh、官方 subagent 安装、Windows shell 等用例与 fixture/golden；`permission-policy-context` 去掉用户终端覆盖，`shortcuts-panels` 的第三页改为 Browser，`seeded-history`、`details-session-lifecycle`、`sidebar-right` 删去终端步骤；删除 5 个 session 快照与 3 个 web 快照；另有三个第 ⑤ 步主题的 session 快照（`windows-acl-skill`、`product-subagent-both`、`headless-credentials`）随第 ⑥ 步提交删除，因此仅第 ⑤ 步的提交并非快照干净；`headless.snapshot.ts` 去掉 pwsh 平台探测；删除 `benchmarks/terminal-io`。
- `harness-dev-context` 之后的 web goldens：该包提供 `harness:source` 与 `app:web-surface` 两段提示词，因此每个回放已记录 Session 的 web 场景都需要重录。已重录并回放通过：`creator-persona`、`plan-review`、`question-composer`、`question-composer-recommended`、`mention-path-presence`、`present-svg`、`standard-dsh-doc`、`deepseek-messages-chat`、`feedback-command`、`steering`、`file-upload-round`、`web-search-round`、`code-language` 与 `session-send-message`。`apps/web/tests/{standard-dsh-doc,agent-preset-selection,shipped-composition}.e2e.ts` 同时删去 `cordis_inspect` 断言。
- 文档：删除 `docs/subsystems/{lsp,ssh,terminal}` 三对页面；`shell`、`storage`、`sandbox`、`skills`、`context`、`api`、`client`、`subagent`、`subprocess`、`base`、`web-app`、CLI reference 与 `docs/testing` 同步改写；生成目录（tool、config、cordis、module graph、persistence、third-party notices、dependency）重新生成；升级指南中的已删包链接改为纯文本；新增 `2026-12-01-platform-side-branch-source-removal` 同一版本持久化变更记录；归档 7 份 Agent Note 三件套。
- 偏差：塔上决定补删了三个未分配到任何步骤的丢弃单元 `dsh-subagent-codex`、`dsh-subagent-claude-code` 与 `packages/sdk/protocol`，以及不再被任何组合引用的 `vendor/hmr`；`dsh-doc` 技能的两个示例包模板不是独立单元，按“被保留技能的一般示例”保留，两行判定改为保留。

### 步骤 ⑥：推荐与自省

| 单元 | 目录 | 生产行数 |
|---|---|---|
| `dsh-creation-recommendations` | `packages/extensions/creation-recommendations` | 558 |
| `dsh-plugin-recommendations` | `packages/extensions/plugin-recommendations` | 468 |
| `dsh-client-ui-creation-recommendations` | `packages/client/ui-creation-recommendations` | 630 |
| `dsh-client-ui-plugin-recommendations` | `packages/client/ui-plugin-recommendations` | 549 |
| `dsh-client-ui-entry-customization` | `packages/client/ui-entry-customization` | 261 |
| `dsh-client-ui-account-notifications` | `packages/client/ui-account-notifications` | 596 |
| `dsh-tool-cordis` | `packages/extensions/tool-cordis` | 72 |
| `dsh-client-ui-cordis` | `packages/extensions/ui-cordis` | 2,783 |
| `dsh-plugin-package-inventory-deepseek` | `packages/llm/plugin-package-inventory-deepseek` | 233 |

步骤 ⑥ 的非包面改动：

- 组合与清单：`web-app` 删去账号通知、Cordis 面板、推荐四行、入口定制四行与依赖；`base` 删去插件包清单行；`presets/standard` 与 `presets/cordis` 删去 `tool-cordis` 行；`api/remotes` 删去插件推荐 Remote；`apps/web` 的 scaffold 与 tsconfig 删去相应用例。
- 测试与快照：删除 `creation-recommendations`、`entry-customization`、`bonus-notice`、`cordis-inspect-subagent`、`cordis-tool-round` 五个 Web 用例及 fixture/golden，删除对应 web 快照；删除三个 `cordis-inspect-*` session 快照、三个调用 `cordis_inspect` 的 `advanced-toolchain*` 快照，以及本次一并删除的三个第 ⑤ 步 session 快照（`windows-acl-skill`、`product-subagent-both`、`headless-credentials`；重录需要密钥，记为覆盖缺口）；`agent-instructions-budget*` 三个场景改为自持系统提示词 sidecar。`apps/cli/tests/web-agent-presets.e2e.ts` 删去推荐技能 `it.each`（两个技能来自已删的 `creation-recommendations`），从 `standard` 精确目录与 `cordis` 工具集中删去 `cordis_inspect`，全局技能目录收窄为 `['office']`，`cordis` preset 的 `tool-skill` 行删去已空的 `excludedSkills` 配置；该文件同时改为固定 `minimal` preset 的沙箱 `bash` 描述，而不是已退出的持久 shell。该 e2e 通道只在有模型密钥时运行，因此没有任何无密钥关卡发现它。
- 生成器与文档：工具目录、doc-graph、Cordis 目录、客户端目录、插件包参考、配置目录与依赖目录重新生成；`extensions`、`client`、`llm`、`web-app` 组页与 `deepseek-llm-api-wire-extensions` 改写；`llm-deepseek` 的请求字段与单测、以及插件管理器的官方目录单测改用合成 fixture。
- Agent Note：归档 `plugin-entry-customization` 与 `connector-recommendations` 两套三件套；更新宿主平面、when-access、客户端配置同步与 DeepSeek 请求扩展四份现行记录。
- 侧栏默认页：终端页是第二个引导入口，删除后文件页成为唯一入口，`defaultSeed` 的“唯一入口直接打开”规则会让每个会话自动打开工作区文件。步骤 ⑥ 关闭该捷径，默认页恒为引导页（Start），并在 `ui-sidebar-right` 的单元测试与 README 中同步。
- 账号通知行：`ui-account-notifications` 是 `ui-settings-account` 所声明的 `settings.launcher.notifications` 子插槽的唯一投稿方，删除后账号入口上方的通知行渲染为空；包 README 记录了这一缺口，原先观察通知轮询的四个 `ui-settings-account` 组合测试改为观察资料与钱包读取。Host 的 `account/getNotifications` Remote 仍然发布，但树内已无客户端使用方。
- Web 验收：`sidebar-right`、`seeded-history`、`details-session-lifecycle`、`shortcuts-panels` 与 `permission-policy-context` 的 goldens 重新录制并回放通过；`seeded-history` 现在会先展开压缩摘要之前的“Load earlier”历史再检查冷日志工具行，并删去已随第 ① 步退出的 open-in-app “Show file location” 断言。

### 步骤 ⑤ 与 ⑥ 之后的残留
- **需要沙箱宿主才能重录的 web 场景。** `approval-composer`、`turn-tail-actions`、`goal-multi-turn-actions`、`changed-files-turn`、`background-job-list`、`standalone-string-editor`、`shipped-composition`、`ptc-round`、`ptc-round-scoped`、`ptc-escalation` 与 `skill-tool-row` 记录的仍是删除前的 Session（含已删的运行时上下文章节），且会执行命令，在本机重录只会记录下缺失的 bubblewrap；`subagent-fork-schedule.snapshot.ts` 另需 Playwright WebKit 浏览器。在有密钥且具备沙箱后端的宿主上执行一次 `DSH_SNAPSHOT=refresh pnpm run test:web:built` 即可收口。

- **第 ⑥ 步之后的自省管线清理。** `cordis_inspect` 工具随 `tool-cordis` 删除，但服务它的部件仍留在树内且已无面向模型的消费方：`packages/extensions/cordis-host-runner/src/inspect-providers.ts`、`packages/extensions/cordis-client-runner/src/client/providers.ts`、仍写着 `cordis_inspect what:"client"` 交付它们的生成物 `slot-catalog.ts` 与 `api-catalog.ts` 头部注释、`packages/api/remotes/src/remote-events.ts` 的 `cordis/inspect-query*` 订阅、`gen-client-catalog` 与 `gen-cordis-inspect-catalog` 生成器及其 `doc-sync` 关卡，以及 `scripts/gen-plugin-packages.ts`、`scripts/verify-package-readme-model-experience.ts`、`scripts/gen-client-catalog.ts` 中的说明文字。这项清理单独进行，因为客户端渲染器仍要展示既有 Session 中记录的 `cordis_inspect` 调用。
- **已删工具的历史调用渲染保留。** `ui-tool` 保留 `pwsh` 变体及其标题键、`cordis_inspect*` 行与按 key 的 `tool.call.toolview` 注册，以及 `terminal_*`／`lsp` 注册与标题键；`ui-conversation` 保留这些行所用的 8 个 `tool.title.pwsh` 文案。已提交的 Session 日志记录了这些调用，包测试套件固定了这段历史渲染行为，因此移除属于另一项独立改动。

### 步骤 ⑤ 与 ⑥ 之后的总量

| 计数 | 删除前 | 删除后 |
|---|---|---|
| `packages/*/*` 包 | 324 | 290 |
| `vendor/*` 包 | 11 | 10 |
| `apps/*` 应用 | 2 | 2 |
| 单元合计 | 337 | 302 |

### 丢弃清单的关闭

步骤 ⑤ 与 ⑥ 之后，第 5 节的 136 个丢弃单元全部执行：134 个删除，`dsh-doc` 技能的两个示例包模板改判保留。另有未定清单中的 `sdk/protocol` 随其唯一引用者 `subagent-codex` 一起删除，其余未定项已在前序步骤中删除或按“保留并默认关闭”处理（遥测组）。执行后的总量是 302 个单元、493,835 行生产代码（762,193 减 267,781 行丢弃单元、577 行 `sdk/protocol`）。第 ⑤ 步永久放弃 Windows 与 SSH 执行，取回只能靠 git 历史。
