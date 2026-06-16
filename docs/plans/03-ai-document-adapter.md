# Plan 03: AI Document Adapter

## Status

Done

## Purpose

Create the boundary between raw AI output and trusted Nivara `DocumentIR`.

The adapter is the first production-facing safety gate. Nothing from the AI should enter pagination or rendering until it passes this layer.

## Scope

- [x] Add a package or module for AI adapter code.
- [x] Accept unknown raw JSON from an AI response.
- [x] Normalize expected response envelopes if needed.
- [x] Validate the candidate object with `validateDocumentIR`.
- [x] Return a trusted `DocumentIR`.
- [x] Return useful structured errors for invalid output.
- [x] Add fixtures for valid and invalid AI outputs.
- [x] Add tests for contract-safe and contract-unsafe AI outputs.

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

- [x] Valid raw Document IR is accepted.
- [x] Common AI response wrappers can be unwrapped only if explicitly supported.
- [x] Layout/template/slide-type pollution is rejected.
- [x] Invalid outputs produce actionable errors.
- [x] Tests run without network access.

## Target Commit

`Add AI document IR adapter`
