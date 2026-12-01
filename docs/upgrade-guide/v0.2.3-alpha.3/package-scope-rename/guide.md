---
kind: upgrade-guide
description: "Every published package moves from the @deepseek-ai scope to @agileclaw, so plugin imports and manifest keys must be rewritten."
---
# Package names move to `@agileclaw`

English | [中文](guide.zh.md)

## Change

Every package this repository publishes moves from `@deepseek-ai/<name>` to `@agileclaw/<name>`. Short names, directory layout, versions, and dependency ranges are unchanged: `@deepseek-ai/dsh-session` is now `@agileclaw/dsh-session`, the vendored framework follows the same rule (`@deepseek-ai/cordis` is now `@agileclaw/cordis`), and the native launcher packages are `@agileclaw/node-addon-system*`. The old names receive no further releases.

The change reaches four surfaces. Module imports of any harness package, in a plugin or a build script, are the first. The second is a plugin's `package.json`: `dependencies`, `devDependencies`, `peerDependencies`, and `optionalDependencies` keys, plus the `engines.agileclaw` range. Third, a profile's `package.json` names its bundles under `agileclaw.profile.bundles`; reads still accept the previous `dsh.profile` key. Fourth, `cordis.yml` rows that name a framework plugin package, such as `@deepseek-ai/cordis-plugin-timer`, must use the new name; the `cordis:group` and `cordis:include` builtin prefixes are unchanged.

## Migration

1. Rewrite the scope in your sources and manifests, including every `package.json` dependency section:

   ```sh
   grep -rl --exclude-dir=node_modules '@deepseek-ai/' . | grep -v libreoffice-kit | xargs sed -i 's|@deepseek-ai/|@agileclaw/|g'
   ```

   Leave `@deepseek-ai/libreoffice-kit` alone: the office engine is published from another repository and keeps its name.
2. Install again so the lockfile names the new packages: `pnpm install`.
3. Confirm the plugin loads: `agc plugin --profile web list` shows your plugin, and `agc --profile web --dump-config` composes it without a resolution error.

An import you miss still resolves: the launcher answers `@deepseek-ai/dsh-*` and `@deepseek-ai/cordis` from the same installed packages, so both spellings load one module instance. That compatibility covers those two name families only, and it is not a substitute for step 1, because `@deepseek-ai/schemastery`, `@deepseek-ai/cosmokit`, and the `@deepseek-ai/cordis-plugin-*` packages have no alias.
