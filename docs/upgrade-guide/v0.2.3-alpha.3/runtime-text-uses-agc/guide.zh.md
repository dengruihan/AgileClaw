---
kind: upgrade-guide
description: "Headless 的 stderr 诊断与 Web 启动入口标签现在使用主命令 agc，而不是别名 dsh；其他诊断暂时仍使用 dsh。"
---
# Headless 与 Web 运行时文本使用 `agc` 命令名

[English](guide.md) | 中文

## 变更

Headless 应用与 Web 界面现在使用主命令 `agc`，而不是别名 `dsh`。Headless 运行原先写 `dsh:` 的位置现在写 `agc:`：推理标题为 `agc: reasoning:`，失败的回合为 `agc: <code>: <message>`，直接驱动失败为 `agc: <message>`。Web 界面发布的入口为 `agc web: <url>`，不再是 `dsh web: <url>`；其明文 HTTP 警告、打开浏览器的提示、打开浏览器失败的诊断以及未认证浏览器的响应现在使用 `agc web`，不再是 `dsh web`。帮助输出与用法错误中的示例显示为 `agc --profile ...`，新写入的 profile 根注释为 `# agc profile root`。插件管理器有一行随之改变：诊断投递失败时记录 `agc plugin-manager: operation diagnostic delivery failed`。

本版本中其他诊断仍使用 `dsh:` 前缀：profile bundle 解析、其余的包操作诊断、HMR、配置编辑器与插件兼容性提示仍使用 `dsh`。后续版本会完成这次重命名并更新本指南。

命令本身没有变化。`dsh` 仍作为 `agc` 的别名安装，行为完全相同，但由于两个名字共享同一个入口点，它现在也在这两个界面打印这些 `agc` 文本。JSON 运行事件、会话数据、配置键、环境变量、包名和 profile id 均保持不变。

## 迁移

1. 更新两个已变更界面的解析逻辑：headless stderr 把 `^dsh:` 改为 `^agc:`，Web 启动行把 `dsh web: ` 改为 `agc web: `。在后续版本完成重命名之前，其他诊断仍需匹配 `dsh:`。如果监管进程必须同时接受两个命令的输出，这两个界面只需匹配 `^agc:`，因为两者现在都打印它；只有在消费上一版本的输出时才需要同时匹配两种前缀。
2. 既有集成暂时无法修改时，可以继续调用 `dsh`；它仍可运行，并在这两个界面同样打印 `agc` 前缀。新脚本和 service 单元应优先使用 `agc`。
3. 用 `agc --version` 与 `dsh --version` 确认两个名字都能解析，并用 `agc --profile headless --help` 确认用法文本。
