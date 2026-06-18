import { describe, it, expect } from 'vitest';
import { createProvider, ProviderSelectionError } from '../src/factory';

describe('createProvider', () => {
  it('returns a provider when type is "mock"', () => {
    const provider = createProvider({ type: 'mock' });
    expect(provider).toBeDefined();
    expect(typeof provider.generate).toBe('function');
  });

  it('mock provider generates a result without config', async () => {
    const provider = createProvider({ type: 'mock' });
    const result = await provider.generate({ topic: 'test' });
    expect(result.ok).toBe(true);
  });

  it('returns a provider when type is "ai-sdk" with apiKey', () => {
    const provider = createProvider({
      type: 'ai-sdk',
      config: { apiKey: 'sk-test' },
    });
    expect(provider).toBeDefined();
    expect(typeof provider.generate).toBe('function');
  });

  it('throws ProviderSelectionError when "ai-sdk" has no apiKey and no env var', () => {
    const prev = process.env.DEEPSEEK_API_KEY;
    delete process.env.DEEPSEEK_API_KEY;

    try {
      expect(() => createProvider({ type: 'ai-sdk' })).toThrow(ProviderSelectionError);
    } finally {
      if (prev === undefined) {
        delete process.env.DEEPSEEK_API_KEY;
      } else {
        process.env.DEEPSEEK_API_KEY = prev;
      }
    }
  });

  it('throws MISSING_CONFIG code when env var is missing', () => {
    const prev = process.env.DEEPSEEK_API_KEY;
    delete process.env.DEEPSEEK_API_KEY;

    try {
      let thrown: any;
      try {
        createProvider({ type: 'ai-sdk' });
      } catch (e) {
        thrown = e;
      }
      expect(thrown).toBeInstanceOf(ProviderSelectionError);
      expect(thrown.code).toBe('MISSING_CONFIG');
    } finally {
      if (prev === undefined) {
        delete process.env.DEEPSEEK_API_KEY;
      } else {
        process.env.DEEPSEEK_API_KEY = prev;
      }
    }
  });

  it('throws UNKNOWN_PROVIDER code for unknown type', () => {
    let thrown: any;
    try {
      createProvider({ type: 'unknown' as any });
    } catch (e) {
      thrown = e;
    }
    expect(thrown).toBeInstanceOf(ProviderSelectionError);
    expect(thrown.code).toBe('UNKNOWN_PROVIDER');
  });

  it('does not throw when DEEPSEEK_API_KEY env var is set', () => {
    const prev = process.env.DEEPSEEK_API_KEY;
    process.env.DEEPSEEK_API_KEY = 'sk-env-test';

    try {
      const provider = createProvider({ type: 'ai-sdk' });
      expect(provider).toBeDefined();
    } finally {
      if (prev === undefined) {
        delete process.env.DEEPSEEK_API_KEY;
      } else {
        process.env.DEEPSEEK_API_KEY = prev;
      }
    }
  });
});
