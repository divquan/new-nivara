# Plan 11: AI Provider Gateway

## Status

In Progress (Slice 2)

## Purpose

Define a stable provider boundary between Nivara and external AI models, enabling user prompts to flow through an AI provider, be parsed by the existing DocumentIR adapter, and enter the compiler pipeline without coupling Nivara to any specific API.

This plan creates the provider contract. It does not create the end-user generation command yet.

## Scope

### Slice 1 -- Provider Contract (current)

- [x] Define `AiProvider` interface with `generate(input: GenerateDocumentInput): Promise<GenerateDocumentResult>`.
- [x] Define `GenerateDocumentInput` and `GenerateDocumentResult` types.
- [x] Implement `MockAiProvider` that returns a hardcoded valid DocumentIR JSON string.
- [x] Wire mock output through `parseAIDocumentIR` -> `validateDocumentIR` in tests.
- [x] No hardcoded OpenAI/Anthropic dependency.
- [x] No prompt/schema changes.
- [x] No slide/template/layout language.

### Slice 2 -- Provider Error Contract

- [ ] Define `AiProviderError` discriminated union.
- [ ] Represent provider failure, empty output, malformed output, and schema-invalid output distinctly.
- [ ] Preserve raw provider text when available.
- [ ] Add tests for all error codes using `MockAiProvider`.

### Slice 3 -- AI SDK Provider Adapter

- [ ] Add an AI SDK-backed provider behind the `AiProvider` interface.
- [ ] Use the existing prompt contract from Plan 04.
- [ ] Keep provider/model/API key configuration outside source code.
- [ ] Use AI SDK model providers through configuration, starting with an OpenAI-compatible model.
- [ ] Do not import or depend on the official OpenAI SDK directly.
- [ ] Add tests with mocked network/client responses only.
- [ ] No live network calls in default tests.

### Slice 4 -- Provider Selection

- [ ] Add provider registry/factory.
- [ ] Support selecting `mock` and `ai-sdk`.
- [ ] Validate missing configuration before generation.
- [ ] Keep provider selection independent of templates/export formats.

### Slice 2 -- Provider Error Contract (current)

- [x] Replace string-only provider failures with `AiProviderError` discriminated union.
- [x] Distinguish `PROVIDER_FAILURE`, `EMPTY_OUTPUT`, `MALFORMED_OUTPUT`, `SCHEMA_INVALID`.
- [x] Preserve raw provider text where available.
- [x] All tests local and deterministic.

### Future Slices

- [ ] Anthropic or other provider adapters.
- [ ] Additional AI SDK model providers.
- [ ] Streaming support.
- [ ] Token budgeting and retry policy.

## Non-Goals

- No UI build.
- No CLI `generate` command yet.
- No PPTX/Figma parsing.
- No template-specific logic.
- No prompt contract changes.
- No live provider calls in default tests.

## Acceptance Criteria

### Slice 1

- [ ] Mock provider returns raw AI text.
- [ ] Raw AI text is parsed by the existing adapter.
- [ ] Parsed output validates as `DocumentIR`.
- [ ] Invalid mock output returns a structured error in tests.
- [ ] No `DocumentIR`, prompt, template, or export contract changes.

### Slice 2

- [ ] Provider failures are inspectable without string parsing.
- [ ] Malformed AI output is distinct from schema-invalid AI output.
- [ ] Raw text is preserved for debugging when available.

### Slice 3

- [ ] AI SDK provider uses the same `AiProvider` interface.
- [ ] Official OpenAI SDK is not present in the dependency graph.
- [ ] Default tests mock provider responses.
- [ ] No API keys or live calls are required for default tests.

### Slice 4

- [ ] Provider factory can create mock provider deterministically.
- [ ] Provider factory reports missing AI SDK model/provider config cleanly.
- [ ] Provider choice does not affect templates or exporters.

## Key Decisions

- Provider interface lives near the existing AI adapter.
- Raw provider output feeds through the existing adapter and validation pipeline.
- Mock provider returns golden-quality AI text for deterministic testing.
- AI SDK is the first real-provider integration boundary; Nivara code must not couple directly to the OpenAI SDK.
- No streaming support in the initial interface.
- AI owns meaning only; design stays in templates.

## Files

- `packages/contracts/src/provider.ts` -- provider interface, types, mock provider
- `packages/contracts/tests/provider.test.ts`
- provider adapter files if Slice 3 introduces a separate package/module

## Target Commits

- `Add AI provider gateway contract` -- Slice 1
- `Add AI provider error contract` -- Slice 2
- `Add AI SDK provider adapter` -- Slice 3
- `Add AI provider selection` -- Slice 4
