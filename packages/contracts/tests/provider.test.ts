import { describe, it, expect } from 'vitest';
import { MockAiProvider, parseAIDocumentIR, buildDocumentIRPrompt, validateDocumentIR } from '../src/index';
import type { DocumentIR, GenerateDocumentResult } from '../src/index';

describe('AiProvider interface', () => {
  it('MockAiProvider generates a valid DocumentIR JSON string', async () => {
    const provider = new MockAiProvider();
    const result = await provider.generate({ topic: 'testing' });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(typeof result.raw).toBe('string');
    expect(result.raw.length).toBeGreaterThan(0);
  });

  it('MockAiProvider output is parseable by parseAIDocumentIR', async () => {
    const provider = new MockAiProvider();
    const result = await provider.generate({ topic: 'testing' });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const parsed = parseAIDocumentIR(result.raw);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.document.title).toBe('Mock Presentation');
    expect(parsed.document.sections).toHaveLength(1);
  });

  it('MockAiProvider output passes validateDocumentIR', async () => {
    const provider = new MockAiProvider();
    const result = await provider.generate({ topic: 'testing' });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const raw = JSON.parse(result.raw);
    expect(() => validateDocumentIR(raw)).not.toThrow();
  });

  it('MockAiProvider can be configured with custom response string', async () => {
    const customDoc: DocumentIR = {
      title: 'Custom',
      sections: [{ heading: 'Only Section', blocks: [{ type: 'divider' }] }],
    };
    const provider = new MockAiProvider(JSON.stringify(customDoc));
    const result = await provider.generate({ topic: 'anything' });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const parsed = parseAIDocumentIR(result.raw);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.document.title).toBe('Custom');
    expect(parsed.document.sections).toHaveLength(1);
  });

  it('MockAiProvider with non-JSON string still returns ok, adapter fails', async () => {
    const provider = new MockAiProvider('{ not valid json');
    const result = await provider.generate({ topic: 'testing' });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const parsed = parseAIDocumentIR(result.raw);
    expect(parsed.ok).toBe(false);
  });

  it('full pipeline: topic -> prompt -> provider -> adapter -> validated DocumentIR', async () => {
    const provider = new MockAiProvider();
    const input = { topic: 'Artificial Intelligence' };

    const fullPrompt = buildDocumentIRPrompt(input.topic);
    expect(fullPrompt).toContain(input.topic);

    const result = await provider.generate(input);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const parsed = parseAIDocumentIR(result.raw);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    const doc: DocumentIR = parsed.document;
    expect(doc.title).toBeDefined();
    expect(doc.sections.length).toBeGreaterThan(0);
    expect(doc.sections[0].blocks.length).toBeGreaterThan(0);
  });
});

// --- AiProviderError ---

describe('AiProviderError', () => {
  it('PROVIDER_FAILURE has no raw text', async () => {
    const result: GenerateDocumentResult = {
      ok: false,
      error: { code: 'PROVIDER_FAILURE', message: 'Network error connecting to provider' },
    };
    const provider = new MockAiProvider(result);
    const output = await provider.generate({ topic: 'testing' });

    expect(output.ok).toBe(false);
    if (output.ok) return;
    expect(output.error.code).toBe('PROVIDER_FAILURE');
    expect(output.error.raw).toBeUndefined();
  });

  it('EMPTY_OUTPUT carries empty raw string', async () => {
    const result: GenerateDocumentResult = {
      ok: false,
      error: { code: 'EMPTY_OUTPUT', message: 'Provider returned empty response', raw: '' },
    };
    const provider = new MockAiProvider(result);
    const output = await provider.generate({ topic: 'testing' });

    expect(output.ok).toBe(false);
    if (output.ok) return;
    expect(output.error.code).toBe('EMPTY_OUTPUT');
    expect(output.error.raw).toBe('');
  });

  it('MALFORMED_OUTPUT carries raw unparseable text', async () => {
    const result: GenerateDocumentResult = {
      ok: false,
      error: {
        code: 'MALFORMED_OUTPUT',
        message: 'Provider output is not valid JSON',
        raw: 'Some text that is not JSON',
      },
    };
    const provider = new MockAiProvider(result);
    const output = await provider.generate({ topic: 'testing' });

    expect(output.ok).toBe(false);
    if (output.ok) return;
    expect(output.error.code).toBe('MALFORMED_OUTPUT');
    expect(output.error.raw).toBe('Some text that is not JSON');
  });

  it('SCHEMA_INVALID carries raw JSON that failed validation', async () => {
    const result: GenerateDocumentResult = {
      ok: false,
      error: {
        code: 'SCHEMA_INVALID',
        message: 'Provider output is valid JSON but not a valid DocumentIR',
        raw: '{"title": "", "sections": []}',
      },
    };
    const provider = new MockAiProvider(result);
    const output = await provider.generate({ topic: 'testing' });

    expect(output.ok).toBe(false);
    if (output.ok) return;
    expect(output.error.code).toBe('SCHEMA_INVALID');
    expect(output.error.raw).toBeDefined();
    expect(typeof output.error.raw).toBe('string');
  });
});
