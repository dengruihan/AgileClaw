# AgileClaw

English | [中文](README.zh.md)

AgileClaw (`agc`, with `dsh` kept as an alias command) is an open-source agent harness built on the DeepSeek Harness codebase.

It is built on an **everything-is-a-plugin** architecture and powered by [Cordis](https://github.com/cordiverse/cordis), whose design is described in [_A Programming Paradigm for Spatiotemporal Composability_](https://arxiv.org/abs/2608.25512).

Documentation: [https://github.com/dengruihan/AgileClaw/](https://github.com/dengruihan/AgileClaw/)

## Developer preview

AgileClaw is in _developer preview_ and iterating rapidly. **THERE WILL BE COMPATIBILITY-BREAKING CHANGES.**

Review the [safety notice](SAFETY.md) before running the project.

## Run

### Run from `npm`

Install `Node.js`, then run:

```sh
npx @agileclaw/dsh web
```

The published package installs both `agc` and `dsh`; every command below works with either name and behaves identically.

The command starts the Web UI at `http://127.0.0.1:3080` by default and opens it in the default browser for a local launch. An SSH launch only prints the host URL because the SSH client or editor owns the local forwarded address. Pass `--no-open` to run the server without opening a browser. See [Web UI guide](docs/user/guide/index.md).

### Run from source

To run from a repository checkout:

```sh
git clone https://github.com/dengruihan/AgileClaw.git
cd AgileClaw
pnpm install
pnpm run build
pnpm agc web
```

`pnpm run build` prepares the repository artifacts. `pnpm agc web` uses those built artifacts without rebuilding.

## Community and support

- Submit feedback or bug reports through [GitHub Discussions](https://github.com/dengruihan/AgileClaw/discussions).
- Add the [`agc-plugin`](https://github.com/topics/agc-plugin) topic to your plugin repository for discoverability; community plugins published before the rename are still found under the [`dsh-plugin`](https://github.com/topics/dsh-plugin) topic.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Development

Start with the [development guide](docs/development.md) and [architecture documentation](docs/architecture.md).

`pnpm run dev:web` builds, serves, and rebuilds client bundles on source edits in one terminal, and `make help` lists the matching Make targets for the Web application; the guide's application commands section owns the full table.

For agents, follow [AGENTS.md](AGENTS.md).

## Citation

```bibtex
@misc{agileclaw2026,
  title={AgileClaw: Everything is a Plugin},
  author={DeepSeek-AI},
  year={2026},
  publisher={GitHub},
  howpublished={\url{https://github.com/dengruihan/AgileClaw}},
}
```

## License

[MIT](LICENSE)

Third-party dependencies and their licenses are disclosed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
