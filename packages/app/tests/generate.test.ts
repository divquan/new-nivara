import { describe, it, expect } from 'vitest';
import { MockAiProvider } from '@nivara/contracts';
import { generateDocumentFromPrompt, generatePresentationFromPrompt } from '../src/generate';

// --- Slice 1: generateDocumentFromPrompt ---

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
    expect(result.meta).toBeDefined();
    expect(typeof result.meta.generatedAt).toBe('string');
  });

  it('meta includes provider and model when the provider exposes them', async () => {
    const provider = {
      providerId: 'custom-provider',
      model: 'custom-model-v2',
      async generate() {
        return { ok: true, raw: JSON.stringify({ title: 'T', sections: [{ heading: 'S', blocks: [{ type: 'divider' }] }] }) } as const;
      },
    };

    const result = await generateDocumentFromPrompt({
      prompt: 'test',
      provider,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.meta.provider).toBe('custom-provider');
    expect(result.meta.model).toBe('custom-model-v2');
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

// --- Slice 2: generatePresentationFromPrompt ---

describe('generatePresentationFromPrompt', () => {
  it('returns slides and template from valid mock output without export', async () => {
    const result = await generatePresentationFromPrompt({
      prompt: 'test',
      provider: new MockAiProvider(),
      templateId: 'reference',
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.slides.length).toBeGreaterThan(0);
    expect(result.template.id).toBe('reference');
    expect(result.rawText).toBeDefined();
    expect(typeof result.rawText).toBe('string');
    expect(result.export).toBeUndefined();
    expect(result.meta).toBeDefined();
    expect(typeof result.meta.generatedAt).toBe('string');
  });

  it('meta includes provider and model when present on the provider', async () => {
    const provider = {
      providerId: 'ai-sdk/deepseek',
      model: 'deepseek-v4-flash',
      async generate() {
        return { ok: true, raw: JSON.stringify({ title: 'T', sections: [{ heading: 'S', blocks: [{ type: 'divider' }] }] }) } as const;
      },
    };

    const result = await generatePresentationFromPrompt({
      prompt: 'test',
      provider,
      templateId: 'reference',
      exportFormat: 'json',
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.meta.provider).toBe('ai-sdk/deepseek');
    expect(result.meta.model).toBe('deepseek-v4-flash');
  });

  it('presentation metadata preserves document-generation metadata', async () => {
    const provider = {
      providerId: 'test-provider',
      model: 'test-model',
      async generate() {
        return { ok: true, raw: JSON.stringify({ title: 'T', sections: [{ heading: 'S', blocks: [{ type: 'divider' }] }] }) } as const;
      },
    };

    const result = await generatePresentationFromPrompt({
      prompt: 'test',
      provider,
      templateId: 'reference',
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.meta.provider).toBe('test-provider');
    expect(result.meta.model).toBe('test-model');
    expect(typeof result.meta.generatedAt).toBe('string');
    expect(result.meta.generatedAt.length).toBeGreaterThan(0);
  });

  it('produces JSON export when exportFormat is json', async () => {
    const result = await generatePresentationFromPrompt({
      prompt: 'Business Report',
      provider: new MockAiProvider(),
      templateId: 'compact',
      exportFormat: 'json',
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.export).toBeDefined();
    expect(result.export!.format).toBe('json');
    const parsed = JSON.parse(result.export!.data as string);
    expect(parsed.format).toBe('nivara-presentation');
    expect(parsed.slides.length).toBeGreaterThan(0);
  });

  it('produces HTML export when exportFormat is html', async () => {
    const result = await generatePresentationFromPrompt({
      prompt: 'test',
      provider: new MockAiProvider(),
      templateId: 'reference',
      exportFormat: 'html',
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.export!.format).toBe('html');
    expect(result.export!.data).toContain('<!DOCTYPE html>');
  });

  it('produces PrintHTML export when exportFormat is print-html', async () => {
    const result = await generatePresentationFromPrompt({
      prompt: 'test',
      provider: new MockAiProvider(),
      templateId: 'reference',
      exportFormat: 'print-html',
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.export!.format).toBe('print-html');
    expect(result.export!.data).toContain('@page');
  });

  it('returns MISSING_TEMPLATE error for unknown templateId', async () => {
    const result = await generatePresentationFromPrompt({
      prompt: 'test',
      provider: new MockAiProvider(),
      templateId: 'nonexistent',
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe('MISSING_TEMPLATE');
    expect(result.error.message).toContain('nonexistent');
  });

  it('returns PROVIDER_FAILURE when provider fails', async () => {
    const provider = new MockAiProvider({
      ok: false,
      error: { code: 'PROVIDER_FAILURE', message: 'Network error' },
    });

    const result = await generatePresentationFromPrompt({
      prompt: 'test',
      provider,
      templateId: 'reference',
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe('PROVIDER_FAILURE');
  });

  it('returns MALFORMED_OUTPUT when provider returns non-JSON text', async () => {
    const provider = new MockAiProvider('not json at all');

    const result = await generatePresentationFromPrompt({
      prompt: 'test',
      provider,
      templateId: 'reference',
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe('MALFORMED_OUTPUT');
  });

  it('returns SCHEMA_INVALID when provider returns valid JSON but invalid DocumentIR', async () => {
    const provider = new MockAiProvider(
      JSON.stringify({ title: 123, sections: [] }),
    );

    const result = await generatePresentationFromPrompt({
      prompt: 'test',
      provider,
      templateId: 'reference',
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe('SCHEMA_INVALID');
  });

  it('preserves rawText on success', async () => {
    const result = await generatePresentationFromPrompt({
      prompt: 'test',
      provider: new MockAiProvider(),
      templateId: 'reference',
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.rawText).toContain('Mock Presentation');
  });
});
