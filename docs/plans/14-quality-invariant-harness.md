# Plan 14: Quality and Invariant Harness

## Status

Done (awaiting review and commit)

## Purpose

Protect the architecture as Nivara starts using real AI providers.

Once live AI output enters the system, regressions become easy:

- AI emits layout names.
- AI emits coordinates.
- AI emits slide archetypes.
- AI emits malformed JSON.
- Generated decks become empty, repetitive, or overlong.

This plan builds the regression harness that keeps the product stable.

## Scope

### Slice 1 -- Prompt Golden Set [DONE]

- [x] Add a set of representative user prompts.
- [x] Include school, business, research, pitch, and mixed-media prompts.
- [x] Generate deterministic outputs using mock provider fixtures.
- [x] Assert generated output validates as `DocumentIR`.

### Slice 2 -- Architecture Invariant Tests [DONE]

- [x] Assert AI output rejects coordinates.
- [x] Assert AI output rejects layout/template names.
- [x] Assert AI output rejects slide archetypes like problem/solution.
- [x] Assert generated content still paginates.

### Slice 3 -- Presentation Quality Checks [DONE]

- [x] Add non-subjective quality checks: non-empty title, sections, blocks, sane text lengths.
- [x] Add overflow/pagination sanity checks.
- [x] Detect repeated identical slide units where practical.

### Slice 4 -- Provider Regression Fixtures

- [x] Store sanitized raw provider responses as JSON strings in regression-set.ts.
- [x] Replay them through MockAiProvider -> parseAIDocumentIR -> validateDocumentIR -> paginateDocument.
- [x] Cover valid raw responses (school, business, pitch), envelope format, malformed JSON, coordinate pollution (x, y, width, height), layout/template pollution (block + section + document level), slide archetype pollution, and envelope-with-extra-keys.
- [x] Do not require live provider calls.

## Non-Goals

- No subjective scoring.
- No automatic design rating.
- No live network in default tests.
- No prompt contract changes unless a later review explicitly approves them.

## Acceptance Criteria

- [x] Golden prompts pass through provider mock -> adapter -> validation -> pagination.
- [x] Known bad AI outputs are rejected (coordinates, layout/template, slide archetypes, malformed JSON).
- [x] Tests fail if layout/template/coordinate leakage reappears.
- [x] Default tests remain deterministic.

## Deferred

- Export smoke tests for generated fixtures are deferred to Plan 16 CI/release hardening or app-level export coverage.

## Key Decisions

- The harness enforces architecture, not taste.
- Quality checks should be mechanical and explainable.
- Raw provider responses must be fixtures, not live calls.

## Files

- `packages/contracts/src/fixtures/prompts/`
- `packages/contracts/src/fixtures/provider-responses/regression-set.ts`
- `packages/contracts/tests/provider-invariants.test.ts`
- `packages/contracts/tests/provider-regression.test.ts`
- `packages/app/tests/generate-quality.test.ts`

## Target Commits

- `Add prompt golden set` -- Slice 1
- `Add AI architecture invariant tests` -- Slice 2
- `Add generated presentation quality checks` -- Slice 3
- `Add provider response regression fixtures` -- Slice 4
