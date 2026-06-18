import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('ai', () => ({
  generateText: vi.fn(),
}));

import { AiSdkProvider } from '../src/ai-sdk-provider';
import { generateText } from 'ai';

const mockGenerateText = generateText as unknown as ReturnType<typeof vi.fn>;

beforeEach(() => {
  mockGenerateText.mockReset();
});

describe('AiSdkProvider', () => {
  it('returns raw text on successful generation', async () => {
    mockGenerateText.mockResolvedValue({ text: '{"title":"Test","sections":[]}' });
    const provider = new AiSdkProvider({ apiKey: 'sk-test' });
    const result = await provider.generate({ topic: 'test' });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.raw).toBe('{"title":"Test","sections":[]}');
  });

  it('default model is deepseek-v4-flash', () => {
    const provider = new AiSdkProvider({ apiKey: 'sk-test' });
    expect((provider as any).config.model).toBe('deepseek-v4-flash');
  });

  it('returns EMPTY_OUTPUT when AI returns empty string', async () => {
    mockGenerateText.mockResolvedValue({ text: '' });
    const provider = new AiSdkProvider({ apiKey: 'sk-test' });
    const result = await provider.generate({ topic: 'test' });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe('EMPTY_OUTPUT');
    expect(result.error.raw).toBe('');
  });

  it('returns EMPTY_OUTPUT when AI returns whitespace only', async () => {
    mockGenerateText.mockResolvedValue({ text: '   \n  \t  ' });
    const provider = new AiSdkProvider({ apiKey: 'sk-test' });
    const result = await provider.generate({ topic: 'test' });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe('EMPTY_OUTPUT');
  });

  it('returns PROVIDER_FAILURE when generateText throws an Error', async () => {
    mockGenerateText.mockRejectedValue(new Error('Network error: 429 Too Many Requests'));
    const provider = new AiSdkProvider({ apiKey: 'sk-test' });
    const result = await provider.generate({ topic: 'test' });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe('PROVIDER_FAILURE');
    expect(result.error.message).toContain('429');
    expect(result.error.raw).toBeUndefined();
  });

  it('returns PROVIDER_FAILURE when generateText throws a non-Error value', async () => {
    mockGenerateText.mockRejectedValue('string error');
    const provider = new AiSdkProvider({ apiKey: 'sk-test' });
    const result = await provider.generate({ topic: 'test' });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe('PROVIDER_FAILURE');
    expect(result.error.raw).toBeUndefined();
  });

  it('uses DEEPSEEK_API_KEY environment variable when apiKey not provided', async () => {
    const prev = process.env.DEEPSEEK_API_KEY;
    process.env.DEEPSEEK_API_KEY = 'sk-env-test';
    mockGenerateText.mockResolvedValue({ text: '{"title":"Env","sections":[]}' });

    const provider = new AiSdkProvider();
    const result = await provider.generate({ topic: 'test' });

    if (prev === undefined) {
      delete process.env.DEEPSEEK_API_KEY;
    } else {
      process.env.DEEPSEEK_API_KEY = prev;
    }

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.raw).toContain('Env');
  });

  it('passes the prompt built from the input topic to generateText', async () => {
    let capturedOptions: any = null;
    mockGenerateText.mockImplementation(async (opts: any) => {
      capturedOptions = opts;
      return { text: '{"title":"T","sections":[]}' };
    });
    const provider = new AiSdkProvider({ apiKey: 'sk-test' });
    await provider.generate({ topic: 'Quantum Physics' });

    expect(capturedOptions).not.toBeNull();
    expect(capturedOptions.prompt).toContain('Quantum Physics');
    expect(capturedOptions.prompt).toContain('Nivara Document IR');
    expect(capturedOptions.prompt).toContain('title');
    expect(capturedOptions.prompt).toContain('sections');
  });

  it('accepts custom model and baseURL in config', async () => {
    mockGenerateText.mockResolvedValue({ text: '{"title":"Custom","sections":[]}' });
    const provider = new AiSdkProvider({
      apiKey: 'sk-test',
      model: 'deepseek-chat',
      baseURL: 'https://custom.example.com/v1',
    });
    const result = await provider.generate({ topic: 'test' });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.raw).toContain('Custom');
  });
});
