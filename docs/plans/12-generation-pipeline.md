# Plan 12: Prompt Generation Pipeline

## Status

Completed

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

### Slice 2 -- Generate Presentation Use Case

- [x] Add `generatePresentationFromPrompt()`.
- [x] Accept prompt, provider, templateId, and optional exportFormat.
- [x] Internally call `generateDocumentFromPrompt()`.
- [x] On success, pass `DocumentIR` through `runPipelineAsync`.
- [x] Preserve generation errors separately from pipeline errors.
- [x] Return structured result with slides, template, export, and rawText.

### Slice 3 -- Trace Metadata (completed)

- [x] Add optional generation metadata: provider id, model id, generatedAt.
- [x] Do not put provider metadata inside `DocumentIR`.
- [x] Keep export payloads stable unless explicitly requested.
- [x] Presentation generation reuses document-generation metadata (single `generatedAt` per generation).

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

- [x] Metadata is available to callers.
- [x] Metadata does not alter `DocumentIR`.
- [x] Tests assert metadata is optional and stable.
- [x] Presentation result reuses document-generation metadata object.

## Key Decisions

- Generation pipeline lives above contracts and app orchestration, not inside templates/exporters.
- AI owns content meaning only.
- Nivara validates before pagination or rendering.
- Provider errors and compiler errors stay distinguishable.

## Files

- `packages/app/src/generate.ts` -- generateDocumentFromPrompt, generatePresentationFromPrompt, GenerationMeta
- `packages/app/tests/generate.test.ts` -- 22 unit tests (9 doc gen + 9 pres gen + 4 meta)
- `packages/app/tests/generate.integration.test.ts` -- PDF only if needed

## Target Commits

- `Add prompt to DocumentIR generation pipeline` -- Slice 1 (carried out)
- `Add prompt to presentation pipeline` -- Slice 2
- `Add generation trace metadata` -- Slice 3
