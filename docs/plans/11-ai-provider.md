# Plan 11: AI Provider Gateway

## Status

Completed

## Purpose

Define a stable provider boundary between Nivara and external AI models, enabling user prompts to flow through an AI provider, be parsed by the existing DocumentIR adapter, and enter the compiler pipeline without coupling Nivara to any specific API.

This plan creates the provider contract. It does not create the end-user generation command yet.

## Scope

### Slice 1 -- Provider Contract

- [x] Define `AiProvider` interface with `generate(input: GenerateDocumentInput): Promise<GenerateDocumentResult>`.
- [x] Define `GenerateDocumentInput` and `GenerateDocumentResult` types.
- [x] Implement `MockAiProvider` that returns a hardcoded valid DocumentIR JSON string.
- [x] Wire mock output through `parseAIDocumentIR` -> `validateDocumentIR` in tests.
- [x] No hardcoded OpenAI/Anthropic dependency.
- [x] No prompt/schema changes.
- [x] No slide/template/layout language.

### Slice 2 -- Provider Error Contract

- [x] Define `AiProviderError` discriminated union.
- [x] Represent provider failure, empty output, malformed output, and schema-invalid output distinctly.
- [x] Preserve raw provider text when available.
- [x] Add tests for all error codes using `MockAiProvider`.

### Slice 3 -- AI SDK Provider Adapter (current)

- [x] Add `@nivara/providers` package with `AiSdkProvider` behind the `AiProvider` interface.
- [x] Use the existing prompt contract from Plan 04.
- [x] Configurable via constructor (apiKey, model, baseURL) with `DEEPSEEK_API_KEY` env var fallback.
- [x] Use `ai` SDK with `@ai-sdk/deepseek` provider.
- [x] Default model is `deepseek-v4-flash`.
- [x] Do not use `@ai-sdk/openai` for the default adapter.
- [x] Tests mock `generateText` from `ai` -- no live network calls in default tests.
- [x] Unit tests cover successful generation, EMPTY_OUTPUT (empty/whitespace), PROVIDER_FAILURE (Error/non-Error), env var fallback, prompt content, and custom config.

### Slice 4 -- Provider Selection (completed)

- [x] Add `createProvider()` factory in `packages/providers/src/factory.ts`.
- [x] Support selecting `mock` and `ai-sdk`.
- [x] Validate missing configuration before generation (throws `ProviderSelectionError` with `MISSING_CONFIG` code).
- [x] Unknown provider type throws `ProviderSelectionError` with `UNKNOWN_PROVIDER` code.
- [x] Keep provider selection independent of templates/export formats.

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

- [x] Mock provider returns raw AI text.
- [x] Raw AI text is parsed by the existing adapter.
- [x] Parsed output validates as `DocumentIR`.
- [x] Invalid mock output returns a structured error in tests.
- [x] No `DocumentIR`, prompt, template, or export contract changes.

### Slice 2

- [x] Provider failures are inspectable without string parsing.
- [x] Malformed AI output is distinct from schema-invalid AI output.
- [x] Raw text is preserved for debugging when available.

### Slice 3

- [x] AI SDK provider uses the same `AiProvider` interface.
- [x] Default adapter uses `@ai-sdk/deepseek`.
- [x] `@ai-sdk/openai` is not present in the dependency graph.
- [x] `@ai-sdk/openai` is not used by the default adapter.
- [x] Default tests mock provider responses.
- [x] No API keys or live calls are required for default tests.

### Slice 4

- [x] Provider factory can create mock provider deterministically.
- [x] Provider factory reports missing AI SDK model/provider config cleanly.
- [x] Provider choice does not affect templates or exporters.

## Key Decisions

- Provider interface lives near the existing AI adapter.
- Raw provider output feeds through the existing adapter and validation pipeline.
- Mock provider returns golden-quality AI text for deterministic testing.
- AI SDK is the first real-provider integration boundary; Nivara code must not couple directly to any vendor SDK.
- `@ai-sdk/deepseek` is the default provider adapter.
- No streaming support in the initial interface.
- AI owns meaning only; design stays in templates.

## Files

- `packages/contracts/src/provider.ts` -- provider interface, types, mock provider
- `packages/contracts/tests/provider.test.ts`
- `packages/providers/src/ai-sdk-provider.ts` -- AiSdkProvider implementation
- `packages/providers/src/factory.ts` -- createProvider factory with ProviderSelectionError
- `packages/providers/src/index.ts` -- re-exports
- `packages/providers/tests/ai-sdk-provider.test.ts` -- 9 unit tests
- `packages/providers/tests/factory.test.ts` -- 7 unit tests
- `packages/providers/package.json` -- depends on `ai`, `@ai-sdk/deepseek`, `@nivara/contracts`

## Target Commits

- `Add AI provider gateway contract` -- Slice 1
- `Add AI provider error contract` -- Slice 2
- `Add AI SDK provider adapter` -- Slice 3 (carried out)
- `Add AI provider selection` -- Slice 4 (carried out)
