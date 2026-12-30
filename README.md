# Worktree ports

[![CI](https://github.com/ditikrushna/worktree-ports/actions/workflows/ci.yml/badge.svg)](https://github.com/ditikrushna/worktree-ports/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Orca plugin](https://img.shields.io/badge/Orca-plugin-111111.svg)](https://orca.dev/plugins)

An Orca plugin that shows which local port belongs to which worktree, then opens that preview.

![Worktree ports listing servers from two worktrees and opening the portfolio preview](images/cover.png)

When several agents each start a dev server, Orca’s built-in Ports tab only covers the focused worktree. This panel lists every local worktree server, grouped by worktree, and **Open preview** focuses the owning worktree in Orca’s browser.

## Features

- Lists local workspace HTTP servers across open worktrees
- Groups each server under the worktree that owns it
- Opens the preview in that worktree’s Orca browser
- Copies a preview URL to the clipboard
- Refreshes from the panel button, the command palette, or while the panel stays visible

The plugin does not stop processes, assign ports, or forward SSH ports.

## Requirements

- Orca 1.4.248 or newer
- Local worktrees on this machine
- On Linux, `wl-copy`, `xclip`, or `xsel` to copy preview URLs

## Install

```sh
orca plugin install ditikrushna/worktree-ports
```

On Linux, use `orca-ide` in place of `orca`.

Approve the requested access, then open **Worktree ports** in the right sidebar.

## How it works

1. The panel asks the worker for the current port list.
2. The worker reads open workspaces, then runs `orca ports --all --worktree path:<workspace>`.
3. Workspace servers are grouped by worktree path.
4. **Open preview** focuses that worktree and opens the URL in Orca’s browser.

## Project layout

```text
worktree-ports/
├── orca-plugin.json     Plugin manifest, panel, command, and listing images
├── images/              Icon, cover, and screenshots
├── src/
│   ├── panel/           Sidebar UI and panel tests
│   ├── worker/          Port scan, preview open, clipboard, and Orca CLI calls
│   └── shared/          Grouping helpers and panel/worker types
├── scripts/             Cross-platform Orca CLI helper
└── .github/             CI, release, issue, and pull request templates
```

Start with `src/panel/panel.tsx` for the UI and `src/worker/worker.ts` for the scan.

## Develop

```sh
npm ci --ignore-scripts
npm run types
npm run ci
npm run dev
```

`npm run types` writes plugin typings into `.orca/types/`. `npm run dev` asks for
approval the first time.

See [CONTRIBUTING.md](CONTRIBUTING.md) for setup, checks, and pull request notes.

## Contributing

Issues and pull requests are welcome. Start with
[good first issues](https://github.com/ditikrushna/worktree-ports/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22),
then follow [CONTRIBUTING.md](CONTRIBUTING.md). Please also read the
[Code of Conduct](CODE_OF_CONDUCT.md) and [security policy](SECURITY.md).

## License

MIT
