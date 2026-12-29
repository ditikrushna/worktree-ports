# Worktree ports

[![CI](https://github.com/ditikrushna/worktree-ports/actions/workflows/ci.yml/badge.svg)](https://github.com/ditikrushna/worktree-ports/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Orca plugin](https://img.shields.io/badge/Orca-plugin-111111.svg)](https://orca.dev/plugins)

An Orca plugin that shows which local port belongs to which worktree, then opens that preview.

When several agents each start a dev server, Orca’s built-in Ports tab only covers the focused worktree. This panel lists every local worktree server, grouped by worktree, and **Open preview** focuses the owning worktree in Orca’s browser.

## Requirements

- Orca 1.4.248 or newer
- Local worktrees on this machine

The plugin does not stop processes, assign ports, or forward SSH ports.

## Install

```sh
orca plugin install ditikrushna/worktree-ports
```

On Linux, use `orca-ide` in place of `orca`.

Approve the requested access, then open **Worktree ports** in the right sidebar.

## Develop

```sh
npm ci --ignore-scripts
npm run types
npm run ci
npm run dev
```

`npm run types` writes plugin typings into `.orca/types/`. `npm run dev` asks for
approval the first time. The worker runs `orca ports --all --worktree path:<workspace>`
and `orca browser tab create` through the Orca CLI.

See [CONTRIBUTING.md](CONTRIBUTING.md) for setup, checks, and pull request notes.

## Contributing

Issues and pull requests are welcome. Start with
[good first issues](https://github.com/ditikrushna/worktree-ports/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22),
then follow [CONTRIBUTING.md](CONTRIBUTING.md). Please also read the
[Code of Conduct](CODE_OF_CONDUCT.md) and [security policy](SECURITY.md).

## License

MIT
