---
description: "玲珑吉祥物、它的配色，以及承载重绘品牌图形产品的全部界面。"
---

# 玲珑品牌图形

[English](README.md) | 中文

## 概述

玲珑是 AgileClaw 的吉祥物：一只半透明的玉石水晶狐狸，边缘发出淡绿光，双耳高耸，尾巴卷曲蓬松，端坐在深色地面上。Web 客户端、侧边栏品牌位和聊天运行状态都绘制这套图形。本页把每个文件对应到绘制它的界面，并记录图形如何绘制与栅格化。

![深色地面上的玉石水晶狐狸玲珑](preview/linglong-dark.png)

## 目录

- [形象与配色](#character-and-palette)
- [资源对照](#asset-map)
- [工具链](#toolchain)
- [限制](#limitations)
- [开发备注](#dev-note)

-----

<a id="character-and-palette"></a>
## 形象与配色

[linglong-reference.jpg](linglong-reference.jpg) 是唯一的原始素材：一张 128 × 128 的吉祥物照片。它保留在本目录作为视觉参考；不存在矢量原稿。绘制以剪影优先：紧凑标记只保留双耳、头部、肩部和尾部月牙，因此 16 px 下仍可辨认；水晶切面、轮廓光和眼睛只在图形渲染尺寸超过 96 px 时出现。

配色固定取自参考照片。

| 令牌 | 取值 | 用途 |
| --- | --- | --- |
| 深色地面 | `#07261D` | 身体阴影、深色地面预览 |
| 玉石主体 | `#156349` | 主剪影填充 |
| 水晶高光 | `#2E946E` | 身体左上高光 |
| 轮廓光 | `#9BF2C9` | 发光外缘 |
| 亮部 | `#EEFFF7` | 眼睛、切面描边 |

<a id="asset-map"></a>
## 资源对照

| 界面 | 文件 | 呈现 |
| --- | --- | --- |
| 浏览器图标 | `apps/web/public/favicon.svg`、`favicon-dark.svg` | 单色标记，浅色用 `fill="#000"`、深色用 `fill="#fff"`，由 `prefers-color-scheme` 选择 |
| 安装图标 | `apps/web/public/icon-192.png`、`icon-512.png`、`icon-maskable-512.png`、`apple-touch-icon.png` | 由图块生成 192、512、512 与 180 px |
| 图标图块源 | `apps/web/assets/app-tile.svg` | 1024 单位图块；`render-app-icons.ts` 裁出圆角与 maskable 变体 |
| 侧边栏标记与官方品牌位 | `packages/client/ui-primitives/src/client/LinglongMark.tsx` | `currentColor`，24 × 24 |
| 字标 | `packages/client/ui-primitives/src/client/BrandWordmark.tsx` | 标记旁的 “AgileClaw” 轮廓字，144 × 24（不含标记为 116 × 24） |
| 空白主页标题 | `packages/client/ui-conversation/src/client/skeleton/EmptyHero.tsx` | 34 × 34，悬停时摇尾 |
| 运行状态 | ui-chat 包资源中的 `running-linglong@2x.png` | 28 × 28 alpha APNG，60 帧、每帧 50 ms，用作 CSS 遮罩 |
| 矢量母版 | `docs/agileclaw/brand/linglong.svg` | 24 单位网格上的完整形象，按 1024 px 渲染 |
| 紧凑标记 | `docs/agileclaw/brand/linglong-mark.svg` | 浏览器图标与 React 组件使用的 24 单位标记 |

有两处带吉祥物的界面保留原图形。`ui-brand-official` 的空白主页点击装饰从采样视频图集播放鲸鱼跃出动画，`ui-settings-account` 的引导页是产品截图；两者都是栅格动画或截图而非绘制的品牌标记，重绘它们是独立的图形任务。引导页的功能图标（`onboarding-back.svg`、`onboarding-code.svg`、`onboarding-compact.svg`、`onboarding-detailed.svg`、`onboarding-office.svg`、`onboarding-standard.svg`）绘制箭头、括号和清单，不含吉祥物。`apps/web/assets/app-tile-macos.svg` 只提供图标生成器读取的 230/1024 圆角半径。各插件的字形图标是功能界面符号，不属于品牌图形。

<a id="toolchain"></a>
## 工具链

图形是在 24 单位网格上手工编写的 SVG 路径。制作主机没有 `rsvg-convert`、ImageMagick 或 Inkscape：所有 PNG 由 `sharp`（libvips 搭配 librsvg）栅格化，动图与[对照表](contact-sheet.png)由 Pillow 合成，“AgileClaw” 字形取自 Quicksand Bold（SIL OFL），经 fontkit 转为轮廓。曾尝试用百炼图像生成制作更丰富的头图，但当前账号不可用（HTTP 400），因此矢量母版是唯一的图形来源。

编辑图块后重新生成安装图标：

```sh
pnpm --filter @agileclaw/dsh-web-frontend run render:app-icons
```

<a id="limitations"></a>
## 限制

- 头图是平面矢量图形。它接近参考照片的切面透光感，但不逐像素一致。
- 标记是剪影。切面细节在约 96 px 以下不可见，这是有意为之。

<a id="dev-note"></a>
## 开发备注

<details>
<summary>维护者工作上下文——点击展开</summary>

[对照表](contact-sheet.png) 把每个被替换的资源与重绘前提交中的版本按实际发布尺寸并排比较，附大图预览与文件路径标注。配色、剪影以及紧凑标记与头图的分工记录在上文；图形本身保存在 SVG 中，SVG 即可编辑的源文件。

</details>