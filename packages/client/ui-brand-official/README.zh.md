---
description: "官方侧栏品牌与默认首页点击浮出的玲珑徽标。"
kind: "package-reference"
---

# @agileclaw/dsh-client-ui-brand-official

[English](README.md) | 中文

## 概述

本包在空白首页提供点击浮出的玲珑徽标，并让以 `official` profile 构建的客户端显示 AgileClaw 侧栏品牌图形。随产品提供的 Web 与 Desktop 组合默认加载本包。其他构建 profile 保留原有品牌。首屏标志仍使用会话外壳的动画玲珑回退。装饰直接使用随包徽标图，只由 CSS 驱动位移与透明度，不增加模型请求。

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

随产品提供的 Web 与 Desktop 组合已挂载本插件。首页反馈不需要额外安装或启用；`official` 客户端构建还会注册 AgileClaw 侧栏图形。

### 选择 profile

`DSH_CLIENT_BUILD_PROFILE` 决定渲染哪个品牌。`official` 构建显示官方侧栏标志和名称；任何其他取值都让外壳回退——玲珑标志与本地构建标签——保持原样。会话首屏无论 profile 如何都显示来自 `dsh-client-ui-conversation` 的动画玲珑标志，因为这个回退本身就是官方标志。两种情况下插件都会照常加载并通过校验；只有侧栏图形注册受 profile 门控；各构建 profile 共用首页装饰。

### 首页反馈

默认首页保持留白，主按钮点击空白处才让玲珑徽标升起一次。徽标从静止位置下方 36px 升入，在 1.6 秒动作的中段保持原尺寸，随后一边向上漂移 42px 一边淡出。播放期间的点击会被忽略，动作结束后的下一次空白点击再开始一轮。点击由 frame 层自己判定：外框内部的留白可触发动作，包括输入卡片两侧的空白；输入框、控件、输入卡片、portal 出去的浮层以及结束文字选择的点击都不触发。徽标不获取焦点或指针事件，点击由外框接收。减少动态效果偏好会禁用装饰，离开空白首页时移除。

装饰使用随包玲珑徽标图，经缩放并裁去启动器圆角，因此在浅色与深色外壳上都保留自身的深绿底色。CSS 只对图层做透明度与 transform 动画，并绘制柔和的中性投影；运行时不重绘、不改色、不解码图像。徽标位于负 `z-index`，按 frame 层约定画在 Conversation 背景之上、所有 Conversation 内容之下，因此控件上的点击仍属于控件。它不更改输入框或会话状态。

图形参数固定，本行不接受配置。这是内置呈现，没有需要单独安装的 Bundle 或插件页面开关。

### 替换品牌

自有身份的部署不组合本包，而是组合另一个占据侧栏 slot 和 `conversation.hero.frame` 层——以及本包留给回退的首屏标志 slot——的包。占据 slot 是唯一的组合路径；品牌图形身份不可配置。

-----

<a id="understand-the-implementation"></a>
## 理解实现

<details>
<summary>实现细节——点击展开</summary>

两个占用项作为一组声明感知的注册安装：嵌套的 `ctx.slots.inject()` 调用等待侧栏声明，因此无论本行在声明者之前还是之后激活，这组注册都能工作；声明消失时两个占用项一并撤回，HMR 期间也不会留下残缺的品牌混合。独立的 `conversation.hero.frame` 层渲染徽标，通过 `ctx.slots.inject()` 等待声明；`hero` 为 true 时它以负 `z-index` 显示徽标层，按 frame 层约定画在 Conversation 背景之上、所有 Conversation 内容之下。点击落到自身外框、且不在控件和输入卡片上时启动 CSS 动作；portal 浮层的点击以及结束外框内文字选择的点击会被忽略，动作播放期间的任何点击也一样。`animationend` 让图层回到静止，播放不依赖定时器。该层不接收指针事件，也不进入辅助技术。浏览器半部是 [`src/client/index.ts`](src/client/index.ts)；node 半部是空的 Loader 席位。[徽标图](src/client/assets/linglong-decoration.png) 由 `apps/web/scripts/render-app-icons.ts` 生成：把主图缩放到 384px，并裁去 230/1024 的启动器圆角。浏览器标题是构建环境的事（`DSH_CLIENT_TITLE`），不在 slot 系统之内。

</details>

-----

<a id="further-exploration"></a>
## 进一步探索

当品牌面不够用时阅读以下页面。它们从本包占据的 slot 进入渲染这些 slot 的外壳。

- [ui-sidebar](../ui-sidebar/README.zh.md)——声明 `sidebar.brand.mark` 与 `sidebar.brand.name` 并渲染其回退。
- [ui-conversation](../ui-conversation/README.zh.md)——在首屏声明 `conversation.hero.brand.mark`，以及本包占用的 `conversation.hero.frame` 层。
- [Web 客户端架构](../../../docs/subsystems/web-client.zh.md)——浏览器插件行如何加载并注册 slot。

-----

<a id="model-experience"></a>
## 模型体验

无，因为本包只贡献浏览器呈现；这里没有任何内容进入模型请求。

#### KV Cache 影响

无；本包既不组装也不发送提供方请求。

## 已知限制与延期工作

<a id="known-limitations-and-deferred-work"></a>


这些限制界定了品牌呈现的供给方式。它们是当前包约束，不是品牌设计对比或任务积压。

- **只有一组占用项**——替代呈现属于占据相同 slot 的另一个 Cordis 包。
- **装饰是静态图上的 CSS 动作**——偏好减少动态效果时首页保持留白，没有替代绘制方式。
- **浏览器标题独立**——`DSH_CLIENT_TITLE` 在构建时选择标题文本，而非通过 UI slot。

<a id="dev-note"></a>
### 开发备注

<details>
<summary>维护者的工作上下文——点击展开</summary>

无。

</details>
