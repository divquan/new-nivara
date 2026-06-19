# Plan 13: CLI Generate Command

## Status

Done

## Purpose

Expose the full product loop from the command line:

```text
nivara generate "Climate change in Ghana" --provider mock --template reference --export pdf --out deck.pdf
```

This moves Nivara from "compile existing DocumentIR" to "generate a presentation from a user prompt."

## Scope

### Slice 1 -- Mock Generate Command [DONE]

- [x] Add `nivara generate <prompt>`.
- [x] Support `--provider mock`.
- [x] Support `--template`.
- [x] Support `--export json|html|print-html`.
- [x] Support `--out`.
- [x] Use Plan 12 generation pipeline.
- [x] Default tests use mock provider and no browser.

### Slice 2 -- AI SDK Generate Command [DONE]

- [x] Support `--provider ai-sdk`.
- [x] Read AI SDK provider/model/API key settings from environment or config.
- [x] Fail cleanly when configuration is missing.
- [x] Do not run live provider tests by default.
- [x] Do not depend on the official OpenAI SDK directly.

### Slice 3 -- PDF Generate Integration [DONE]

- [x] Support `--export pdf`.
- [x] Keep tests integration-only.
- [x] Assert output starts with `%PDF-`.

## Non-Goals

- No UI.
- No provider secrets in source.
- No prompt/schema changes.
- No template-specific generation.

## Acceptance Criteria

### Slice 1 [DONE]

- [x] Mock generate writes JSON.
- [x] Mock generate writes HTML.
- [x] Mock generate writes PrintHTML.
- [x] Missing prompt exits with code `1`.
- [x] Missing template exits with code `4`.
- [x] Provider errors map to stable CLI exit codes.
- [x] Default tests do not use Chromium or network.

### Slice 2 [DONE]

- [x] Missing AI SDK config exits with code 2 and DEEPSEEK_API_KEY marker.
- [x] Fake provider factory produces valid JSON deck and receives correct config.
- [x] No live provider calls in unit tests (DI-injected fake factory).

### Slice 3 [DONE]

- [x] PDF generate command writes PDF bytes starting with %PDF-.
- [x] PDF generate test lives in integration config.
- [x] Default tests remain deterministic.

## Key Decisions

- `compile` consumes `DocumentIR`.
- `generate` consumes a natural language prompt.
- Both commands use the same app pipeline after `DocumentIR` exists.
- Provider configuration is a CLI concern, not a template/export concern.
- The CLI exposes Nivara provider IDs (`mock`, `ai-sdk`), not vendor SDK implementation details.

## Files

- `packages/cli/src/compiler.ts`
- `packages/cli/src/generate.ts` if split becomes useful
- `packages/cli/tests/generate.test.ts`
- `packages/cli/tests/generate.integration.test.ts`

## Target Commits

- `Add CLI generate command with mock provider` -- Slice 1
- `Add AI SDK provider selection to CLI generate` -- Slice 2
- `Add CLI generate PDF integration` -- Slice 3 [DONE]
