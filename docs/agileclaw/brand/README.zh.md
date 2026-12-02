---
description: "玲珑吉祥物、它的配色，以及承载重绘品牌图形产品的全部界面。"
---

# 玲珑品牌图形

[English](README.md) | 中文

## 概述

玲珑是 AgileClaw 的吉祥物：一只半透明的玉石水晶狐狸，边缘发出淡绿光，双耳高耸，尾巴卷曲蓬松，端坐在深色地面上。角色由[渲染头图](linglong-hero-dark.png)承载；Web 客户端、侧边栏品牌位和聊天运行状态绘制的是同一比例下的剪影精简版。本页把每个文件对应到绘制它的界面，并记录图形如何生成与栅格化。

![深色地面上的玉石水晶狐狸玲珑](linglong-hero-dark.png)

## 目录

- [形象与配色](#character-and-palette)
- [资源对照](#asset-map)
- [生成记录](#generation-record)
- [工具链](#toolchain)
- [限制](#limitations)
- [开发备注](#dev-note)

-----

<a id="character-and-palette"></a>
## 形象与配色

[linglong-reference.jpg](linglong-reference.jpg) 是唯一的原始素材：一张 128 × 128 的吉祥物照片。1024 px 的头图由文生图模型按这个角色生成：[linglong-hero-dark.png](linglong-hero-dark.png) 保留照片中的深色地面，[linglong-hero-light.png](linglong-hero-light.png) 把同一渲染抠到浅色底上，[linglong-hero-cutout.png](linglong-hero-cutout.png) 去掉背景供安装图标使用。矢量标记把同一比例缩成单一颜色，因此紧凑标记只保留双耳、头部、肩部和尾部羽状弧，在 16 px 下仍可辨认；水晶切面、轮廓光和眼睛只在图形渲染尺寸超过 96 px 时出现。

配色固定取自参考照片。

| 令牌 | 取值 | 用途 |
| --- | --- | --- |
| 深色地面 | `#07261D` | 头图地面、安装图块、深色预览 |
| 玉石主体 | `#156349` | 主剪影填充 |
| 水晶高光 | `#2E946E` | 身体左上高光 |
| 轮廓光 | `#9BF2C9` | 发光外缘、安装图块光晕 |
| 亮部 | `#EEFFF7` | 眼睛、切面描边 |

<a id="asset-map"></a>
## 资源对照

| 界面 | 文件 | 呈现 |
| --- | --- | --- |
| 头图，深色地面 | `linglong-hero-dark.png` | 参考角色 1024 px 渲染 |
| 头图，浅色地面 | `linglong-hero-light.png` | 同一渲染抠图后放在浅色底上 |
| 头图抠图 | `linglong-hero-cutout.png` | 透明底 916 × 928 px，安装图标的图形来源 |
| 候选对照 | `generated/candidates.png` | 全部候选与参考图并排 |
| 浏览器图标 | `apps/web/public/favicon.svg`、`favicon-dark.svg` | 单色标记，浅色用 `fill="#000"`、深色用 `fill="#fff"`，由 `prefers-color-scheme` 选择 |
| 安装图标 | `apps/web/public/icon-192.png`、`icon-512.png`、`icon-maskable-512.png`、`apple-touch-icon.png` | 192、512、512 与 180 px：头图抠图叠在玉石图块上 |
| 图标图块源 | `apps/web/assets/app-tile.svg` | 1024 单位玉石底色；`render-app-icons.ts` 为它切圆角、合成头图并裁出 maskable 变体 |
| 侧边栏标记与官方品牌位 | `packages/client/ui-primitives/src/client/LinglongMark.tsx` | `currentColor`，24 × 24 |
| 字标 | `packages/client/ui-primitives/src/client/BrandWordmark.tsx` | 标记旁的 “AgileClaw” 轮廓字，144 × 24（不含标记为 116 × 24） |
| 空白主页标题 | `packages/client/ui-conversation/src/client/skeleton/EmptyHero.tsx` | 34 × 34，悬停时摇尾 |
| 运行状态 | ui-chat 包资源中的 `running-linglong@2x.png` | 28 × 28 alpha APNG，60 帧、每帧 50 ms，用作 CSS 遮罩 |
| 矢量母版 | `docs/agileclaw/brand/linglong.svg` | 24 单位网格上的完整形象，按 1024 px 渲染 |
| 紧凑标记 | `docs/agileclaw/brand/linglong-mark.svg` | 浏览器图标与 React 组件使用的 24 单位标记 |

有两处带吉祥物的界面保留原图形。`ui-brand-official` 的空白主页点击装饰从采样视频图集播放鲸鱼跃出动画，`ui-settings-account` 的引导页是产品截图；两者都是栅格动画或截图而非绘制的品牌标记，重绘它们是独立的图形任务。引导页的功能图标（`onboarding-back.svg`、`onboarding-code.svg`、`onboarding-compact.svg`、`onboarding-detailed.svg`、`onboarding-office.svg`、`onboarding-standard.svg`）绘制箭头、括号和清单，不含吉祥物。`apps/web/assets/app-tile-macos.svg` 只提供图标生成器读取的 230/1024 圆角半径。各插件的字形图标是功能界面符号，不属于品牌图形。

<a id="generation-record"></a>
## 生成记录

2026-12-02 通过 `text-generate-image` MCP 服务（百炼 `qwen-image` 文生图与图像编辑）产出了八张候选。最初的提示词只描述玉晶狐狸，未使用参考图；后续提示词逐个锁定标记所需的构图。

提示词原文：

```text
C1 — gen: A small jade crystal fox mascot, translucent pale-green translucent jade sculpture with luminous rim light, very tall pointed ears, curled fluffy tail, seated centered on a dark ground, soft glow, full body, clean dark background
C2 — gen: A translucent jade-crystal fox spirit mascot, full body seated upright and centered, body of pale mint-green faceted crystal glowing from within, bright luminous rim light along every edge, two very tall pointed ears with visible crystal facets, narrow glowing eyes, a large fluffy tail curling in a spiral up beside its hip, seated on a dark reflective ground, deep dark green background, studio photograph of a glass jade sculpture, soft glow, symmetrical, high detail, no text
C3 — edit on C1: Make the body translucent green jade crystal with visible internal facets and strong pale mint rim light, and give it a large curled fluffy tail spiralling beside the body.
C4 — gen: A translucent jade crystal fox mascot seated upright, head turned three quarters to its left, big fluffy tail curling as a huge spiral plume on its left side, very tall pointed ears with pale-green crystal facets, narrow luminous eyes, thick white-mint chest ruff, glowing rim light along every facet edge, seated on a dark reflective ground, deep dark green background, studio product photograph of a glass jade sculpture, soft volumetric glow, full body centered, high detail, no text
C5 — gen (selected): A translucent jade crystal fox mascot statue sitting frontally, centered in frame with even margins, both tall pointed ears upright, calm narrow glowing mint eyes looking at the viewer, thick white-mint chest ruff, body of pale green faceted crystal with luminous rim light along every edge, a large fluffy plume tail curling in a spiral around its left hip, seated on a dark reflective ground, deep dark green background, studio product photograph of a carved jade sculpture, soft glow, symmetrical composition, full body, high detail, no text
C6 — gen: the C5 prompt with the plume "around its right hip"
C7 — gen: A chubby translucent jade crystal fox spirit seated on a dark floor, frontal view, very tall pointed ears with green inner facets, narrow glowing eyes, short snout, faceted crystal fur all over the body, an enormous fluffy plume tail sweeping up and curling on its left side, bright white-mint rim light on every edge, deep emerald green shadows, dark green background, glowing green reflection on the floor, ethereal, high detail, full body centered, no text
```

入选的是 C5。它同时满足三个约束：正对镜头、水平居中的全身构图能承受方形图标裁切；尾部羽状弧与参考图同侧；身体是带切面、四缘都有轮廓光的水晶，而不是其他提示词产出的实心石雕或光纤质感的表面。C4 的水晶质感和尾羽最好，但头部是侧脸，无法支撑对称标记。C2 和 C6 的尾羽在右侧，与参考图相反。C1 和 C3 看着像不透明的石雕。C7 的剪影最接近参考图，但表面是光纤毛发而非切面。完整对比见 [generated/candidates.png](generated/candidates.png)。

<a id="toolchain"></a>
## 工具链

头图来自文生图 MCP 服务；可直接调整的标记是 24 单位网格上手工编写的 SVG 路径，按头图比例描摹。制作主机没有 `rsvg-convert`、ImageMagick 或 Inkscape：所有 PNG 由 `sharp`（libvips 搭配 librsvg）栅格化，安装图标由它合成；动画 PNG、候选对照与[对照表](contact-sheet.png)由 Pillow 合成，“AgileClaw” 字形取自 Quicksand Bold（SIL OFL）。

图块或头图变化后重新生成安装图标：

```sh
pnpm --filter @agileclaw/dsh-web-frontend run render:app-icons
```

`render-app-icons.ts` 按目标边长的四倍绘制图块，把 `linglong-hero-cutout.png` 以固定视觉比例叠在上面，再用 Lanczos 降采样。圆角变体裁出 230/1024 的圆角；maskable 变体让图块铺满边缘，并把头图缩到 0.75，使其落在平台安全圆内。

<a id="limitations"></a>
## 限制

- 头图是 1024 px 栅格。它就是参考保真度的上限，超过该尺寸会变软；清晰的可缩放介质是矢量母版。
- 抠图按亮度生成蒙版，深色晶体内部保留部分透明。放在浅色底上时，角色比照片中的雕塑更透。
- 标记是剪影。切面细节在约 96 px 以下不可见，这是有意为之。

<a id="dev-note"></a>
## 开发备注

<details>
<summary>维护者工作上下文——点击展开</summary>

[对照表](contact-sheet.png) 把每个被替换的资源与 master 中被替换的版本按实际发布尺寸并排比较，附大图预览与文件路径标注。

参考图与头图的尾巴都在观众左侧，因此紧凑标记、浏览器图标和运行状态把尾巴画在这一侧；重绘前的标记画在右侧。`LINGLONG_MARK_PATHS` 的顺序有实际作用：索引 0 是尾部羽状弧，`EmptyHero.tsx` 以 `12.9 22.2` 处尾根为轴旋转它来实现悬停摇尾。`RunningLinglongTail.tsx` 用 `viewBox="4.2 8 9.2 14.8"` 裁出同一段尾羽，`running-linglong@2x.png` 把这个裁切按 28 px、60 帧渲染。

`image_edit` 只接受公网图片地址，因此 128 px 参考图无法直接送入模型：data URL 会以 `InvalidParameter` 拒绝；生成候选的百炼地址可用，但会话中途账号不再提供编辑与融合服务（`当前MCP未开通订单` 与请求超时）。后续在有可用参考图地址时，可以对参考图本身跑一遍编辑与融合路径。

</details>