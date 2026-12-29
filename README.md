# Worktree ports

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

Approve the requested access, then open **Worktree ports** in the right sidebar.

## Develop

```sh
orca plugin validate .
orca plugin test .
orca plugin check .
orca plugin dev load .
```

`dev load` asks for approval the first time. The worker runs `orca ports --all` and `orca browser tab create` through the Orca CLI.

## License

MIT
