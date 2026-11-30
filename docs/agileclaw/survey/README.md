# AgileClaw survey reports

English | [中文](README.zh.md)

## Summary

This directory keeps the original text of three survey reports dated 2026-11-30 as the evidence behind the product requirements document (PRD) and mission M12. The reports are imported archive material rather than maintained repository documentation, so they are stored as `.txt` with their bodies copied verbatim.

## The three reports

| File | Content | Primary use |
|---|---|---|
| `agileclaw-v2-capability-inventory.txt` | The V2 repository inventory: a 38-row capability list, the 10-item ranking, fork-only features, and the deployment surface outside the repository | Source evidence for the tiers in section 4 of the PRD and for appendix A |
| `dsh-kernel-host-fit.txt` | How well dsh fits as a resident multi-channel host: concept mapping, the message-to-reply path, and the gap list | Basis for appendix B and the AG-05 gaps |
| `dsh-integration-strategy.txt` | How to consume dsh: npm consumability, the plugin and bundle path, version risk, and the A/B/C comparison | Basis for PRD 2.2, 6.1, and assumption A5 |

## Why `.txt`

This repository requires every Markdown document under `docs/**` to exist as a triple: English, Chinese, and a consistency record (`pnpm run verify-translation-pairing`). These three reports are imported external evidence rather than maintained documentation; machine-translating eighty thousand characters of survey text creates no product value and risks distortion. The bodies therefore stay as `.txt`, and this page is the Chinese index. `.txt` is outside the bilingual corpus, and neither `verify-md-links` nor `verify-md-wrap` checks it.

## The only edit

Minimal replacements for two repository checks: `verify-concrete-terms` forbids one English word used to label where material came from, and `verify-repository-references` forbids commit numbers in documentation (a release tag belongs there instead). Seven replacements are made in the bodies; everything else is byte-identical to the original reports.

| File and line | Current text | Reason |
|---|---|---|
| `agileclaw-v2-capability-inventory.txt:3` | `> Source record: merged tower survey, 2026-11-30.` | Header word replaced, meaning unchanged |
| `agileclaw-v2-capability-inventory.txt:214` | `licensing/origin` | The same blocked word |
| `dsh-kernel-host-fit.txt:3` | `> Source record: merged tower survey, 2026-11-30.` | Header word replaced, meaning unchanged |
| `dsh-integration-strategy.txt:3` | `> Source record: merged tower survey, 2026-11-30.` | Header word replaced, meaning unchanged |
| `dsh-integration-strategy.txt:5` | `master at tag \`dsh-v0.2.3-alpha.3\`` | A release tag replaces a commit number |
| `dsh-integration-strategy.txt:79` | Five dates, each without its commit number | Same as above |
| `dsh-integration-strategy.txt:99` | `own their source integrity` | The same blocked word |

## How M12 uses this material

- Use the 38 rows of the capability inventory as the skeleton of the mapping, deciding keep, replace, or build for each row and feeding the result back into appendix A of the PRD.
- Use the gap list of the fit survey to size AG-05, AG-15, and AG-19; a gap is a self-build budget line.
- Use option A of the integration survey as the rule: do not fork the core, pin exact versions, and own the carrier and the bundles.

## Related documentation

- [Product requirements document](../prd/PRD.md): the product conclusions drawn from this material.