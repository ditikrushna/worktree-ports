# Contributing

Thanks for helping with Worktree ports. This plugin lists local servers for every
open worktree and opens the matching preview.

Please read the [Code of Conduct](CODE_OF_CONDUCT.md) before you take part.

## Ways to contribute

- Fix a bug or pick up a [good first issue](https://github.com/ditikrushna/worktree-ports/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22)
- Add tests for grouping, preview URLs, or panel behavior
- Improve docs
- Review a pull request

Search existing issues before opening a new one. For a larger change, comment on
the issue first so two people do not build the same thing.

## Requirements

- [Orca](https://orca.dev) 1.4.248 or newer
- Node.js 20.6 or newer
- Git

On Linux the CLI is `orca-ide`. This repository’s npm scripts pick `orca` or
`orca-ide` for you. You can also set `ORCA_CLI_COMMAND`.

## Setup

```sh
git clone https://github.com/ditikrushna/worktree-ports.git
cd worktree-ports
npm ci --ignore-scripts
npm run types
```

`npm run types` writes Orca’s plugin typings into `.orca/types/`. That folder is
generated and gitignored.

Load a development copy into a running Orca:

```sh
npm run dev
```

The first load asks you to approve the plugin’s access.

## Checks

Run these before you open a pull request:

```sh
npm run validate
npm run check
npm test
npm run typecheck
```

Or run the same set with `npm run ci`. Run `npm run inspect` on a clean checkout
before `npm ci`: inspect refuses the symbolic links npm creates in
`node_modules/`.

CI repeats those checks on Linux, Windows, and macOS against a pinned Orca
release, and also against the minimum supported Orca on Linux.

## Project layout

| Path | Role |
| --- | --- |
| `orca-plugin.json` | Manifest, panel, command, capabilities, and listing images |
| `images/` | Icon, cover, and screenshots for the plugin page |
| `src/panel/` | Sidebar UI, panel tests, and the live check scenario |
| `src/worker/` | Port scan, preview open, commands, and Orca CLI calls |
| `src/shared/` | Grouping helpers and panel/worker request types |
| `scripts/orca.mjs` | Picks `orca` or `orca-ide` for npm scripts |

Keep panel and worker messages in `src/shared/protocol.ts`. Prefer pure helpers in
`src/shared/ports.ts` so grouping stays easy to test.

## Pull requests

1. Fork the repository and create a branch from `main`.
2. Make the smallest change that solves one issue.
3. Add or update tests for behavior you change.
4. Update `README.md` or `CHANGELOG.md` when the user-facing behavior changes.
5. Open a pull request that links the issue and describes how you tested it.

A pull request should:

- Pass `npm run ci`
- Keep the plugin free to install and use
- Avoid extra capabilities unless the issue requires them
- Leave SSH forwarding, process stop, and port assignment out unless the issue
  explicitly covers that work

## Scope

The current plugin:

- Lists local workspace HTTP servers
- Groups them by worktree
- Opens a preview in Orca’s browser

It does not stop processes, assign ports, or forward SSH ports. Issues that
change that scope should say so in the title and description.

## Releases

Maintainers bump `version` in `orca-plugin.json` and `package.json`, update
`CHANGELOG.md`, and tag `vX.Y.Z` to match. Orca’s community catalog reads public
repositories tagged with the `orca-plugin` topic.
