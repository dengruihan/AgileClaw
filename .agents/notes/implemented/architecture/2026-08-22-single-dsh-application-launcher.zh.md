# Agent Note: 由一个 `agc` 启动器启动应用 profile

Status: implemented

[English](2026-08-22-single-dsh-application-launcher.md) | 中文

## Problem

AgileClaw 应用进程需要由同一个机制负责组合、插件解析、环境发现、关闭和用户自定义。带完整 `cordis.yml` 的专用应用 bin 会在 profile 启动之外形成第二套生命周期：安装到 profile 的插件无法到达它，行为会与 `dsh-base` 偏离，调用方还需要学习任意进程 argv，而不是产品的组合模型。

较早的 Python SDK 通过四个平台 wheel 包分发原生可执行文件。其打包进程使用同一 profile 启动器，同时保留封闭的 VFS 依赖树、原生伴随文件与 installed-wheel 证据。

## Decision

### 启动范围

所有受支持的 Node 应用都通过 `agc` CLI 与一个具名 profile 启动。随附 profile 为 `web` 和 `headless`，可通过 `agc --profile <name>` 或 `agc <name>` 选择。`plugin` 表示管理命令；同名 profile 必须用 `--profile plugin` 选择。

Vendor CLI、仅用于构建和测试的可执行文件以及进程内直接挂载插件都不属于应用启动清单。包应用 bin 或直接启动包入口的根 demo 都不是可接受的扩展点。

### Profile 应用

`web` 用 `@agileclaw/dsh-base` 组合 `@agileclaw/dsh-web-app`，后者增加浏览器应用；`headless` 用 `@agileclaw/dsh-base` 组合 `@agileclaw/dsh-headless`，后者增加不启动服务器的单次运行器。两者都采用 base 层的模型、工具、持久化、settings、策略和环境行为；`web` 使用 base 的 credentials、authorization 和 account 行，而 `headless` 为单次运行禁用这些交互行并使用启动时凭据。较早的 `@agileclaw/dsh-sdk-app` 与 `@agileclaw/dsh-acp-app` 组合包已不再属于安装内容，因此没有任何随附 profile 启动 SDK 或 ACP 协议应用；[独立 sdk-minimal profile](../../archived/architecture/2026-08-24-standalone-sdk-minimal-profile.md)记录了该已退役的替代方案。

`dsh-base` 组合包在启动器提供 `profileContext` 时以启用状态插入 `hmr` 行，并设置 `root: []`：profile 配置会重载，而源码模块根目录保持按需启用。`web` 继承该 base 行；`headless` 组合包为单次运行禁用该行。需要源码模块替换的 profile 在启动前配置该行的模块根目录；没有 HMR 的组合会在重启时应用变更。

完整 profile 的模型可见工具与持久化默认值来自 `dsh-base`，包括其[默认编辑器选择](../../../../packages/bundle/base/README.zh.md)。可运行快照负责固定已组装的应用输出。

### TypeScript SDK 自定义

TypeScript SDK 客户端运行时不在本仓库交付；其此前的客户端与启动契约见 git 历史。

### Python 运行时

Python SDK 运行时不在本仓库交付；其此前的 wheel 与启动器契约见 git 历史。

### 强制校验

`verify-application-entrypoints` 扫描应用／包 manifest、可执行源码和根 demo 脚本。允许清单对 `agc` 产品 bin、排除的 vendor 范围和测试支持进行分类。未分类的 shebang、新包 bin 或绕过 `apps/cli/src/bin.ts` 的 demo wrapper 都会使 hygiene 与 primary／static CI 聚合失败。

## 既有决策与取代关系

[CLI 参考](../../../../apps/cli/reference/README.zh.md)说明每个 profile 的命令简写；本 Note 继续负责应用组合与生命周期的所有权。

本决策取代 [profile 插件组合包](2026-08-05-profile-plugin-bundles.zh.md) 中的应用启动与包名事实。已归档的 [TypeScript SDK 客户端与 SDK subagent 后端](../../archived/feature/2026-07-27-typescript-sdk-and-sdk-subagent-backend.md)、[移除 SDK 项目工具链](../../archived/simplification/2026-08-11-remove-sdk-project-toolchain.md)和[单文件 Python SDK 运行时分发](../../archived/architecture/2026-07-10-single-file-executable-sdk-runtime-distribution.md) Note 记录此前的客户端、工具链与原生打包设计，属于历史，不是当前权威。

已归档的 [ACP 仅自动化协议](../../archived/simplification/2026-07-23-acp-automation-only-protocol.md) Note 记录该已退役协议的协议格式与交互范围，已归档的 [独立 sdk-minimal profile](../../archived/architecture/2026-08-24-standalone-sdk-minimal-profile.md) Note 记录此前不含 base 的 SDK 组合。[添加包实操手册](../../../../docs/cookbook/adding-a-package.zh.md)负责基于角色的包名。本 Note 保留 launcher 所有权，没有任何活跃 Note 被完全取代，也没有 Note 符合归档条件。

## 考虑过的替代方案

**保留直启 bin，只声明推荐 profile。** 拒绝：只要受支持的可执行文件仍然绕过 profile，文档就无法让 profile 真正负责插件安装、环境加载、关闭和测试。

**保留转发兼容 bin。** 拒绝：转发可执行文件仍然形成另一个公开启动名称与兼容承诺。预发布仓库可以让调用方直接迁移到 profile。

**把调用方提供的完整 Cordis 树放到 profile wrapper 后面。** 拒绝：这只集中 argv，没有集中应用组合。完整 profile 使用 `dsh-base` 加轻量应用组合包，使共享策略只有一个归属。只有当显式清单本身属于产品行为时，才允许仓库自有且有版本的独立组合包，具体见 [sdk-minimal](../../archived/architecture/2026-08-24-standalone-sdk-minimal-profile.md)。

**在 TypeScript 构造函数中接受内联插件或完整 `cordis.yml`。** 拒绝：SDK 会因此成为另一个包安装器和应用组合器。具名 profile 与 patch 文件已通过统一解析模型提供持久与逐次启动自定义。

**只从 `PATH` 解析 `agc`。** 拒绝：普通 Node 进程不一定继承项目本地 `.bin` 路径。同版本包依赖可以提供确定的运行时。

**在 `dsh-base` 中启用源码模块 HMR，再由不安全的 profile 逐一禁用。** 拒绝：共享 base 同样承载自定义 profile；默认启用会要求每个新应用都记得退出源码模块替换。随附的 base 只以 `root: []` 启用 `hmr`，保留配置监视，并让源码模块根目录成为需要的 profile 显式添加的能力。

**热重载协议 profile。** 拒绝：替换协议服务器或其依赖可能破坏待处理协议帧与 SDK 自有 agent。进程重启是 SDK 与 ACP 配置变更的采用边界。

**不做独立打包证明就把 Python 可执行文件迁移到 profile。** 拒绝：原生 VFS 闭包、四个平台 wheel 包、profile 资源、ripgrep 与 spawn-helper 伴随文件和干净安装行为都需要自己的迁移证据。

## 验证

- 组合包配置测试钉住 `dsh-base` 的 `hmr` 行为空模块根目录；HMR 套件覆盖 profile 配置监视与模块重载。
- 聚焦单元套件覆盖 profile 启动解析、profile 初始化和配置重载。
- 真实 API 配置默认文件并行度为 4，并可由 `DSH_E2E_MAX_WORKERS` 覆盖；一个 profile e2e 文件可能拥有多个完整 `agc` 子进程树，因此有界池用于控制该资源。
- `verify-application-entrypoints` 包含包 bin、可执行源码、直启包的 demo wrapper 与未分类 demo 等非法 fixture（测试前置数据）。

## 影响

- 用户通过具名 profile 与有序 patch 更改应用的插件组合，使用与其他所有 AgileClaw 应用相同的安装与解析模型。
- profile 通过 base 的 `hmr` 行获得配置重载，并通过添加模块根目录按需启用源码模块替换。
- `web` 与 `headless` 共享 base 的模型、工具、持久化与策略行；`web` 额外运行 `headless` 禁用的交互式 credentials、authorization 与 account 行，快照会呈现这些刻意采用的组装差异。
