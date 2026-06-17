# Plan 09: App Pipeline Orchestrator

## Status

Done

## Purpose

Make Nivara usable as a complete document-to-presentation compiler by tying together contracts (DocumentIR, pagination), the template registry, and the export engine into one small orchestration layer.

## Scope

### Slice 1 -- Core Pipeline (current)

- [x] Define `PipelineInput` and `PipelineResult` types.
- [x] Implement `runPipeline()` accepting `{ document, templateId, exportFormat? }`.
- [x] Paginate `DocumentIR` into `SlideUnit[]` via `paginateDocument`.
- [x] Resolve template by `templateId` from the registry.
- [x] Fail cleanly with structured errors if template is missing.
- [x] Optionally export using existing exporters.
- [x] No AI prompt changes or template-specific logic.

## Non-Goals

- No React rendering or preview in the pipeline.
- No new export formats.
- No AI adapter changes.

## Acceptance Criteria

### Slice 1

- [x] `runPipeline()` paginates DocumentIR into SlideUnit[].
- [x] `runPipeline()` resolves template by templateId.
- [x] Missing templateId produces a PipelineError with MISSING_TEMPLATE code.
- [x] Optional exportFormat produces ExportResult.
- [x] Tests use golden fixtures and registered templates.
- [x] All existing tests still pass.

## Key Decisions

- Pipeline lives in its own `@nivara/app` package to avoid circular dependencies.
- Pipeline is synchronous for JSON/HTML exporters; PDF export returns a Promise (caller awaits).
- Template resolution uses `@nivara/preview`'s registry (templates must be registered before pipeline runs).
- Pipeline errors use a discriminated union `PipelineError` for inspectable failures.

## Files

- `packages/app/src/pipeline.ts` -- orchestrator
- `packages/app/src/index.ts` -- package exports
- `packages/app/tests/pipeline.test.ts` -- orchestrator tests
- `docs/plans/09-app-pipeline.md` -- this plan

## Target Commits

- `Add app pipeline orchestrator` -- Slice 1
