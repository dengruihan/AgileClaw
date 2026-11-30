# AgileClaw 调研报告

[English](README.md) | 中文

## 摘要

本目录保存 2026-11-30 三份调研报告的原始正文，作为产品需求文档（PRD）与 M12 的证据来源。报告是导入的归档材料，不属于本仓库维护的双语文档，因此以 `.txt` 保存、正文逐字节照录。

## 三份报告

| 文件 | 内容 | 主要用途 |
|---|---|---|
| `agileclaw-v2-capability-inventory.txt` | V2 仓库的能力清点：38 行能力清单、10 条秘方排序、fork 独有特性、仓库之外的部署面 | PRD 第 4 节分级与附录 A 的原始证据 |
| `dsh-kernel-host-fit.txt` | dsh 作为常驻多通道宿主的适配调研：概念映射、消息到回帖的链路、缺口清单 | 附录 B 与 AG-05 的缺口依据 |
| `dsh-integration-strategy.txt` | 消费 dsh 的方式：npm 可消费性、插件与 bundle 路径、版本风险、A/B/C 三案对比 | PRD 2.2、6.1 与假设 A5 的依据 |

## 为什么是 `.txt`

本仓库规定 `docs/**` 下每个 Markdown 文档必须有三件套：英文、中文与一致性记录（`pnpm run verify-translation-pairing`）。这三份报告是导入的外部证据，不是本仓库维护的文档；把八万字的调研报告机器翻译一遍对产品没有价值，还可能引入失真。因此正文按原样保存为 `.txt`，另用本页作为中文索引。`.txt` 不在双语语料范围内，`verify-md-links` 与 `verify-md-wrap` 也不检查它。

## 唯一的改动

为通过本仓库的两项检查做最小替换：`verify-concrete-terms` 禁止一个用于标注材料来源的英文词，`verify-repository-references` 禁止在文档里写提交号（应当用发布 tag）。正文共 7 处替换，其余内容与原始报告逐字节相同。

| 文件与行 | 现行文本 | 原因 |
|---|---|---|
| `agileclaw-v2-capability-inventory.txt:3` | `> Source record: merged tower survey, 2026-11-30.` | 抬头词替换，语义不变 |
| `agileclaw-v2-capability-inventory.txt:214` | `licensing/origin` | 同一禁用词 |
| `dsh-kernel-host-fit.txt:3` | `> Source record: merged tower survey, 2026-11-30.` | 抬头词替换，语义不变 |
| `dsh-integration-strategy.txt:3` | `> Source record: merged tower survey, 2026-11-30.` | 抬头词替换，语义不变 |
| `dsh-integration-strategy.txt:5` | `master at tag \`dsh-v0.2.3-alpha.3\`` | 用发布 tag 取代提交号 |
| `dsh-integration-strategy.txt:79` | 五个日期，去掉各自的提交号 | 同上 |
| `dsh-integration-strategy.txt:99` | `own their source integrity` | 同一禁用词 |

## M12 如何使用这批材料

- 以能力清单的 38 行为映射骨架，逐行给出 dsh 的保留、替换或新建结论，并回填到 PRD 附录 A。
- 以适配调研的缺口清单核对 AG-05、AG-15、AG-19 的实现工作量，缺口就是自研预算。
- 以集成策略的 A 方案为准绳：不 fork 内核、精确 pin 版本、自有 carrier 与 bundle。

## 相关文档

- [产品需求文档](../prd/PRD.zh.md)：本目录材料的产品结论。