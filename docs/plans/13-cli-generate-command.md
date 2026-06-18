# Plan 13: CLI Generate Command

## Status

Planned

## Purpose

Expose the full product loop from the command line:

```text
nivara generate "Climate change in Ghana" --provider mock --template reference --export pdf --out deck.pdf
```

This moves Nivara from "compile existing DocumentIR" to "generate a presentation from a user prompt."

## Scope

### Slice 1 -- Mock Generate Command

- [ ] Add `nivara generate <prompt>`.
- [ ] Support `--provider mock`.
- [ ] Support `--template`.
- [ ] Support `--export json|html|print-html`.
- [ ] Support `--out`.
- [ ] Use Plan 12 generation pipeline.
- [ ] Default tests use mock provider and no browser.

### Slice 2 -- AI SDK Generate Command

- [ ] Support `--provider ai-sdk`.
- [ ] Read AI SDK provider/model/API key settings from environment or config.
- [ ] Fail cleanly when configuration is missing.
- [ ] Do not run live provider tests by default.
- [ ] Do not depend on the official OpenAI SDK directly.

### Slice 3 -- PDF Generate Integration

- [ ] Support `--export pdf`.
- [ ] Keep tests integration-only.
- [ ] Assert output starts with `%PDF-`.

## Non-Goals

- No UI.
- No provider secrets in source.
- No prompt/schema changes.
- No template-specific generation.

## Acceptance Criteria

### Slice 1

- [ ] Mock generate writes JSON.
- [ ] Mock generate writes HTML.
- [ ] Mock generate writes PrintHTML.
- [ ] Missing prompt exits with code `1`.
- [ ] Missing template exits with the existing missing-template code.
- [ ] Provider errors map to stable CLI exit codes.
- [ ] Default tests do not use Chromium or network.

### Slice 2

- [ ] Missing AI SDK config exits non-zero with stable marker.
- [ ] Mocked AI SDK response can produce a valid deck.
- [ ] Live provider calls are opt-in only.

### Slice 3

- [ ] PDF generate command writes PDF bytes.
- [ ] PDF generate test lives in integration config.
- [ ] Default tests remain deterministic.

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
- `Add CLI generate PDF integration` -- Slice 3
