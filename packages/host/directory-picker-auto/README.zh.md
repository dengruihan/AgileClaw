---
description: "目录选择 seam 的选择器：为 web GUI 宿主挂载浏览后端及其 browser 半侧。"
kind: "package-reference"
---

# @deepseek-ai/dsh-host-directory-picker-auto

[English](README.md) | 中文

## 概述

`dsh-host-directory-picker-auto` 挂载 web GUI 宿主提供的目录选择交互：把[浏览后端](../directory-picker-browse/README.zh.md)连同其 browser 半侧一起，作为真实的 Loader 条目挂进内存根树。两者都以普通条目到达，因此 surface 被 client 模块表发现的方式与配置行完全相同，一行依然同时换两面。挂载的能力在服务生命周期内保持稳定，符合 seam 的要求。

## 目录

- [使用本包](#use-this-package)
- [理解实现](#understand-the-implementation)
- [进一步探索](#further-exploration)
- [模型体验](#model-experience)
- [已知限制与延期工作](#known-limitations-and-deferred-work)
- [开发备注](#dev-note)

-----

<a id="use-this-package"></a>
## 使用本包

当一份组合应当自己拥有目录流的两行时，用本插件代替那对后端。选择器把浏览后端及其 client surface 作为条目挂进内存根树——从不写回配置文件，因为根树的 `commit(change)` 是空操作。

### 你会得到什么

挂载的交互以普通 Loader 条目的形式到达：后端注册 `ctx.directoryPicker`，其 browser 半侧被 client 模块表发现的方式与配置行完全相同，因此 seam 的「一行同时换两面」不变式依然成立。卸载该选择器会移除该条目，连同两面一起卸载。

### 固定某种交互

固定交互在这里不是配置字段：直接组合 `-browse` 行来替代本行——那才是 seam 文档化的切换点。同时挂载选择器**和**某个后端行会明确报错（重复的 `directoryPicker` 服务、`single` 类 slot 中的重复 client 流程）。

-----

<a id="understand-the-implementation"></a>
## 理解实现

<details>
<summary>实现内部细节——点击展开</summary>

### 设计概念

选择器就是一次挂载：`apply` 把后端与 surface 包作为真实的 Loader 条目建进内存根树。effect 的 disposer 移除这两个条目并等待其 fiber 收尾，因此卸载只有在挂载交互的两面都静默之后才返回。

### 源码地图

| 文件 | 职责 |
|---|---|
| [`src/index.ts`](src/index.ts) | 插件入口：后端与 surface 说明符、`apply` 的挂载与卸载 |

</details>

-----

<a id="further-exploration"></a>
## 进一步探索

当选择器的约定不够用时读这些：先读 seam 定义，再读它挂载的交互。

- [目录选择 seam](../directory-picker/README.zh.md)——选择器所组合的能力约定。
- [目录选择能力 seam 决策](../../../.agents/notes/archived/architecture/2026-07-28-directory-picker-capability-seam.md)——后端为何在交互形态上不同。
- [浏览后端](../directory-picker-browse/README.zh.md)——为所有客户端挂载的交互。

-----

<a id="model-experience"></a>
## 模型体验

无：GUI 宿主的目录选择器只挂载一个后端行，不注册任何面向模型的内容。

#### KV Cache 影响

无；本包既不组装也不发送提供方请求。

## 已知限制与延期工作

<a id="known-limitations-and-deferred-work"></a>

这些限制界定本组合不提供什么。它们是当前的包约束，不是待办清单。

- **只挂一种交互**——选择器挂载应用内浏览器，本地与远程客户端都可用。宿主屏幕上的选择器是另一个后端，组合直接挂载它而不是本行。
- **只在启动时**——一次挂载服务该次启动的所有客户端；按客户端自适应需要 seam 不携带的按客户端能力与线上的能力通告，留待真正需要同时服务两者的部署。

<a id="dev-note"></a>
### 开发备注

<details>
<summary>维护者的工作上下文——点击展开</summary>

无。

</details>