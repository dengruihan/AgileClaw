---
description: "玲珑吉祥物、它的配色，以及承载品牌图形产品的全部界面。"
---

# 玲珑品牌图形

[English](README.md) | 中文

## 概述

玲珑是 AgileClaw 的吉祥物：一只浅玉色的狐狸卷成一环，环抱一颗纯色近白的玉珠，由产品负责人绘制并原样交付。[linglong-reference.png](linglong-reference.png) 就是图形本身。本目录、`apps/web/public/` 与各客户端包里的其余文件都是它的机械派生：一次缩放、一次启动器圆角、一次 maskable 缩放，或一份为浅色底抠过底色的副本。没有任何重画。

![环抱玉珠的玉石狐狸玲珑](preview/linglong-dark.png)

## 目录

- [形象与配色](#character-and-palette)
- [资源对照](#asset-map)
- [派生记录](#derivative-record)
- [工具链](#toolchain)
- [限制](#limitations)
- [开发备注](#dev-note)

-----

<a id="character-and-palette"></a>
## 形象与配色

图形是一张 1024 × 1024 的 PNG：狐狸环心约在 (523, 504)，左上两片火焰状尾尖，右上为头部并带一抹暖象牙色的口鼻，玉珠位于 (500, 575)、半径 169。狐狸身体沿薄荷到玉色渐变；玉珠只有一种实色。渐变属于图形本身，这里的规则不改写它。

| 令牌 | 取值 | 用途 |
| --- | --- | --- |
| 深色地面 | `#062018` | 图形自带的地面；maskable 画布填充 |
| 浅玉 | `#C6EACF` | 狐狸左上 |
| 玉色主体 | `#8FC4A6` | 身体中段 |
| 深玉 | `#2A745C` | 身体右下 |
| 玉珠 | `#E8F7ED` | 玉珠，单一实色 |
| 口鼻象牙色 | `#EBCF86` | 口鼻下的暖色高光 |
| 浅色地面 | `#A8D9BE` | 浅色预览的重铺底色 |

<a id="asset-map"></a>
## 资源对照

| 界面 | 文件 | 相对母版的变换 |
| --- | --- | --- |
| 母版 | `docs/agileclaw/brand/linglong-reference.png` | 图形本身 |
| 浏览器图标 | `apps/web/public/favicon-32.png`、`favicon-16.png` | 缩放到 32 与 16 px，裁启动器圆角 |
| 安装图标 | `apps/web/public/icon-192.png`、`icon-512.png`、`apple-touch-icon.png` | 缩放到 192、512、180 px；两个 `icon-*.png` 裁圆角，Apple 图标保持方形 |
| maskable 图标 | `apps/web/public/icon-maskable-512.png` | 缩到 0.82，放在 `#062018` 画布中央 |
| 侧边栏标记与品牌位 | `packages/client/ui-primitives/src/client/assets/linglong-badge.png`（另有 `@2x`、`@3x`） | 缩放到 24、48、72 px，裁启动器圆角 |
| 字标 | `packages/client/ui-primitives/src/client/BrandWordmark.tsx` | 24 px 徽标置于轮廓字左侧 |
| 空白主页标题 | `packages/client/ui-conversation/src/client/skeleton/EmptyHero.tsx` | 使用 24–72 px 徽标并以 34 px 渲染；悬停由 CSS 倾斜 |
| 运行状态 | `packages/client/ui-chat/src/client/assets/linglong-badge.png`（另有 `@2x`） | 缩放到 28 与 56 px，裁启动器圆角 |
| 深色预览 | `docs/agileclaw/brand/preview/linglong-dark.png` | 母版字节原样复制 |
| 浅色预览 | `docs/agileclaw/brand/preview/linglong-light.png` | 地面抠成 alpha，重铺到 `#A8D9BE` |
| 字标预览 | `docs/agileclaw/brand/preview/wordmark.png` | 72 px 徽标置于轮廓字左侧 |

有两处带吉祥物的界面保留原图形。`ui-brand-official` 的空白主页点击装饰从采样视频图集播放鲸鱼跃出动画，`ui-settings-account` 的引导页是产品截图；两者都是栅格动画或截图而非品牌图形。引导页的功能图标（`onboarding-back.svg`、`onboarding-code.svg`、`onboarding-compact.svg`、`onboarding-detailed.svg`、`onboarding-office.svg`、`onboarding-standard.svg`）绘制箭头、括号和清单，不含吉祥物。`apps/web/assets/app-tile-macos.svg` 记录图标生成器使用的 230/1024 启动器圆角。各插件的字形图标是功能界面符号，不属于品牌图形。

<a id="derivative-record"></a>
## 派生记录

`apps/web/scripts/render-app-icons.ts` 由母版产出全部栅格派生，并把徽标写进渲染它们的包。整条流水线只有这几种变换：

- **缩放**：先按目标边长的四倍用 Lanczos 放大，再缩到目标尺寸，使 16 px 浏览器图标仍保留图形的明暗。
- **启动器圆角**：用 230/1024 的 SVG 圆角矩形蒙版以 `dest-in` 合成，浏览器图标、192 与 512 图标、客户端徽标因此带透明圆角。
- **Maskable**：把图形缩到 0.82 放在以采样地面 `#062018` 填充的画布中央，平台蒙版不会碰到接缝，徽标也留在 0.4-R 安全圆内。
- **抠底**：只有 `preview/linglong-light.png` 需要透明。它把地面按阈值转成 alpha、对软边做反预乘，再合成到 `#A8D9BE`。16 与 32 px 下抠出的边缘没有光晕，因此浅色预览照常发布；其余界面一律使用带地面的徽标。

对照表按实际发布尺寸比较每个被替换的界面。

<a id="toolchain"></a>
## 工具链

`sharp`（libvips 搭配 librsvg）负责缩放、圆角蒙版与 maskable 合成；Pillow 负责对照表与浅色重铺底色。制作主机没有 `rsvg-convert`、ImageMagick 或 Inkscape。

```sh
pnpm --filter @agileclaw/dsh-web-frontend run render:app-icons
```

该命令由 `linglong-reference.png` 重写安装图标、两个浏览器图标与客户端徽标资源。替换母版后重跑一次即可，其他文件无需改动。

<a id="limitations"></a>
## 限制

- 图形是栅格：派生放大不会超过 1024 px 母版，16 px 浏览器图标是它的缩略图，而不是专门绘制的标记。
- 徽标保留深绿地色，因此在浅色界面上呈现为一块方形徽章而不是透明标记；这是对交付图形的忠实呈现。
- 浅色预览是唯一抠底的派生。16 px 边缘已检查干净，但重铺底色仍会改变轮廓边缘的柔和阴影。
- 所有界面同出一张 PNG：更换图形意味着替换母版并重跑命令，而不是编辑任何发布文件。

<a id="dev-note"></a>
## 开发备注

<details>
<summary>维护者工作上下文——点击展开</summary>

客户端包把图片放在 `src/client/assets/`，由组件导入，共享构建预设把它输出到 `lib/assets/`，经 `/plugins/<package>/assets/…` 提供（[包资源](../../../.agents/notes/implemented/architecture/2026-10-19-client-plugin-package-assets.zh.md)）。徽标走这条路径：`LinglongMark` 渲染带 1x/2x/3x `srcSet` 的 `<img>`，`BrandWordmark` 把同一徽标放在轮廓字左侧，`RunningLinglongTail` 用 Web Animations API 让徽标图片轻轻摆动，并由 `prefers-reduced-motion` 把关。

`EmptyHero` 不需要自己的徽标资源：它在主页热区内以 34 px 渲染 `LinglongMark`，`HeroShell.module.css` 在悬停时倾斜这张图片。

安装图标、浏览器图标与徽标共用同一个 PNG 来源，图标过期就意味着母版过期。`render-app-icons.ts` 是唯一的写入者。

</details>