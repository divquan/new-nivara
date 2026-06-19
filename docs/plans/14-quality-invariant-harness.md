# Plan 14: Quality and Invariant Harness

## Status

In Progress (Slice 4)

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

- [ ] Store sanitized raw provider responses.
- [ ] Replay them through adapter/validation.
- [ ] Do not require live provider calls.

## Non-Goals

- No subjective scoring.
- No automatic design rating.
- No live network in default tests.
- No prompt contract changes unless a later review explicitly approves them.

## Acceptance Criteria

- [ ] Golden prompts pass through provider mock -> adapter -> validation -> pagination.
- [ ] Known bad AI outputs are rejected.
- [ ] Export smoke tests pass for generated fixtures.
- [ ] Tests fail if layout/template/coordinate leakage reappears.
- [ ] Default tests remain deterministic.

## Key Decisions

- The harness enforces architecture, not taste.
- Quality checks should be mechanical and explainable.
- Raw provider responses must be fixtures, not live calls.

## Files

- `packages/contracts/src/fixtures/prompts/`
- `packages/contracts/src/fixtures/provider-responses/`
- `packages/contracts/tests/provider-invariants.test.ts`
- `packages/app/tests/generate-quality.test.ts`

## Target Commits

- `Add prompt golden set` -- Slice 1
- `Add AI architecture invariant tests` -- Slice 2
- `Add generated presentation quality checks` -- Slice 3
- `Add provider response regression fixtures` -- Slice 4
