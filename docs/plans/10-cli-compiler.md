# Plan 10: CLI Compiler

## Status

In Progress (Slice 2)

## Purpose

Expose Nivara as a usable document-to-presentation compiler from the command line.

The core libraries now exist:

```text
DocumentIR
  -> validate/paginate
  -> resolve template
  -> export
```

Plan 10 turns that into an external interface:

```text
nivara compile input.json --template reference --export html --out deck.html
```

This is the first real user-facing compiler entry point. It should prove that Nivara can be driven by another process, script, or future UI without reaching into internal packages.

## Scope

### Slice 1 -- Compile Command

- [x] Create `packages/cli`.
- [x] Add a `nivara` executable with a `compile` command.
- [x] Accept an input JSON file containing `DocumentIR`.
- [x] Accept `--template <id>`.
- [x] Accept `--export <json|html|print-html>`.
- [x] Accept `--out <path>`.
- [x] Parse and validate the input as `DocumentIR`.
- [x] Run `@nivara/app` pipeline.
- [x] Write exported artifact to disk.
- [x] Return non-zero exit codes for expected failures.
- [x] No AI-provider integration.
- [x] No frontend UI.
- [x] No template-specific logic.

### Slice 2 -- PDF Integration Command

- [ ] Support `--export pdf` through the async pipeline.
- [ ] Keep PDF tests in an integration test suite.
- [ ] Do not make default CLI tests depend on Chromium.

### Future Slices

- [ ] Add `nivara templates` command to list registered template IDs.
- [ ] Add optional pretty JSON error output.
- [ ] Add stdin/stdout support.
- [ ] Add real package binary wiring for installed usage.

## Non-Goals

- No LLM/provider calls.
- No prompt changes.
- No `DocumentIR` schema changes.
- No PPTX/Figma parsing.
- No frontend workspace UI.
- No template-specific slide archetypes.

The CLI consumes the existing stable contracts. It must not introduce coordinates, layouts, template names, or semantic slide types into the AI/content layer.

## Acceptance Criteria

### Slice 1

- [x] `nivara compile input.json --template reference --export json --out deck.json` writes JSON export.
- [x] `nivara compile input.json --template reference --export html --out deck.html` writes HTML export.
- [x] `nivara compile input.json --template reference --export print-html --out deck.print.html` writes print HTML export.
- [x] Invalid JSON exits non-zero with a clear error.
- [x] Invalid `DocumentIR` exits non-zero with validation details.
- [x] Unknown template exits non-zero with `MISSING_TEMPLATE`.
- [x] Unsupported/missing export format exits non-zero with a clear error.
- [x] Default tests do not require Chromium.
- [x] Tests use golden fixtures and temporary output paths.

### Slice 2

- [ ] `--export pdf` writes PDF bytes through `runPipelineAsync`.
- [ ] PDF CLI tests live in an integration suite.
- [ ] Default `npm test` remains deterministic.

## Key Decisions

- CLI lives in `packages/cli` so product entry-point code stays separate from the core app orchestrator.
- CLI uses `@nivara/app`; it does not duplicate pagination, template lookup, or exporter selection.
- JSON/HTML/PrintHTML are default-test formats.
- PDF is integration-only because it depends on Playwright/Chromium.
- Input validation should use the existing contracts package, not ad hoc shape checks.
- Output writing should be explicit through `--out`; no implicit file creation beyond the requested path.

## Error Model

The CLI should map known failures to stable exit codes:

- `0` -- success
- `1` -- invalid command/arguments
- `2` -- input read or JSON parse failure
- `3` -- invalid `DocumentIR`
- `4` -- missing template
- `5` -- export failure

The exact stderr copy can evolve, but tests should assert the exit code and at least one stable error marker.

## Files

- `packages/cli/package.json`
- `packages/cli/src/index.ts` -- executable entry
- `packages/cli/src/compile.ts` -- compile command implementation
- `packages/cli/src/errors.ts` -- CLI error mapping
- `packages/cli/tests/compile.test.ts`
- `packages/cli/tests/compile.integration.test.ts` -- PDF only
- `packages/cli/vite.config.ts`
- `packages/cli/vitest.integration.config.ts`

## Target Commits

- `Add CLI compile command` -- Slice 1
- `Add CLI PDF integration export` -- Slice 2
