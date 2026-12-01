---
kind: upgrade-guide
description: "所有发布包从 @deepseek-ai scope 迁移到 @agileclaw，插件导入与 manifest 键需要改写。"
---
# 包名迁移到 `@agileclaw`

[English](guide.md) | 中文

## 变更

本仓库发布的每个包都从 `@deepseek-ai/<name>` 迁移到 `@agileclaw/<name>`。短名、目录结构、版本号和依赖 range 均不变：`@deepseek-ai/dsh-session` 现在是 `@agileclaw/dsh-session`，vendored 框架遵循同一规则（`@deepseek-ai/cordis` 现在是 `@agileclaw/cordis`），native 启动器包为 `@agileclaw/node-addon-system*`。旧包名不再发布新版本。

这次变更涉及四个面。第一是插件或构建脚本中对任意 harness 包的模块导入。第二是插件的 `package.json`：`dependencies`、`devDependencies`、`peerDependencies` 和 `optionalDependencies` 的键，以及 `engines.agileclaw` 的 range。第三是 profile 的 `package.json`，它在 `agileclaw.profile.bundles` 下列出 bundle；读取仍然接受旧的 `dsh.profile` 键。第四是 `cordis.yml` 中引用框架插件包的行，例如 `@deepseek-ai/cordis-plugin-timer` 必须使用新名字；`cordis:group` 和 `cordis:include` 这两个内置前缀不变。

## 迁移

1. 改写源码与 manifest 中的 scope，包括每个 `package.json` 的依赖段：

   ```sh
   grep -rl --exclude-dir=node_modules '@deepseek-ai/' . | grep -v libreoffice-kit | xargs sed -i 's|@deepseek-ai/|@agileclaw/|g'
   ```

   不要改写 `@deepseek-ai/libreoffice-kit`：office 引擎由另一个仓库发布，保留原名。
2. 重新安装，让 lockfile 记录新的包名：`pnpm install`。
3. 确认插件可加载：`agc plugin --profile web list` 能看到你的插件，且 `agc --profile web --dump-config` 在组合时没有解析错误。

遗漏的导入仍可解析：启动器会用已安装的同名包回应 `@deepseek-ai/dsh-*` 和 `@deepseek-ai/cordis`，两种拼写加载同一个模块实例。该兼容只覆盖这两个名字族，不能替代第 1 步，因为 `@deepseek-ai/schemastery`、`@deepseek-ai/cosmokit` 和 `@deepseek-ai/cordis-plugin-*` 没有别名。
