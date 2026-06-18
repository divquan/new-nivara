import { describe, it, expect } from 'vitest';
import { MockAiProvider } from '@nivara/contracts';
import { generateDocumentFromPrompt } from '../src/generate';

describe('generateDocumentFromPrompt', () => {
  it('returns validated DocumentIR with rawText from valid mock output', async () => {
    const result = await generateDocumentFromPrompt({
      prompt: 'test',
      provider: new MockAiProvider(),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.document.title).toBe('Mock Presentation');
    expect(result.document.sections).toHaveLength(1);
    expect(result.rawText).toBeDefined();
    expect(typeof result.rawText).toBe('string');
  });

  it('returns EMPTY_OUTPUT when provider returns empty response', async () => {
    const provider = new MockAiProvider({
      ok: false,
      error: { code: 'EMPTY_OUTPUT', message: 'empty', raw: '' },
    });

    const result = await generateDocumentFromPrompt({
      prompt: 'test',
      provider,
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe('EMPTY_OUTPUT');
    expect(result.error.rawText).toBe('');
  });

  it('returns PROVIDER_FAILURE when provider throws', async () => {
    const provider = new MockAiProvider({
      ok: false,
      error: { code: 'PROVIDER_FAILURE', message: 'Network error' },
    });

    const result = await generateDocumentFromPrompt({
      prompt: 'test',
      provider,
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe('PROVIDER_FAILURE');
    expect(result.error.rawText).toBeUndefined();
  });

  it('returns MALFORMED_OUTPUT when provider returns non-JSON text', async () => {
    const provider = new MockAiProvider('This is not JSON');

    const result = await generateDocumentFromPrompt({
      prompt: 'test',
      provider,
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe('MALFORMED_OUTPUT');
    expect(result.error.message).toContain('not valid JSON');
  });

  it('returns SCHEMA_INVALID when provider returns valid JSON but invalid DocumentIR', async () => {
    const provider = new MockAiProvider(
      JSON.stringify({ title: 123, sections: [] }),
    );

    const result = await generateDocumentFromPrompt({
      prompt: 'test',
      provider,
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe('SCHEMA_INVALID');
    expect(result.error.message).toContain('title');
  });

  it('preserves rawText in MALFORMED_OUTPUT error', async () => {
    const rawText = '{ broken json';
    const provider = new MockAiProvider(rawText);

    const result = await generateDocumentFromPrompt({
      prompt: 'test',
      provider,
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe('MALFORMED_OUTPUT');
    expect(result.error.rawText).toBe(rawText);
  });

  it('preserves rawText in SCHEMA_INVALID error', async () => {
    const rawText = JSON.stringify({ title: '', sections: [] });
    const provider = new MockAiProvider(rawText);

    const result = await generateDocumentFromPrompt({
      prompt: 'test',
      provider,
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe('SCHEMA_INVALID');
    expect(result.error.rawText).toBe(rawText);
  });

  it('rejects AI output with banned top-level keys like layout', async () => {
    const provider = new MockAiProvider(
      JSON.stringify({
        title: 'Test',
        sections: [{ heading: 'A', blocks: [{ type: 'paragraph', text: 'ok' }] }],
        layout: 'someLayout',
      }),
    );

    const result = await generateDocumentFromPrompt({
      prompt: 'test',
      provider,
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe('SCHEMA_INVALID');
    expect(result.error.message).toContain('layout');
  });

  it('passes the prompt topic to the provider', async () => {
    let capturedTopic = '';
    const capturingProvider = {
      async generate(input: { topic: string }) {
        capturedTopic = input.topic;
        return { ok: true, raw: JSON.stringify({ title: 'T', sections: [{ heading: 'S', blocks: [{ type: 'divider' }] }] }) } as const;
      },
    };

    await generateDocumentFromPrompt({
      prompt: 'Renewable Energy',
      provider: capturingProvider,
    });

    expect(capturedTopic).toBe('Renewable Energy');
  });
});
