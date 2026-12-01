---
kind: upgrade-guide
description: "The default user-data directory moves from ~/.dsh to ~/.agileclaw, and AGILECLAW_HOME replaces DSH_HOME as the primary override."
---
# User data moves to `~/.agileclaw`

English | [中文](guide.zh.md)

## Change

User data now defaults to `~/.agileclaw` instead of `~/.dsh`. Profiles, credentials, settings, sessions, attachments, caches, and the anonymous user id live under that root, so a machine that upgrades starts with an empty harness home and does not find the previous data. `AGILECLAW_HOME` is the primary override; `DSH_HOME` is still honoured as an alias when `AGILECLAW_HOME` is unset, and an explicit profile `dshHome` still wins over both. When `~/.dsh` exists and `~/.agileclaw` does not, `agc` prints one line naming the old directory and the variable that points back at it. Nothing is migrated or copied automatically.

## Migration

1. Point the new variable at the existing data to keep using it:

   ```sh
   export AGILECLAW_HOME=~/.dsh
   ```

   Keep `DSH_HOME=~/.dsh` instead when scripts or services already export it; it resolves the same root. Move `~/.dsh` to `~/.agileclaw` only when you want the new default without an override, and move the whole directory so sessions, credentials, and profiles stay together.
2. Confirm the resolved root: `agc --profile web --dump-config` composes the profile under the root you set, and `agc` prints no legacy-home hint once `AGILECLAW_HOME` is set or `~/.agileclaw` exists.
3. Restart long-running services and shells so children export the same root. Model shell calls still receive `DSH_HOME` as the shell variable.
