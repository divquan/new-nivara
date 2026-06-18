import { describe, it, expect } from 'vitest';
import { MockAiProvider, parseAIDocumentIR, buildDocumentIRPrompt, validateDocumentIR } from '../src/index';
import type { DocumentIR } from '../src/types';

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

  it('MockAiProvider can be configured with custom response', async () => {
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

  it('MockAiProvider with invalid JSON still returns ok, but parseAIDocumentIR fails', async () => {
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

    // Build the system prompt (existing contract)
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
