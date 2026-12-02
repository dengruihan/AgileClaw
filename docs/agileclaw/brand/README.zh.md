---
description: "玲珑吉祥物、它的配色，以及承载重绘品牌图形产品的全部界面。"
---

# 玲珑品牌图形

[English](README.md) | 中文

## 概述

玲珑是 AgileClaw 的吉祥物：一只 Firefox 风格的玉石狐狸，端坐着，尾羽环抱一颗浅玉色圆珠。图形由单一色相下的平面矢量路径构成，只用实色填充：没有渐变、透明、切面或毛发质感。本页把每个文件对应到绘制它的界面，并记录选定形象前的构图探索。

![玉石狐狸玲珑抱着它的玉珠](preview/linglong-light.png)

## 目录

- [形象与配色](#character-and-palette)
- [资源对照](#asset-map)
- [构图记录](#concept-record)
- [工具链](#toolchain)
- [限制](#limitations)
- [开发备注](#dev-note)

-----

<a id="character-and-palette"></a>
## 形象与配色

[linglong-reference.jpg](linglong-reference.jpg) 是原始照片：一张 128 × 128 的角色图。绘制保留它的结构——高耸的双耳、修长的口鼻、宽大的尾羽——并把所有表面压平成纯色。整个标记由两块形状承载：狐狸，以及它抱着的玉珠。狐狸本身是头部与身体一条路径、尾巴一条路径，因此尾巴可以单独活动而不必重画轮廓。

配色是同一色相的三个明度值。

| 令牌 | 取值 | 用途 |
| --- | --- | --- |
| 深玉 | `#156349` | 狐狸；`currentColor` 下的整个标记 |
| 浅玉 | `#9BF2C9` | 玉珠 |
| 底色 | `#EEFFF7` | 浅色底、安装图块 |
| 深底色 | `#0C3A2B` | 深色预览背景 |
| 标记墨色 | `#000` / `#fff` | 浏览器图标在浅色与深色下的填充 |

<a id="asset-map"></a>
## 资源对照

| 界面 | 文件 | 呈现 |
| --- | --- | --- |
| 构图对照 | `concept-sheet.png` | 每个探索构图在 1024 / 64 / 32 / 16 px 下的样子 |
| 浏览器图标 | `apps/web/public/favicon.svg`、`favicon-dark.svg` | 单色标记，浅色用 `fill="#000"`、深色用 `fill="#fff"`，由 `prefers-color-scheme` 选择 |
| 安装图标 | `apps/web/public/icon-192.png`、`icon-512.png`、`icon-maskable-512.png`、`apple-touch-icon.png` | 由图块生成的 192、512、512 与 180 px |
| 图标图块源 | `apps/web/assets/app-tile.svg` | 1024 单位图块：纯浅玉底色与狐狸图形；`render-app-icons.ts` 为它切圆角并缩放 maskable 变体 |
| 侧边栏标记与官方品牌位 | `packages/client/ui-primitives/src/client/LinglongMark.tsx` | `currentColor`，24 × 24 |
| 字标 | `packages/client/ui-primitives/src/client/BrandWordmark.tsx` | 标记旁的 “AgileClaw” 轮廓字，144 × 24（不含标记为 116 × 24） |
| 空白主页标题 | `packages/client/ui-conversation/src/client/skeleton/EmptyHero.tsx` | 34 × 34，悬停时摇尾 |
| 运行状态 | ui-chat 包资源中的 `running-linglong@2x.png` | 28 × 28 alpha APNG，60 帧、每帧 50 ms，用作 CSS 遮罩 |
| 矢量母版 | `docs/agileclaw/brand/linglong.svg` | 24 单位网格上的狐狸与玉珠，按 1024 px 渲染 |
| 紧凑标记 | `docs/agileclaw/brand/linglong-mark.svg` | 浏览器图标与 React 组件使用的 24 单位标记 |

有两处带吉祥物的界面保留原图形。`ui-brand-official` 的空白主页点击装饰从采样视频图集播放鲸鱼跃出动画，`ui-settings-account` 的引导页是产品截图；两者都是栅格动画或截图而非绘制的品牌标记，重绘它们是独立的图形任务。引导页的功能图标（`onboarding-back.svg`、`onboarding-code.svg`、`onboarding-compact.svg`、`onboarding-detailed.svg`、`onboarding-office.svg`、`onboarding-standard.svg`）绘制箭头、括号和清单，不含吉祥物。`apps/web/assets/app-tile-macos.svg` 只提供图标生成器读取的 230/1024 圆角半径。各插件的字形图标是功能界面符号，不属于品牌图形。

<a id="concept-record"></a>
## 构图记录

选定之前，在同一套 24 单位网格上画了四个构图。[构图对照](concept-sheet.png) 把每个构图按 1024 px 以及 64、32、16 px 并排展示。

| 构图 | 形态 | 未选用的原因 |
| --- | --- | --- |
| A——狐狸抱珠 | 端坐的狐狸，尾羽环抱浅色玉珠 | **选用。** 两个实色、一个被环抱的球体，32 px 下仍保留双耳、口鼻与尾巴 |
| B——几何狐狸头 | 只有头部：长口鼻、双耳、外扩的脸颊 | 16 px 下最清晰，但没有身体、尾巴与玉珠，图标与标记会分家 |
| C——尾巴闭合为环 | 尾羽卷回身体，围成一圈玉环 | 先读成环，再读成狐狸 |
| D——端坐，尾巴搭在脚前 | 侧身端坐，尾羽搭过前脚 | 没有球体，底座沉重，缩小后显得静止 |

A 胜出，是因为只有它保留了 Firefox 的关系——一只醒目的动物环抱球体——并且在浅底上作为单一深色形状依然清晰。玉珠用浅玉色而非白色，使第二个明度仍属同一色相。本次没有描摹任何栅格参考：上一轮的渲染形象未被接受，本轮文生图服务又不可用，因此这里的每条路径都是手工绘制。

<a id="toolchain"></a>
## 工具链

图形是在 24 单位网格上手工编写的 SVG 路径。制作主机没有 `rsvg-convert`、ImageMagick 或 Inkscape：所有 PNG 由 `sharp`（libvips 搭配 librsvg）栅格化并渲染安装图标；动画 PNG、构图对照与[对照表](contact-sheet.png)由 Pillow 合成；“AgileClaw” 字形取自 Quicksand Bold（SIL OFL）。

编辑图块后重新生成安装图标：

```sh
pnpm --filter @agileclaw/dsh-web-frontend run render:app-icons
```

`render-app-icons.ts` 按目标边长的四倍绘制图块，再用 Lanczos 降采样。圆角变体裁出 230/1024 的圆角；maskable 变体让底色铺满边缘，并把图形缩到 0.82，使其落在平台安全圆内。

<a id="limitations"></a>
## 限制

- 标记只有一种颜色。单色的浏览器图标与 `currentColor` 侧边栏标记看不到玉珠，只保留狐狸。
- 为让主页悬停摇尾，尾巴是与身体分开的路径；在 1024 px 下两段相接处像一个肩部，实际发布尺寸下不可见。
- 16 px 保住双耳与身体体量，保不住口鼻与玉珠。

<a id="dev-note"></a>
## 开发备注

<details>
<summary>维护者工作上下文——点击展开</summary>

[对照表](contact-sheet.png) 把每个被替换的资源与 master 中被替换的版本按实际发布尺寸并排比较，附大图预览与文件路径标注。

`LINGLONG_MARK_PATHS` 的顺序有实际作用：索引 0 是尾部羽状弧，`EmptyHero.tsx` 以 `8.8 18.8` 为轴旋转它实现悬停摇尾，`RunningLinglongTail.tsx` 用 `viewBox="1.5 2 7.4 17.7"` 从中裁出 28 px APNG。索引 1 是头部与身体。改动尾巴时，尾根必须继续与身体重叠，否则摇尾会露出缝隙。

路径就是普通三次曲线：`M` 走到一个转角，随后是用闭合 Catmull-Rom 样条拟合出来的 `C` 段。修改控制点只挪动一条边；要加锚点，就得把前后两段各拆开一次。

</details>