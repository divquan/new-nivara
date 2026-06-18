# Plan 10: CLI Interface

## Status

In Progress (Slice 2)

## Purpose

Provide a command-line interface for the Nivara document-to-presentation compiler, enabling headless compilation from JSON documents to multiple export formats.

## Scope

### Slice 1 -- CLI compile command (Done)

- [x] Add `@nivara/cli` package with `nivara compile` command.
- [x] Accept `--template`, `--export`, `--out` flags.
- [x] Read input JSON, validate as DocumentIR.
- [x] Invoke `runPipelineAsync()`.
- [x] Write output to file.
- [x] Return non-zero exit codes with descriptive stderr on errors.
- [x] Unit tests via `runCli()` with mock IO (no browser).

### Slice 2 -- PDF Export Integration (current)

- [ ] Add `--export pdf` support in CLI.
- [ ] Use `runPipelineAsync()` from `@nivara/app`.
- [ ] Write PDF bytes to `--out`.
- [ ] Integration test in `cli.integration.test.ts` asserts `%PDF-` header.
- [ ] Integration tests excluded from `npm test`; run via `npm run test:integration`.
- [ ] Default CLI tests avoid Chromium entirely.

## Non-Goals

- No AI provider work.
- No UI build.
- No interactive mode.

## Key Decisions

- CLI is a thin wrapper around `@nivara/app` pipeline.
- IO is abstracted via `CliIO` interface for testability.
- Integration tests write real files and require Chromium.
- Unit tests never launch a browser.

## Files

- `packages/cli/src/index.ts` -- entry point
- `packages/cli/src/compiler.ts` -- runCli implementation
- `packages/cli/tests/cli.test.ts` -- unit tests (no browser)
- `packages/cli/tests/cli.integration.test.ts` -- PDF integration test
- `packages/cli/vite.config.ts` -- vitest config (excludes integration)
- `packages/cli/vitest.integration.config.ts` -- vitest config (integration only)

## Target Commits

- `Add CLI compile command` -- Slice 1
- `Add CLI PDF export integration` -- Slice 2
