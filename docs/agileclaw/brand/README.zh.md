---
description: "玲珑吉祥物、它的配色，以及承载重绘品牌图形产品的全部界面。"
---

# 玲珑品牌图形

[English](README.md) | 中文

## 概述

玲珑是 AgileClaw 的吉祥物：一只浅玉色的狐狸卷成一环，环抱一颗纯色近白的玉珠，风格接近 Firefox 徽标。狐狸身体沿薄荷到玉色的渐变；玉珠只有一种实色。紧扇标记、浏览器图标与小尺寸位都把这幅图收敛成单色，并把玉珠留作负形。

![环抱玉珠的玉石狐狸玲珑](preview/linglong-dark.png)

## 目录

- [形象与配色](#character-and-palette)
- [资源对照](#asset-map)
- [徽标记录](#emblem-record)
- [工具链](#toolchain)
- [限制](#limitations)
- [开发备注](#dev-note)

-----

<a id="character-and-palette"></a>
## 形象与配色

[linglong-reference.png](linglong-reference.png) 是权威原图：一张 1024 × 1024 的徽标，狐狸环心约在 (523, 504)，左上两片火焰状尾尖，右上为头部并带一抹暖象牙色的口鼻，玉珠位于 (500, 575)、半径 169。本目录其余文件都由它派生。

徽标只有一个色相：薄荷到玉色，衬在深绿地面上。该色系内的渐变是图形本身的一部分；除口鼻那抹象牙色外不出现其他色相。

| 令牌 | 取值 | 用途 |
| --- | --- | --- |
| 深色地面 | `#062018` | 母版地面、深色预览 |
| 浅玉 | `#C6EACF` | 狐狸左上、身体渐变亮端 |
| 玉色主体 | `#8FC4A6` | 身体中段 |
| 深玉 | `#2A745C` | 身体右下、环内阴影 |
| 玉珠 | `#E8F7ED` | 玉珠，单一实色 |
| 口鼻象牙色 | `#EBCF86` | 口鼻下的暖色高光 |
| 标记墨色 | `#000` / `#fff` | 浏览器图标在浅色与深色下的填充 |
| 浅色图块 | `#A8D9BE` | 安装图标底色、浅色预览背景 |

<a id="asset-map"></a>
## 资源对照

| 界面 | 文件 | 呈现 |
| --- | --- | --- |
| 浏览器图标 | `apps/web/public/favicon.svg`、`favicon-dark.svg` | 单色环，浅色用 `fill="#000"`、深色用 `fill="#fff"`，由 `prefers-color-scheme` 选择 |
| 安装图标 | `apps/web/public/icon-192.png`、`icon-512.png`、`icon-maskable-512.png`、`apple-touch-icon.png` | 由图块生成的 192、512、512 与 180 px |
| 图标图块源 | `apps/web/assets/app-tile.svg` | 1024 单位图块：薄荷底色、带渐变的徽标与实色玉珠；`render-app-icons.ts` 为它切圆角并缩放 maskable 变体 |
| 侧边栏标记与官方品牌位 | `packages/client/ui-primitives/src/client/LinglongMark.tsx` | `currentColor`，环体，玉珠为负形 |
| 字标 | `packages/client/ui-primitives/src/client/BrandWordmark.tsx` | 标记旁的 “AgileClaw” 轮廓字，144 × 24（不含标记为 116 × 24） |
| 空白主页标题 | `packages/client/ui-conversation/src/client/skeleton/EmptyHero.tsx` | 34 × 34，悬停时整枚徽标轻摆 |
| 运行状态 | ui-chat 包资源中的 `running-linglong@2x.png` | 28 × 28 alpha APNG，60 帧、每帧 50 ms，用作 CSS 遮罩 |
| 矢量母版 | `docs/agileclaw/brand/linglong.svg` | 1024 单位画布上的徽标，地面单独成层 |
| 紧凑标记 | `docs/agileclaw/brand/linglong-mark.svg` | 浏览器图标与 React 组件使用的 1024 单位环体路径 |

有两处带吉祥物的界面保留原图形。`ui-brand-official` 的空白主页点击装饰从采样视频图集播放鲸鱼跃出动画，`ui-settings-account` 的引导页是产品截图；两者都是栅格动画或截图而非绘制的品牌标记，重绘它们是独立的图形任务。引导页的功能图标（`onboarding-back.svg`、`onboarding-code.svg`、`onboarding-compact.svg`、`onboarding-detailed.svg`、`onboarding-office.svg`、`onboarding-standard.svg`）绘制箭头、括号和清单，不含吉祥物。`apps/web/assets/app-tile-macos.svg` 只提供图标生成器读取的 230/1024 圆角半径。各插件的字形图标是功能界面符号，不属于品牌图形。

<a id="emblem-record"></a>
## 徽标记录

母版是对权威原图的手工描摹，不是重画：狐狸环体是一条闭合路径，玉珠是一个纯色圆，光感由同色系渐变与被裁剪的模糊光带构成。[对照表](contact-sheet.png) 逐界面比较改动前后。

单色标记画了两种处理，并在 96、24、16 px 下比较：

| 标记 | 形态 | 结果 |
| --- | --- | --- |
| 玉珠挖空 | 只画狐狸环，玉珠留作负形 | **采用。** 16 px 下环体、火焰尾与头顶尖角都还在，玉珠读作狐狸环抱出的空洞 |
| 玉珠为实心圆点 | 环体加一枚 `currentColor` 圆点 | 否决。圆点几乎填满中空，24 px 时塌成一团，16 px 时玉珠消失 |

两种处理在对照表里并排展示。

<a id="toolchain"></a>
## 工具链

图形是手工编写的 SVG：三次曲线、同色系渐变，以及裁剪在环体内的模糊高光带。制作主机没有 `rsvg-convert`、ImageMagick 或 Inkscape：所有 PNG 由 `sharp`（libvips 搭配 librsvg）栅格化并渲染安装图标；动画 PNG 与[对照表](contact-sheet.png)由 Pillow 合成；“AgileClaw” 字形取自 Quicksand Bold（SIL OFL）。

编辑图块后重新生成安装图标：

```sh
pnpm --filter @agileclaw/dsh-web-frontend run render:app-icons
```

`render-app-icons.ts` 按目标边长的四倍绘制图块，再用 Lanczos 降采样。圆角变体裁出 230/1024 的圆角；maskable 变体让底色铺满边缘，并把图形缩到 0.82，使其落在平台安全圆内。

<a id="limitations"></a>
## 限制

- 母版用一层身体渐变加几条模糊光带来逼近柔光渲染，明暗过渡比权威原图更平缓。
- 浅色底上，狐狸最亮的尾尖只比地面略亮；浅色预览因此使用比玉珠更深的薄荷地面，保证玉珠不会消失。
- 单色标记只有环体，玉珠是负形，因此任何填色下玉珠都不出现。
- 旧的 128 px 照片参考已删除；`linglong-reference.png` 是唯一的原始素材。

<a id="dev-note"></a>
## 开发备注

<details>
<summary>维护者工作上下文——点击展开</summary>

[对照表](contact-sheet.png) 把每个被替换的资源与 master 中被替换的版本按实际发布尺寸并排比较，附大图预览与文件路径标注。

`LinglongMark.tsx` 保留母版画布坐标，并把 viewBox 裁到图形边界（`148 120 756 767`），使标记铺满自己的盒子而不带画布留白。`BrandWordmark.tsx` 用 `scale(24 / 767) translate(-148 -120)` 把同一条路径映射到字标左侧的 24 单位格位。`EmptyHero.tsx` 悬停时让整枚徽标绕 `526 503.5` 轻摆，`RunningLinglongTail.tsx` 用同一段边界 `viewBox="148 120 756 767"` 裁出 28 px 的 APNG。

母版把地面留在 `<g id="ground">` 里，因此浅色变体只需替换一个矩形，不必重画徽标。

</details>