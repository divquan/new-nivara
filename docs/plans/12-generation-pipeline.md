# Plan 12: Prompt Generation Pipeline

## Status

Planned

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

- [ ] Add `generateDocumentFromPrompt()`.
- [ ] Accept `{ prompt, provider }`.
- [ ] Call `provider.generate()`.
- [ ] Parse provider output using the existing AI adapter.
- [ ] Validate parsed `DocumentIR`.
- [ ] Return `{ ok: true, document, rawText } | { ok: false, error }`.
- [ ] Tests use mock providers only.

### Slice 2 -- Generate Presentation Use Case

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

- [ ] Valid mock output returns validated `DocumentIR`.
- [ ] Malformed mock output returns structured parse error.
- [ ] Schema-invalid mock output returns structured validation error.
- [ ] Provider failure returns structured provider error.
- [ ] AI output cannot include coordinates/layout/template keys without rejection.

### Slice 2

- [ ] Prompt can produce slides through the app pipeline.
- [ ] Missing template returns pipeline error.
- [ ] JSON/HTML/PrintHTML exports work through generated content.
- [ ] PDF remains integration-only.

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

- `packages/app/src/generate.ts`
- `packages/app/tests/generate.test.ts`
- `packages/app/tests/generate.integration.test.ts` -- PDF only if needed

## Target Commits

- `Add prompt to DocumentIR generation pipeline` -- Slice 1
- `Add prompt to presentation pipeline` -- Slice 2
- `Add generation trace metadata` -- Slice 3
