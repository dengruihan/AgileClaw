---
kind: upgrade-guide
description: "会话日志与产品遥测默认关闭且不再内置 collector 地址，产品埋点默认禁用。"
---
# 遥测默认关闭

[English](guide.md) | 中文

## 变更

三处遥测默认值发生变化，升级后的安装不再发送任何数据，除非部署方主动开启。

- 会话日志导出的默认 `mode` 为 `DISABLED`，基础 profile 不再携带 OTLP 地址。旧默认值指向 DeepSeek 的 collector。
- `@deepseek-ai/dsh-host-product-telemetry-otel` 要求提供 `endpoint`；schema 不再内置目的地，channel 默认值改为 `agileclaw_otel_report`。
- `@deepseek-ai/dsh-client-product-analytics` 的 `enabled` 默认为 `false`；Web 组合只有在 profile 为 `desktop` 且设置了 `DSH_PRODUCT_ANALYTICS_OTLP_URL` 时才启用两条产品遥测行。

## 迁移

1. 若要继续导出会话日志，在启动环境中同时设置两个变量：

   ```sh
   DSH_TELEMETRY_MODE=FEEDBACK_ONLY
   DSH_TELEMETRY_OTLP_URL=https://collector.example.com/v1/logs
   ```

   只设置 mode 会在加载时失败，因为 `DISABLED` 之外的模式要求提供地址。`DSH_TELEMETRY_DISABLED` 仍会覆盖两者。
2. 直接挂载 `product-telemetry-otel` 时，补上 `endpoint: <你的 collector /v1/logs>`；省略它的 profile 现在会校验失败，而不是静默使用厂商地址。
3. 产品埋点需要在 `product-analytics` 行配置里设置 `enabled: true`，并提供 `DSH_PRODUCT_ANALYTICS_OTLP_URL`。用 `agc --profile web --dump-config` 确认解析结果；搜索 `deepseeksvc` 无匹配即可确认内置目的地已移除。