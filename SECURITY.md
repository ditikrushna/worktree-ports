# Security policy

Worktree ports is a trusted-worker Orca plugin. After a person approves it, the
worker can run local commands and open workspaces. Treat security reports as
sensitive.

## Supported versions

| Version | Supported |
| ------- | --------- |
| 0.1.x   | Yes       |

## Reporting a vulnerability

Please report security issues privately. Do not open a public GitHub issue.

Use [GitHub private vulnerability reporting](https://github.com/ditikrushna/worktree-ports/security/advisories/new).

Include:

- The plugin version and Orca version
- Steps to reproduce
- The impact you observed
- Any suggested fix, if you have one

You should receive an acknowledgement within 7 days. Please give the maintainer
time to investigate and release a fix before any public disclosure.

## Scope

Reports are in scope when they involve this plugin’s code, manifest,
capabilities, or the way it invokes the Orca CLI.

Out of scope:

- Vulnerabilities in Orca itself. Report those to the Orca project.
- Issues that require a person to approve a malicious plugin they wrote.
- Denial of service from scanning a machine that already has many listeners,
  unless the plugin makes that scan unbounded or unsafe.
