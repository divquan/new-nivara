# Plan 16: Release Hardening

## Status

Planned

## Purpose

Make Nivara stable enough for real use by tightening packaging, commands, documentation, and test gates.

This plan is about reliability, not new product scope.

## Scope

### Slice 1 -- Package Scripts and Build Graph

- [ ] Add root-level scripts for test/typecheck/build if missing.
- [ ] Ensure package builds run in dependency order.
- [ ] Ensure generated `dist` output is ignored or intentionally published.

### Slice 2 -- CLI Installability

- [ ] Verify `nivara` bin works after package install/link.
- [ ] Add smoke test for compiled CLI entry.
- [ ] Ensure package metadata is correct.

### Slice 3 -- Documentation

- [ ] Add quickstart: compile from `DocumentIR`.
- [ ] Add quickstart: generate from prompt with mock provider.
- [ ] Document AI SDK provider configuration.
- [ ] Document template package contract.

### Slice 4 -- CI Gates

- [ ] Deterministic tests for all packages.
- [ ] Integration tests separated and documented.
- [ ] PDF tests gated behind Chromium-capable environment.
- [ ] No live provider calls in default CI.

## Non-Goals

- No new features.
- No UI expansion.
- No new export formats.

## Acceptance Criteria

- [ ] Fresh install can run tests.
- [ ] CLI can be built and invoked.
- [ ] Docs explain the main flows.
- [ ] Default CI avoids browser/network dependencies.
- [ ] Integration CI is explicitly opt-in.

## Key Decisions

- Stability beats breadth before a public release.
- Browser and provider integrations remain separate from deterministic checks.
- Documentation must match the actual command/API names.

## Files

- root `package.json` if present or workspace scripts
- package `package.json` files
- `README.md`
- `docs/`
- CI config if present

## Target Commits

- `Add release build and test scripts` -- Slice 1
- `Harden CLI package installability` -- Slice 2
- `Add user quickstart documentation` -- Slice 3
- `Add deterministic CI gates` -- Slice 4
