---
kind: upgrade-guide
description: "Headless 的 stderr 诊断与 Web 启动入口标签现在使用主命令 agc，而不是别名 dsh；Host 进程内的服务写出的其他诊断暂时仍使用 dsh。"
---
# Headless 与 Web 运行时文本使用 `agc` 命令名

[English](guide.md) | 中文

## 变更

Headless 应用与 Web 界面现在使用主命令 `agc`，而不是别名 `dsh`。Headless 运行原先写 `dsh:` 的位置现在写 `agc:`：推理标题为 `agc: reasoning:`，失败的回合为 `agc: <code>: <message>`，直接驱动失败为 `agc: <message>`。Web 界面发布的入口为 `agc web: <url>`，不再是 `dsh web: <url>`；其明文 HTTP 警告、打开浏览器的提示、打开浏览器失败的诊断以及未认证浏览器的响应现在使用 `agc web`，不再是 `dsh web`。帮助输出与用法错误中的示例显示为 `agc --profile ...`，新写入的 profile 根注释为 `# agc profile root`。插件管理器有一行随之改变：诊断投递失败时记录 `agc plugin-manager: operation diagnostic delivery failed`。

其他诊断的前缀取决于写出这一行的是哪段代码。启动器写出的行已经使用 `agc`，因为启动器传入的是自己的命令名：启动失败、查找不存在的 profile、启动时跳过的 profile bundle，以及 plugin 命令自身的失败与警告。Host 进程内的服务写出的行在本版本仍使用 `dsh:` 前缀：插件管理器自身的诊断、HMR 与配置编辑器；插件兼容性警告的文本中仍写着 `dsh`。无效的 profile 名是例外：无论从启动器还是从 plugin 命令触发，它仍报告 `dsh: invalid profile name "<name>"`。后续版本会完成这次重命名并更新本指南。

本次变更只改动文本。`dsh` 仍作为 `agc` 的别名安装，行为完全相同，但由于两个名字共享同一个入口点，它现在也打印这些 `agc` 文本。JSON 运行事件、会话数据、配置键、环境变量和 profile id 不依赖命令名。

## 迁移

1. 更新这些已变更行的解析逻辑：headless stderr 与启动器写出的行改为匹配 `agc:` 而不是 `dsh:`（部分行的形式是 `Error: agc: ...`），Web 启动行把 `dsh web: ` 换成 `agc web: `，插件管理器的诊断投递失败行把 `dsh plugin-manager:` 换成 `agc plugin-manager:`。在后续版本完成重命名之前，插件管理器、HMR 与配置编辑器写出的行以及无效 profile 名的那一行仍需匹配 `dsh:`。如果监管进程要同时接受两个命令名，这些行只需要 `agc` 的形式；只有消费上一版本的输出时才需要同时匹配两种前缀。
2. 既有集成暂时无法修改时，可以继续调用 `dsh`；它仍可运行，并在这些界面同样打印 `agc` 前缀。新脚本和 service 单元应优先使用 `agc`。
3. 用 `agc --version` 与 `dsh --version` 确认两个名字都能解析，并用 `agc --profile headless --help` 确认用法文本。
