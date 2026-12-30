# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project follows [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- Copy button on each server that copies its preview URL.

## [0.1.2] - 2026-12-29

### Added

- Listing icon, cover, and screenshots for the plugin page.

### Changed

- Grouped source files into `src/panel`, `src/worker`, and `src/shared`.
- Documented the project layout and scan flow in the README.

## [0.1.1] - 2026-12-29

### Added

- Contributor docs, issue templates, and CI for validate, check, test, and typecheck.

### Fixed

- Port scan now names an open local workspace, so the panel can list servers from the plugin worker.

## [0.1.0] - 2026-12-29

### Added

- Worktree ports panel that lists local servers grouped by worktree.
- Open preview, which focuses the owning worktree and opens the URL in Orca’s browser.
- Refresh command and automatic refresh while the panel is visible.
