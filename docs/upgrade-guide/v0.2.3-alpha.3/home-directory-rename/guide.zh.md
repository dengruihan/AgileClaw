---
kind: upgrade-guide
description: "用户数据默认目录从 ~/.dsh 改为 ~/.agileclaw，AGILECLAW_HOME 取代 DSH_HOME 成为主覆盖变量。"
---
# 用户数据迁移到 `~/.agileclaw`

[English](guide.md) | 中文

## 变更

用户数据默认根目录从 `~/.dsh` 改为 `~/.agileclaw`。profile、凭据、设置、会话、附件、缓存与匿名用户 id 都放在该根目录下，因此升级后的机器一开始就是空的 harness home，找不到原有数据。`AGILECLAW_HOME` 是主覆盖变量；`AGILECLAW_HOME` 未设置时仍接受 `DSH_HOME` 作为别名，显式的 profile `dshHome` 依旧优先于两者。当 `~/.dsh` 存在而 `~/.agileclaw` 不存在时，`agc` 会打印一行提示，指出旧目录以及指回它的变量。不会自动迁移或复制任何内容。

## 迁移

1. 若要继续使用原有数据，把新变量指向旧目录：

   ```sh
   export AGILECLAW_HOME=~/.dsh
   ```

   若脚本或服务已经导出 `DSH_HOME=~/.dsh`，保留它即可，解析结果相同。只有在不想使用覆盖变量时才把 `~/.dsh` 整体移动到 `~/.agileclaw`；必须整目录移动，才能让会话、凭据与 profile 保持在一起。
2. 确认解析出的根目录：`agc --profile web --dump-config` 会组合所设根目录下的 profile；设置 `AGILECLAW_HOME` 或存在 `~/.agileclaw` 之后，`agc` 不再打印旧目录提示。
3. 重启常驻服务与 shell，让子进程导出同一根目录。模型 shell 调用仍以 `DSH_HOME` 作为该 shell 变量。
