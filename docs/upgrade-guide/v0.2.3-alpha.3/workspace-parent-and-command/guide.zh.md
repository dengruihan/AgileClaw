---
kind: upgrade-guide
description: "首次工作区默认父目录改为 <Documents>/agileclaw，主命令改为 agc 并保留 dsh 别名。"
---
# 默认工作区父目录与 `agc` 命令

[English](guide.md) | 中文

## 变更

两个外部可见的默认值一并改变。首次创建工作区现在位于 `<Documents>/agileclaw/default-workspace`，不再是 `<Documents>/deepseek-harness/default-workspace`，因此全新安装会创建另一个目录，也不会沿用旧目录。对外发布的命令是 `agc`：启动 profile、管理插件的功能与以前相同，仍在发布的各个命令保持各自的选项不变，用法行与示例现在使用 `agc`（见 [Headless 与 Web 运行时文本使用 `agc` 命令名](../runtime-text-uses-agc/guide.zh.md)）。`acp`、`sdk` 与 `sdk-minimal` 三个 profile 模板已退役，不再列出（见 [已移除的组合包从 profile 中退役](../removed-bundles-retired/guide.zh.md)）。`dsh` 仍作为同一入口点的别名安装，行为完全相同，包括 `--version`、`--help` 与所有 profile 参数。

## 迁移

1. 把调用 `dsh` 的脚本、service 单元、容器与文档改为调用 `agc`。只有当第三方集成暂时无法修改时才保留 `dsh`；两个名字由同一个包提供。
2. 现有工作区不需要迁移：在 Web 界面选中一次即可，其绝对路径不变，已注册的工作区仍可打开。若希望新机器继续使用旧的首次默认目录，请在首次启动前把 `<Documents>/deepseek-harness` 重命名或移动到 `<Documents>/agileclaw`，或在旧路径创建工作区并选中它。
3. 用 `agc --version` 与 `dsh --version` 确认两个名字都能解析并共享同一版本，并用 `agc --profile headless --help` 确认用法行使用 `agc`。
