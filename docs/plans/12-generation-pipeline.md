# Plan 12: Prompt Generation Pipeline

## Status

In Progress (Slice 2)

## Purpose

Connect natural language prompts to the existing compiler without weakening the template-agnostic architecture.

Target flow:

```text
user prompt
  -> AiProvider
  -> raw model text
  -> existing AI adapter/parser
  -> validated DocumentIR
  -> app pipeline
```

This plan creates the product-level generation function. It does not add a UI and does not call a live provider by default.

## Scope

### Slice 1 -- Generate Document Use Case

- [x] Add `generateDocumentFromPrompt()` in `packages/app/src/generate.ts`.
- [x] Accept `{ prompt, provider }`.
- [x] Call `provider.generate()`.
- [x] Parse provider output using the existing AI adapter.
- [x] Validate parsed `DocumentIR`.
- [x] Return `{ ok: true, document, rawText } | { ok: false, error }`.
- [x] Distinguish `EMPTY_OUTPUT`, `PROVIDER_FAILURE`, `MALFORMED_OUTPUT`, `SCHEMA_INVALID`.
- [x] Tests use mock providers only.

### Slice 2 -- Generate Presentation Use Case (current)

- [x] Add `generatePresentationFromPrompt()`.
- [x] Accept prompt, provider, templateId, and optional exportFormat.
- [x] Internally call `generateDocumentFromPrompt()`.
- [x] On success, pass `DocumentIR` through `runPipelineAsync`.
- [x] Preserve generation errors separately from pipeline errors.
- [x] Return structured result with slides, template, export, and rawText.

- [ ] Add `generatePresentationFromPrompt()`.
- [ ] Accept prompt, provider, templateId, and optional export format.
- [ ] Generate `DocumentIR`.
- [ ] Run existing app pipeline.
- [ ] Return slides/template/export result.
- [ ] Preserve provider and pipeline errors separately.

### Slice 3 -- Trace Metadata

- [ ] Add optional generation metadata: provider id, model id, generatedAt, raw response id if available.
- [ ] Do not put provider metadata inside `DocumentIR`.
- [ ] Keep export payloads stable unless explicitly requested.

## Non-Goals

- No live provider calls in default tests.
- No UI.
- No CLI changes yet.
- No prompt contract changes.
- No template-specific generation.

## Acceptance Criteria

### Slice 1

- [x] Valid mock output returns validated `DocumentIR`.
- [x] Malformed mock output returns structured parse error.
- [x] Schema-invalid mock output returns structured validation error.
- [x] Provider failure returns structured provider error.
- [x] Provider empty output returns structured empty error.
- [x] AI output cannot include coordinates/layout/template keys without rejection.
- [x] Raw text preserved in success and error cases.

### Slice 2

- [x] Prompt can produce slides through the app pipeline.
- [x] Missing template returns pipeline error.
- [x] JSON/HTML/PrintHTML exports work through generated content.
- [x] PDF remains integration-only.
- [x] Generation errors (PROVIDER_FAILURE, MALFORMED_OUTPUT, etc.) surface through the result, not as pipeline errors.

### Slice 3

- [ ] Metadata is available to callers.
- [ ] Metadata does not alter `DocumentIR`.
- [ ] Tests assert metadata is optional and stable.

## Key Decisions

- Generation pipeline lives above contracts and app orchestration, not inside templates/exporters.
- AI owns content meaning only.
- Nivara validates before pagination or rendering.
- Provider errors and compiler errors stay distinguishable.

## Files

- `packages/app/src/generate.ts` -- generateDocumentFromPrompt implementation
- `packages/app/tests/generate.test.ts` -- 9 unit tests
- `packages/app/tests/generate.integration.test.ts` -- PDF only if needed

## Target Commits

- `Add prompt to DocumentIR generation pipeline` -- Slice 1 (carried out)
- `Add prompt to presentation pipeline` -- Slice 2
- `Add generation trace metadata` -- Slice 3
