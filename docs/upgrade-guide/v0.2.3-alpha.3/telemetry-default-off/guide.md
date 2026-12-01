---
kind: upgrade-guide
description: "Session-log and product telemetry default to off with no built-in collector endpoint, and product analytics defaults to disabled."
---
# Telemetry defaults to off

English | [中文](guide.zh.md)

## Change

Three telemetry surfaces changed their defaults, so an upgraded installation sends nothing until a deployment opts in.

- Session-log export ships `mode: DISABLED` and the base profile no longer carries an OTLP URL. The old default pointed at a DeepSeek collector.
- `@deepseek-ai/dsh-host-product-telemetry-otel` requires `endpoint`; the schema has no built-in destination, and its channel default is now `agileclaw_otel_report`.
- `@deepseek-ai/dsh-client-product-analytics` defaults `enabled` to `false`, and the web composition disables both product rows unless the profile is `desktop` and `DSH_PRODUCT_ANALYTICS_OTLP_URL` is set.

## Migration

1. To keep exporting Session logs, set both variables in the launching environment:

   ```sh
   DSH_TELEMETRY_MODE=FEEDBACK_ONLY
   DSH_TELEMETRY_OTLP_URL=https://collector.example.com/v1/logs
   ```

   Fixing only the mode fails at load because the endpoint is required outside `DISABLED`. `DSH_TELEMETRY_DISABLED` still overrides both.
2. Where `product-telemetry-otel` is mounted directly, add `endpoint: <your collector /v1/logs>`; a profile that omits it now fails validation instead of silently using a vendor endpoint.
3. For product analytics, set `enabled: true` in the `product-analytics` row config and supply `DSH_PRODUCT_ANALYTICS_OTLP_URL`. Confirm the resolved values with `agc --profile web --dump-config`; an empty grep for `deepseeksvc` confirms the built-in destinations are gone.