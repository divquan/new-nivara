# Plan 03: AI Document Adapter

## Status

Next

## Purpose

Create the boundary between raw AI output and trusted Nivara `DocumentIR`.

The adapter is the first production-facing safety gate. Nothing from the AI should enter pagination or rendering until it passes this layer.

## Scope

- [ ] Add a package or module for AI adapter code.
- [ ] Accept unknown raw JSON from an AI response.
- [ ] Normalize expected response envelopes if needed.
- [ ] Validate the candidate object with `validateDocumentIR`.
- [ ] Return a trusted `DocumentIR`.
- [ ] Return useful structured errors for invalid output.
- [ ] Add fixtures for valid and invalid AI outputs.
- [ ] Add tests for contract-safe and contract-unsafe AI outputs.

## Non-Goals

- Do not call an AI provider yet.
- Do not build prompt generation yet.
- Do not render slides.
- Do not add template-specific repair logic.

## Proposed API

```ts
type ParseAIDocumentResult =
  | { ok: true; document: DocumentIR }
  | { ok: false; error: AIDocumentParseError };

function parseAIDocumentIR(raw: unknown): ParseAIDocumentResult;
```

## Acceptance Criteria

- [ ] Valid raw Document IR is accepted.
- [ ] Common AI response wrappers can be unwrapped only if explicitly supported.
- [ ] Layout/template/slide-type pollution is rejected.
- [ ] Invalid outputs produce actionable errors.
- [ ] Tests run without network access.

## Target Commit

`Add AI document IR adapter`
