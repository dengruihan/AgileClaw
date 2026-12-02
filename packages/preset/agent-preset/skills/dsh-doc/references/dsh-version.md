# AgileClaw version and `engines.agileclaw`

Read the running AgileClaw version before writing a version requirement. With `cordis_inspect`, pass `query: { platform: 'host', provider: 'Runtime', method: 'getVersion' }` and use the returned `version`; installation and activation check plugins against exactly this version. Otherwise use the version that `references/locate-docs.md` identifies. A `package.json` under the profile's `node_modules`, a lockfile, or an unrelated checkout may be an older copy and does not identify the running version.

Declare the versions the plugin supports as a SemVer range in `engines.agileclaw`, the primary spelling for host-side compatibility checks. `engines.dsh` is the pre-rename spelling; a plugin that still declares it is read the same way, and market indexes keep the literal `dsh` field. Use the running version as the lower bound, copied exactly with any prerelease suffix: for a running `0.2.2-alpha.2`, `^0.2.2` rejects it, while `^0.2.2-alpha.2` accepts it.

```json
{ "engines": { "agileclaw": "^0.2.2-alpha.2" } }
```

Prerelease versions take part in matching, so `^0.2.2-alpha.2` accepts `0.2.2-rc.1`, `0.2.2`, and `0.2.9`, but not `0.3.0`. When `engines.agileclaw` is present it alone decides; AgileClaw peer dependencies are then ignored. Without it, a legacy `engines.dsh` range decides the same way; with neither, every `@agileclaw/dsh` or `@agileclaw/dsh-*` range in `peerDependencies` must match. An empty, invalid, or `workspace:` range in `engines.agileclaw` rejects every version; a non-string value makes the manifest malformed. A plugin without either declaration loads on any version. A refusal returns the `incompatible-version` code with `runtimeVersion` and the unmet `requirements`; correct the range rather than requesting a version exemption for a plugin you are writing.
