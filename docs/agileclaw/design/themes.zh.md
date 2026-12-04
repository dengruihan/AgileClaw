---
description: "AgileClaw 的三套候选界面主题——DeepSeek 蓝黑白、Codex 黑白、玲珑绿——包含现有令牌清单、明暗令牌表、WCAG 对比度、渲染预览图与实施计划。"
---

# 三套界面主题与令牌规范

[English](themes.md) | 中文

状态：调研与设计提案 v1（2026-12-02）。默认配色问题已于同日确定：保留现有的 DeepSeek 风格作为默认（PRD 条目 AG-38）。本页不改任何产品代码；主题切换是后续任务。

## 概述

Web 客户端目前使用源自 DeepSeek 的配色：蓝色链接、近黑色发送按钮和淡蓝色用户气泡。产品负责人希望改为三种刻意不同的风格——DeepSeek 蓝黑白、Codex 黑白、玲珑绿——并要求调研的不只是配色，还包括页面设计。本页盘点现有令牌的位置，定义每套主题的明暗两套取值，并给出后续实现所需的数字：令牌值、WCAG 对比度、字号阶梯、圆角、投影、密度，以及主聊天界面的六张预览图。文末是分阶段实施计划和其余需要负责人拍板的问题。

## 目录

- [当前主题清单](#current-theming-inventory)
- [主题 A——DeepSeek 蓝黑白](#theme-a)
- [主题 B——Codex 黑白](#theme-b)
- [主题 C——玲珑绿](#theme-c)
- [完整令牌表](#token-tables)
- [字号、圆角、投影、密度](#type-radius-elevation-density)
- [预览图](#mockups)
- [实施计划](#implementation-plan)
- [待决问题](#open-questions)

-----

<a id="current-theming-inventory"></a>
## 当前主题清单

颜色系统集中且健康；字号与密度系统不是。颜色已经全部走语义别名，因此三套配色可以复用同一套组件树。字体是例外：多数界面文字直接写像素值，想靠令牌改变密度的主题做不到。

### 令牌所在位置

| 样式表 | 负责内容 | 路径 |
| --- | --- | --- |
| `design-platform.css` | 静态色阶与明暗两套 `--dsw-alias-*` 语义映射 | `packages/client/ui-theme/src/styles/design-platform.css` |
| `base.css` | 字体栈、圆角阶梯、设置卡材质别名、自动焦点抑制 | `packages/client/ui-theme/src/styles/base.css` |
| `gradient-shadow-text.css` | Markdown 字号阶梯、阴影阶梯、三档投影组合、正文字号增量 | `packages/client/ui-theme/src/styles/gradient-shadow-text.css` |
| `shiki.css` | 围栏代码的语法高亮颜色 | `packages/client/ui-theme/src/styles/shiki.css` |
| `scrollbar.css` | l1 与 l2 表面的滚动条滑块重绑 | `packages/client/ui-theme/src/styles/scrollbar.css` |
| `focus.css` | 共享的 `:focus-visible` 焦点环 | `packages/client/ui-theme/src/styles/focus.css` |
| `corner-shape.css` | 应用于所有圆角元素的超椭圆曲线 | `packages/client/ui-theme/src/styles/corner-shape.css` |
| `onboarding.css` | 引导页强调色与卡片颜色 | `packages/client/ui-theme/src/styles/onboarding.css` |

样式表归 `ui-theme` 所有。`ui-primitives` 只拥有消费这些令牌的组件，不定义自己的全局主题。功能包使用 `--dsw-alias-*` 语义令牌和 CSS Modules。强制规则来自 ui-theme 的颜色令牌测试：功能样式表不得引用 `--dsw-static-*` 色阶或写入字面颜色，遮罩、盒阴影、零透明值以及列出的五个图形或主题加载前文件除外。

### 明暗切换方式

`light`、`dark`、`system` 三种用户偏好保存在 `ui-theme` 设置命名空间。`ThemeRuntime` 通过 `prefers-color-scheme` 解析 `system`，发布不可变的 `ThemeSnapshot`；`ui-layout` 的呈现器写入 `html { color-scheme }`，并添加或移除 `body[data-ds-dark-theme]`。同一呈现器还写入 `data-ds-theme-source` 供诊断使用。任何应用脚本运行前，Host 已把保存的偏好嵌入索引响应，再由 body 引导脚本写入深色属性和字号、字体列表，因此首屏就使用已保存的配色。组件只根据 `active.colorScheme` 分支，绝不根据偏好或主题 id 分支。

### 硬编码程度

| 指标 | 当前值 |
| --- | --- |
| 客户端包 | 73 |
| CSS Modules | 219 |
| 消费 `--dsw-*` 的样式表 | 210 |
| 明暗两套语义别名声明 | 273 |
| 含十六进制字面量的 CSS Modules | 13，全部位于遮罩、阴影、注释或主题加载前的启动页 |
| 未获批的功能颜色字面量 | 0；颜色令牌测试通过 |
| CSS Modules 中的 `font-size` 声明 | 636 |
| 直接写像素的 `font-size` 声明 | 539 |
| 消费正文字号变量的声明 | 73 |
| `border-radius` 声明 | 475，其中约 375 使用共享圆角令牌 |

颜色层因此可以支持三套配色。字号层没有：135 个 CSS Modules 带字面字号，Markdown 阶梯是唯一令牌化的字体部分。主题 B 更密的字体和主题 C 更柔的层级，是迁移中最贵的部分。

### 第三方插件界面如何取样式

客户端样式表默认是全局的。内置或外部插件可以在 Loader 条目上设置 `__unstable_enable_client_isolation: style` 选择样式隔离；渲染器随后把该包的样式表包进原生 `@scope`。依赖样式表保留各自设置，主题仍通过继承的自定义属性进入隔离内容。

第三方主题通过 `ctx.theme.register({ id, colorScheme, tokens })` 注册。`tokens` 保存别名覆盖；每一项都必须同时提供明暗两个值，覆盖层按注册顺序叠加。一个定义只携带一个 `colorScheme`，因此一套完整的自定义配色需要注册两次，明暗各一次。服务拒绝重复 id 和未知令牌名，但不做完整性检查：部分覆盖会继承它省略的全部内容。`ThemeDefinition.icons` 还能替换产品图标符号。外部插件 CSS 不在仓库的颜色令牌测试范围内，第三方插件仍可能画字面颜色。

-----

<a id="theme-a"></a>
## 主题 A——DeepSeek 蓝黑白

这是当前线上外观。静态色阶把蓝色步骤命名为 `--dsw-static-deepseek-*`，页面外壳遵循 DeepSeek 的模式：白色画布、略带蓝灰的侧边栏、0.5px 中性发丝线、淡蓝用户气泡、蓝色链接与焦点环，以及近黑色而非蓝色的主操作。蓝色标记信息与选中，黑色标记主操作。

| 角色 | 明色 | 暗色 | 来源 |
| --- | --- | --- | --- |
| 画布 | `#FFFFFF` | `#151517` | `--dsw-alias-bg-base` |
| 侧边栏 | `#F9FAFB` | `#1B1B1C` | `--dsw-specific-sidebar-fill` |
| 主文字 | `#0F1115` | `#F9FAFB` | `--dsw-alias-label-primary` |
| 次级文字 | `#61666B` | `#CFD3D6` | `--dsw-alias-label-secondary` |
| 蓝色强调 | `#4176E6` | `#7AAAFF` | `--dsw-static-deepseek-500` / `-400` |
| 用户气泡 | `#EDF3FE` | `#2C2C2E` | `--dsw-specific-bubble` |
| 发送按钮 | 白墨压在 `#0F1115` 上 | `#353436` 墨压在 `#F9FAFB` 上 | `--dsw-alias-brand-primary` / `--dsw-alias-label-primary-inverted` |

外壳与字体：默认 280px 侧边栏、76px 会话页头、748px 阅读栏、28px 输入框圆角配柔和投影档、14px/24px 会话正文、13px/22px 次级文字、11px 代码。字重 500 用于控件，Markdown 标题跳到 700。布局宽松、偏产品化，而不是终端化。

当前配色的对比度注意事项：蓝色 `#4176E6` 在白色上为 4.23:1，低于普通文字 4.5:1 的 AA 门槛；白墨压在该蓝色上也是 4.23:1。成功色 `#22C55E`（2.28:1）和警告色 `#DD8629`（2.79:1）适合圆点与填充，不适合文字。下方令牌表保留线上填充色，只提出最低限度的文字修正：链接 `#3A6BDC`（4.87:1），明色悬停 `#2E5FC9`（配白字 5.84:1）。

-----

<a id="theme-b"></a>
## 主题 B——Codex 黑白

Codex 不是“带中性选项的蓝色产品”，而是“只在代码语义需要时出现颜色的中性产品”。CLI、桌面应用和品牌重塑三处的证据一致。

- Codex CLI 的正文使用终端默认前景色，`tui.theme` 只负责语法高亮，因此有用户提交了可配置语义界面颜色的请求，得到的回应是认同而不是一套成文配色系统（[openai/codex#21130](https://github.com/openai/codex/issues/21130)）；官方 CLI 页面同样展示单色 ASCII 横幅和 `›` 输入提示（[Codex CLI](https://developers.openai.com/codex/cli)）。
- Codex CLI 的主题引擎是 syntect，内置 32 套语法主题并支持 `.tmTheme`，颜色被限定在围栏代码和差异中（[Codex CLI TUI customisation](https://codex.danielvaughan.com/2026/05/05/codex-cli-tui-customisation-keymaps-themes-status-lines/)）。
- 桌面应用的 Appearance 设置把基础主题、强调色、背景、前景、界面字体和代码字体拆成独立控件，且即使强调色和前景变化，左侧边栏仍保持中性（[Codex dark-mode guide](https://www.dexthemes.com/guides/codex-dark-mode)、[openai/codex#21841](https://github.com/openai/codex/issues/21841)）。这是前景/背景令牌架构，不是以色相为主导的架构。
- OpenAI 2025 年的品牌重塑用 OpenAI Sans 和以排版为主的近单色系统，替换了此前堆叠的字体与颜色（[Wallpaper*](https://www.wallpaper.com/tech/openai-has-undergone-its-first-ever-rebrand-giving-fresh-life-to-chatgpt-interactions)、[rebrand.gallery](https://rebrand.gallery/rebrand/openai)）。

转换成产品主题：黑白提供层级；分隔由边框完成，而主题 A 用的是阴影；圆角收小；密度提高；元数据改用等宽字体。配色是每套明暗五级灰阶，强调色等于主文字色。主按钮反相：明色下近黑底白字，暗色下近白底近黑字。

外壳与字体：264px 侧边栏、56px 页头、720px 阅读栏、12px 输入框圆角配 1px 边框且无阴影、13px/20px 界面文字并带轻微负字距、14px/22px 会话正文、11px 等宽元数据。菜单只保留一档阴影，页面其余部分全平。成功、警告、危险只作为状态圆点和差异色，绝不进入外壳。

-----

<a id="theme-c"></a>
## 主题 C——玲珑绿

玲珑的品牌配色本身就是一套完整的明度阶梯：深色地面 `#07261D`、玉石主体 `#156349`、水晶高光 `#2E946E`、轮廓光 `#9BF2C9`、亮部 `#EEFFF7`（[品牌图形](../brand/README.zh.md#character-and-palette)）。主题直接复用它，不再发明第二种绿：地面成为暗色画布，玉石成为明色主填充，水晶成为暗色填充，轮廓光成为暗色链接与焦点色，亮部成为暗色文字和明色玉石上的墨色。

明色方案是带薄荷调的纸色而非纯白：`#F5FAF7` 画布、白色卡片、`#EAF3EE` 嵌套表面、`#EAF4EF` 侧边栏。暗色方案落在真实的品牌地面上：`#07261D`，抬升表面为 `#0C2E24` 和 `#12402F`。主操作在明暗两套里都是玉色，但墨色翻转：明色为 `#EEFFF7` 压在 `#156349` 上，暗色为近黑地面色 `#04120E` 压在 `#2E946E` 上，因为亮部墨色压在水晶绿上只有 3.64:1。

外壳与字体：280px 侧边栏、68px 页头并带极轻的地面到表面渐变、748px 阅读栏、32px 输入框圆角、14px/24px 正文、13px/22px 次级文字、11px/19px 代码。圆角比主题 A 再柔一档，投影是 0.5px 玉色描边加低透明度绿色阴影，标题可选已随包分发的 Montserrat 600，正文仍用系统字体栈。布局安静、略带正式感；不应变成高饱和的绿色终端外观。

### Theme C 的 WCAG AA 对比度

比值使用 WCAG 2.x 相对亮度公式；AA 列按普通文字 4.5:1 门槛判断。边框在这里属于非文字装饰，不主张满足 3:1 的界面组件边界要求。

| 配对 | 明色 | 暗色 | AA |
| --- | --- | --- | --- |
| 主文字压画布 | 15.98:1 | 15.55:1 | 通过 |
| 主文字压表面 | 16.86:1 | 14.16:1 | 通过 |
| 主文字压 surface-2 | 14.90:1 | 11.27:1 | 通过 |
| 次级文字压画布 | 5.57:1 | 9.00:1 | 通过 |
| 次级文字压表面 | 5.88:1 | 8.20:1 | 通过 |
| 弱化文字压表面 | 4.51:1 | 6.39:1 | 通过 |
| 链接压画布 | 6.83:1 | 12.22:1 | 通过 |
| 链接压表面 | 7.21:1 | 11.13:1 | 通过 |
| 墨色压强调填充 | 6.96:1 | 5.08:1 | 通过 |
| 墨色压强调悬停 | 9.62:1 | 5.80:1 | 通过 |
| 成功色压画布 | 5.05:1 | 8.78:1 | 通过 |
| 警告色压画布 | 5.62:1 | 9.00:1 | 通过 |
| 危险色压画布 | 6.19:1 | 7.05:1 | 通过 |
| 主文字压代码块 | 15.23:1 | 16.68:1 | 通过 |
| 主文字压侧边栏 | 15.00:1 | 16.67:1 | 通过 |
| 次级文字压侧边栏 | 5.23:1 | 9.64:1 | 通过 |

-----

<a id="token-tables"></a>
## 完整令牌表

这些表是拟议规范，不是对当前文件的照搬。主题 A 保留线上填充色，并采纳前文两处文字安全的蓝色修正。取值均为 sRGB 十六进制；`surface-2` 是嵌套填充，`border-strong` 是聚焦或选中发丝线，`link` 是作为文字使用的强调色，`code` 是围栏代码与行内代码的底。

### 主题 A——DeepSeek

| 令牌 | 明色 | 暗色 |
| --- | --- | --- |
| `bg` | `#FFFFFF` | `#151517` |
| `surface` | `#FFFFFF` | `#232324` |
| `surface-2` | `#F5F7FA` | `#2C2C2E` |
| `sidebar` | `#F9FAFB` | `#1B1B1C` |
| `sidebar-active` | `#EBEEF2` | `#2C2C2E` |
| `border` | `#E5E7EB` | `#303034` |
| `border-strong` | `#D6D8DC` | `#454547` |
| `text` | `#0F1115` | `#F9FAFB` |
| `text-muted` | `#61666B` | `#CFD3D6` |
| `text-subtle` | `#81858C` | `#ADB2B8` |
| `accent` | `#4176E6` | `#7AAAFF` |
| `accent-hover` | `#2E5FC9` | `#5C8DF5` |
| `on-accent` | `#FFFFFF` | `#0F1115` |
| `link` | `#3A6BDC` | `#7AAAFF` |
| `success` | `#22C55E` | `#22C55E` |
| `warn` | `#9A6700` | `#F59E0B` |
| `danger` | `#EC1313` | `#F25A5A` |
| `code` | `#F9FAFB` | `#1B1B1C` |

### 主题 B——Codex

| 令牌 | 明色 | 暗色 |
| --- | --- | --- |
| `bg` | `#FFFFFF` | `#0D0D0D` |
| `surface` | `#FFFFFF` | `#161616` |
| `surface-2` | `#F5F5F5` | `#1E1E1E` |
| `sidebar` | `#FAFAFA` | `#0A0A0A` |
| `sidebar-active` | `#EFEFEF` | `#1E1E1E` |
| `border` | `#E4E4E4` | `#2A2A2A` |
| `border-strong` | `#D0D0D0` | `#3A3A3A` |
| `text` | `#0A0A0A` | `#F2F2F2` |
| `text-muted` | `#6E6E6E` | `#A0A0A0` |
| `text-subtle` | `#757575` | `#8A8A8A` |
| `accent` | `#0A0A0A` | `#F2F2F2` |
| `accent-hover` | `#262626` | `#FFFFFF` |
| `on-accent` | `#FFFFFF` | `#0A0A0A` |
| `link` | `#0A0A0A` | `#F2F2F2` |
| `success` | `#1A7F37` | `#3FB950` |
| `warn` | `#9A6700` | `#D29922` |
| `danger` | `#CF222E` | `#F85149` |
| `code` | `#F6F8FA` | `#131313` |

### 主题 C——玲珑

| 令牌 | 明色 | 暗色 |
| --- | --- | --- |
| `bg` | `#F5FAF7` | `#07261D` |
| `surface` | `#FFFFFF` | `#0C2E24` |
| `surface-2` | `#EAF3EE` | `#12402F` |
| `sidebar` | `#EAF4EF` | `#061F18` |
| `sidebar-active` | `#DCEEE4` | `#103A2C` |
| `border` | `#CFE2D8` | `#23503F` |
| `border-strong` | `#B3D2C2` | `#2F624E` |
| `text` | `#0A211A` | `#EEFFF7` |
| `text-muted` | `#4C6B5E` | `#A8C9BB` |
| `text-subtle` | `#5F7D70` | `#8FB3A4` |
| `accent` | `#156349` | `#2E946E` |
| `accent-hover` | `#0E4C37` | `#3AAE83` |
| `on-accent` | `#EEFFF7` | `#04120E` |
| `link` | `#156349` | `#9BF2C9` |
| `success` | `#1B7A4F` | `#5BD68E` |
| `warn` | `#8A5A00` | `#F2B84B` |
| `danger` | `#B3261E` | `#FF8A80` |
| `code` | `#EEF5F1` | `#051F18` |

-----

<a id="type-radius-elevation-density"></a>
## 字号、圆角、投影、密度

### 字号阶梯

| 角色 | A——DeepSeek | B——Codex | C——玲珑 |
| --- | --- | --- | --- |
| 界面标签 | 14/22，400 | 13/20，400，-0.006em | 14/22，400 |
| 会话正文 | 14/24，400 | 14/22，400 | 14/24，400 |
| 次级 | 13/22，400 | 12/18，400 | 13/22，400 |
| 小字 | 12/20，400 | 11/16，400 | 12/20，400 |
| 说明 | 11/18，400 | 11/16，400 | 11/18，400 |
| 一级标题 | 21/30，700 | 18/24，600 | 22/32，600 |
| 二级标题 | 19/28，700 | 16/22，600 | 18/28，600 |
| 三级标题 | 18/26，700 | 14/20，600 | 16/24，600 |
| 代码 | 11/18 | 12/20 | 11/19 |
| 界面字体 | 系统字体栈 | 系统字体栈，更紧字距 | 系统字体栈 |
| 品牌字体 | Montserrat | 无（OpenAI Sans 为专有字体） | 标题用 Montserrat 600 |

### 圆角与形状

| 角色 | A——DeepSeek | B——Codex | C——玲珑 |
| --- | --- | --- | --- |
| 标签或键帽 | 4px | 2px | 6px |
| 紧凑控件 | 8px | 4px | 10px |
| 标准控件 | 12px | 6px | 14px |
| 卡片 | 16px | 8px | 18px |
| 消息气泡 | 20px | 8px | 24px |
| 输入框或对话框 | 28px | 12px | 32px |
| 形状 | 超椭圆 1.5 | 超椭圆 1.5 | 超椭圆 1.5，更柔 |

### 投影与密度

| 属性 | A——DeepSeek | B——Codex | C——玲珑 |
| --- | --- | --- | --- |
| 卡片分隔 | 0.5px 发丝线加 1–3px 柔影 | 1px 中性边框，无阴影 | 0.5px 玉色描边加绿色调阴影 |
| 输入框 | 柔和投影，0.5px 描边 | 1px 边框，全平 | 0.5px 描边，6px/20px 绿色阴影 |
| 菜单 | 40px 背景模糊，70%/64% 不透明填充 | 1px 边框，单层 24px 阴影，无模糊 | 24px 背景模糊，玉色边缘 |
| 控件高度 | 32–36px | 28–32px | 34–36px |
| 侧边栏行高 | 32px | 28px | 34px |
| 会话流间距 | 44px | 36px | 48px |
| 页面内边距 | 28px | 20px | 28px |
| 阅读栏 | 748px | 720px | 748px |
| 侧边栏与页头 | 280px / 76px | 264px / 56px | 280px / 68px |

-----

<a id="mockups"></a>
## 预览图

每张 PNG 以 1440 × 900 渲染同一张主聊天界面——侧边栏、页头、一轮用户消息、一轮带工具卡的助手回复，以及输入框。HTML 源文件与 Playwright 渲染脚本和图片放在同一个 [`mockups/`](mockups/) 目录，改令牌后可以重新渲染，而不是重画。

### 主题 A——DeepSeek

![主题 A，明色](mockups/theme-a-light.png)

![主题 A，暗色](mockups/theme-a-dark.png)

### 主题 B——Codex

![主题 B，明色](mockups/theme-b-light.png)

![主题 B，暗色](mockups/theme-b-dark.png)

### 主题 C——玲珑

![主题 C，明色](mockups/theme-c-light.png)

![主题 C，暗色](mockups/theme-c-dark.png)

-----

<a id="implementation-plan"></a>
## 实施计划

### 令牌架构

令牌样式表在 `ui-theme`，不在 `ui-primitives`；`ui-primitives` 是消费令牌的组件层。保留这个归属，并增加一条配色轴，而不是再造一套主题系统。

1. 把 `design-platform.css` 拆成共享语义骨架加三个配色样式表，每套主题一张，各自声明明暗两套静态色阶和别名值。
2. 用 `body[data-ds-palette='deepseek'|'codex'|'linglong'][data-ds-dark-theme]` 选择。保留 `data-ds-theme-source` 和 `html { color-scheme }` 不变。
3. 在 `ui-theme` 设置 schema 中增加 `palette`，默认 `deepseek`，让现有安装外观不变。保留现有 `light`/`dark`/`system` 偏好作为正交的明暗控件。
4. 让 `ThemeSnapshot.active` 携带配色 id，由呈现器写入属性。插件加载前的引导脚本必须在首屏前同时写入配色和明暗。
5. `ctx.theme.register` 继续作为第三方覆盖层。文档要说明：注册主题叠加在当前内置配色之上，并且必须提供明暗两套值。

### 主题选择器

把现在的三卡 Appearance 行改成两组：三卡配色选择器（DeepSeek、Codex、玲珑）和现有的明暗/跟随系统控件。配色卡显示三个色块——画布、文字、强调色——而不是产品图标。在 `settings.theme` 的八种语言词典中补齐配色文案。预览应立即生效，并复用现有 Host 设置的写入路径持久化。

### 迁移顺序

| 步骤 | 包 | 工作 |
| --- | --- | --- |
| 1 | `ui-theme` | 配色样式表、语义骨架、每套配色的令牌测试、第三方契约文档 |
| 2 | `ui-layout` | 呈现器写入配色属性；引导脚本与头部 CSS 覆盖两条轴 |
| 3 | `ui-theme` 设置 | 配色选择器、语言键、settings-store 测试 |
| 4 | `ui-primitives` | 用字体令牌替换字面字号，从 Button、Menu、Input、Tooltip、CodeBlock 开始 |
| 5 | `ui-sidebar`、`ui-layout` 外壳 | 侧边栏填充、行高、页头高度随密度变化 |
| 6 | `ui-conversation`、`ui-chat` | 输入框圆角与投影、会话间距、工具卡 |
| 7 | `ui-tool`、`ui-trajectory`、`ui-settings-*`、`ui-plugin-*` | 剩余字面字号、阴影与圆角 |
| 8 | `ui-theme` + `ui-primitives` | 三套 Shiki 配色，每套含明暗两版 |
| 9 | `snapshots/` | 为每套配色重录带对话正文的会话快照 |

### 工作量

| 工作 | 估算 |
| --- | --- |
| 配色样式表与令牌测试 | 3 人日 |
| 设置 schema、引导、呈现器 | 1.5 人日 |
| 配色选择器、语言、测试 | 2 人日 |
| `ui-primitives` 字号令牌化 | 4 人日 |
| 各包密度与阴影清理 | 5 人日 |
| Shiki 配色 | 1 人日 |
| 快照重录与评审 | 2 人日 |
| 合计 | 约 18–19 人日，单人约四周 |

第 4 步之后，各包清理可以并行。估算只用于排期，不构成承诺；字面字号数量是最大的未知数。

### 风险

- 主题 A 的线上蓝色作普通文字只有 4.23:1，不满足 AA；规范修正了链接和悬停，但任何仍把 `--dsw-static-deepseek-500` 当文字使用的组件都要复查。
- 主题 C 的暗色主操作需要深色墨。任何假定 `on-accent` 恒为白色的组件都会在这里失败。
- 539 处字面字号让真正的密度切换代价很高；首版只令牌化控件和会话角色，可以控制范围。
- 外部插件 CSS 不在颜色门禁内，第三方主题也可能注册不完整的覆盖。
- 主题 B 的平铺外壳依赖边框对比度；在低质量屏幕上，`#0D0D0D` 上的 1px `#2A2A2A` 边框几乎不可见，因此暗色主题应把表面色阶作为主要分隔。
- 录制的会话快照包含对布局敏感的文字，预计会有大范围但机械的改动。

-----

<a id="open-questions"></a>
## 待决问题

1. **已确定。** 首次发布保留现有的 DeepSeek 风格作为默认：另外两套配色并不理想，前端调整又很费劲，等其余功能跑通后再重启主题工作（负责人 2026-12-02 决定，PRD 条目 AG-38）；多套配色仍作为 PRD 的 Later 条目。
2. 这三套是完整主题——配色加字体、圆角、投影、密度——还是同一套几何上的三套配色？预览图展示的是完整主题；只做配色大约能省 40% 工作量。
3. 负责人是否接受主题 A 的 AA 修正（链接 `#3A6BDC`、明色悬停 `#2E5FC9`），还是原样保留线上蓝色？
4. Codex 主题是用 Inter 这类开源几何无衬线字体，还是留在系统字体栈上并收紧字距？OpenAI Sans 无法随产品分发。
5. 玲珑主题的标题是否使用已随包分发的 Montserrat 600，还是留在系统字体栈？
6. 配色只是每浏览器的偏好，还是账号设置并在 Web 与 Desktop 之间同步？
7. 密度是否作为第四个独立控件（舒适/紧凑），还是像预览图那样跟随配色？
8. 第三方主题是否允许覆盖内置配色？注册成功前是否必须提供全部令牌？
