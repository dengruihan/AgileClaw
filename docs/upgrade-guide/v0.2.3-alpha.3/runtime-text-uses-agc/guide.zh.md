---
kind: upgrade-guide
description: "启动器与 Host 打印的所有诊断现在使用主命令 agc，而不是别名 dsh；插件兼容性警告也改为点名 AgileClaw。"
---
# 运行时文本使用 `agc` 命令名

[English](guide.md) | 中文

## 变更

启动器与 Host 打印的每条诊断现在都点名 `agc`，而不是别名 `dsh`。Headless 运行写 `agc:`：推理标题为 `agc: reasoning:`，失败的轮次为 `agc: <code>: <message>`，直接驱动失败为 `agc: <message>`。启动器在启动失败、查找不存在的 profile、跳过 profile bundle 时写 `agc:`；插件命令为其自身的失败与警告写 `agc:`；无效的 profile 名无论由哪条命令触发，都报告 `agc: invalid profile name "<name>"`。Web 界面发布 `agc web: <url>`；其明文 HTTP 警告、打开浏览器的提示、打开浏览器失败的诊断以及未认证浏览器的响应都使用 `agc web`。帮助输出与用法错误中的示例显示为 `agc --profile ...`。

Host 进程内的服务同样写 `agc:`。Profile bundle 解析报告 `agc: cannot resolve profile bundle ... from the AgileClaw installation ...`；兼容性准入报告 `agc: disabling profile plugin ...`；包操作对安装被拒、pnpm 超时与输出被截断、陈旧的运行记录以及 profile 初始化写 `agc:` 行；诊断投递失败时记录 `agc plugin-manager: operation diagnostic delivery failed`；HMR 与配置编辑器在重载和读取失败时传入 `agc`。插件兼容性警告点名 AgileClaw 及其运行时，保留插件名、版本、未满足的要求和豁免状态，并提示用户重试安装或重启 `agc`。新 profile 的根注释为 `# agc profile root`，其 `cordis.patch.yml` 头部为 `# Your patch layer for this agc profile`。

本次变更只改动文本。`dsh` 仍作为 `agc` 的别名安装，行为完全相同，但它现在也打印这些 `agc` 文本。JSON 运行事件、会话数据、配置键、环境变量、manifest 键和 profile id 不依赖命令名。

## 迁移

1. 把所有匹配 `dsh:` 的解析器和日志过滤器改为匹配 `agc:`：headless stderr 与启动器写出的行（部分形式为 `Error: agc: ...`）、profile bundle 解析与兼容性拒绝、包操作输出、HMR 与配置编辑器失败，以及无效 profile 名的行。Web 启动行把 `dsh web: ` 换成 `agc web: `。监管进程只需要 `agc` 的形式；只有消费上一版本的输出时才需要同时匹配两种前缀。
2. 更新插件兼容性警告的匹配逻辑：它现在写 `incompatible with AgileClaw <version>`，点名 AgileClaw 运行时，并提示用户重试安装或重启 `agc`。插件名、版本、要求与豁免事实保持不变。
3. 既有集成暂时无法修改时，可以继续调用 `dsh`；它仍可运行，并在这些界面同样打印 `agc` 前缀。新脚本和 service 单元应优先使用 `agc`。
4. 用 `agc --version` 与 `dsh --version` 确认两个名字都能解析，并用 `agc --profile headless --help` 确认用法文本。
