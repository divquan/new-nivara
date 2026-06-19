import { describe, it, expect, vi, afterEach } from 'vitest';
import { runCli } from '../src/compiler';

const createMockIo = () => {
  const writes: Record<string, string | Uint8Array> = {};

  return {
    io: {
      readFile: () => { throw new Error('Unexpected readFile call'); },
      writeFile: (path: string, content: string | Uint8Array) => {
        writes[path] = content;
      },
    },
    writes,
  };
};

describe('Nivara CLI Generate', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });
  it('JSON export writes a file', async () => {
    const { io, writes } = createMockIo();

    const result = await runCli([
      'generate',
      'Create a presentation about climate change',
      '--template', 'reference',
      '--export', 'json',
      '--out', 'out.json',
    ], io);

    expect(result.code).toBe(0);
    expect(result.stderr).toBeUndefined();
    expect(writes['out.json']).toBeDefined();

    const parsed = JSON.parse(writes['out.json'] as string);
    expect(parsed.format).toBe('nivara-presentation');
    expect(parsed.slides.length).toBeGreaterThan(0);
  });

  it('HTML export writes a file', async () => {
    const { io, writes } = createMockIo();

    const result = await runCli([
      'generate',
      'Create a presentation',
      '--template', 'reference',
      '--export', 'html',
      '--out', 'out.html',
    ], io);

    expect(result.code).toBe(0);
    expect(writes['out.html']).toBeDefined();
    expect(writes['out.html'] as string).toContain('<!DOCTYPE html>');
  });

  it('PrintHTML export writes a file', async () => {
    const { io, writes } = createMockIo();

    const result = await runCli([
      'generate',
      'Create a presentation',
      '--template', 'reference',
      '--export', 'print-html',
      '--out', 'out_print.html',
    ], io);

    expect(result.code).toBe(0);
    expect(writes['out_print.html']).toBeDefined();
    expect(writes['out_print.html'] as string).toContain('@page');
    expect(writes['out_print.html'] as string).toContain('Mock Presentation');
  });

  it('Missing prompt exits with code 1', async () => {
    const { io } = createMockIo();

    const result = await runCli([
      'generate',
      '--template', 'reference',
      '--export', 'json',
      '--out', 'out.json',
    ], io);

    expect(result.code).toBe(1);
    expect(result.stderr).toContain('Missing prompt');
  });

  it('Missing --template exits with code 1', async () => {
    const { io } = createMockIo();

    const result = await runCli([
      'generate',
      'a prompt',
      '--export', 'json',
      '--out', 'out.json',
    ], io);

    expect(result.code).toBe(1);
    expect(result.stderr).toContain('Missing required option --template');
  });

  it('Missing --export exits with code 1', async () => {
    const { io } = createMockIo();

    const result = await runCli([
      'generate',
      'a prompt',
      '--template', 'reference',
      '--out', 'out.json',
    ], io);

    expect(result.code).toBe(1);
    expect(result.stderr).toContain('Missing required option --export');
  });

  it('Missing --out exits with code 1', async () => {
    const { io } = createMockIo();

    const result = await runCli([
      'generate',
      'a prompt',
      '--template', 'reference',
      '--export', 'json',
    ], io);

    expect(result.code).toBe(1);
    expect(result.stderr).toContain('Missing required option --out');
  });

  it('Unknown option exits with code 1', async () => {
    const { io } = createMockIo();

    const result = await runCli([
      'generate',
      'a prompt',
      '--foo', 'bar',
    ], io);

    expect(result.code).toBe(1);
    expect(result.stderr).toContain('Unknown option');
  });

  it('Invalid export format exits with code 1', async () => {
    const { io } = createMockIo();

    const result = await runCli([
      'generate',
      'a prompt',
      '--template', 'reference',
      '--export', 'docx',
      '--out', 'out.docx',
    ], io);

    expect(result.code).toBe(1);
    expect(result.stderr).toContain('Invalid export format');
  });

  it('Unsupported provider exits with code 1', async () => {
    const { io } = createMockIo();

    const result = await runCli([
      'generate',
      'a prompt',
      '--template', 'reference',
      '--export', 'json',
      '--out', 'out.json',
      '--provider', 'unknown-provider',
    ], io);

    expect(result.code).toBe(1);
    expect(result.stderr).toContain('Unsupported provider');
    expect(result.stderr).toContain('mock, ai-sdk');
  });

  it('AI SDK provider missing config exits with code 2', async () => {
    vi.stubEnv('DEEPSEEK_API_KEY', '');
    const { io } = createMockIo();

    const result = await runCli([
      'generate',
      'a prompt',
      '--provider', 'ai-sdk',
      '--template', 'reference',
      '--export', 'json',
      '--out', 'out.json',
    ], io);

    expect(result.code).toBe(2);
    expect(result.stderr).toContain('DEEPSEEK_API_KEY');
  });

  it('AI SDK provider with fake factory writes JSON', async () => {
    const { io, writes } = createMockIo();
    const fakeCreateProvider = vi.fn(() => ({
      providerId: 'ai-sdk/deepseek',
      model: 'test-model',
      async generate() {
        return {
          ok: true,
          raw: JSON.stringify({
            title: 'Generated',
            sections: [{
              heading: 'S',
              blocks: [{ type: 'divider' }],
            }],
          }),
        } as const;
      },
    }));

    const result = await runCli([
      'generate',
      'a prompt',
      '--provider', 'ai-sdk',
      '--api-key', 'sk-test',
      '--template', 'reference',
      '--export', 'json',
      '--out', 'out.json',
    ], io, { createProvider: fakeCreateProvider as any });

    expect(result.code).toBe(0);
    expect(result.stderr).toBeUndefined();
    expect(writes['out.json']).toBeDefined();
    const parsed = JSON.parse(writes['out.json'] as string);
    expect(parsed.format).toBe('nivara-presentation');
  });

  it('AI SDK provider fake factory receives correct config', async () => {
    const { io } = createMockIo();
    const fakeCreateProvider = vi.fn(() => ({
      providerId: 'ai-sdk/deepseek',
      model: 'test-model',
      async generate() {
        return { ok: true, raw: '' } as const;
      },
    }));

    await runCli([
      'generate',
      'a prompt',
      '--provider', 'ai-sdk',
      '--api-key', 'sk-custom-key',
      '--model', 'custom-v1',
      '--base-url', 'https://custom.api.com',
      '--template', 'reference',
      '--export', 'json',
      '--out', 'out.json',
    ], io, { createProvider: fakeCreateProvider as any });

    expect(fakeCreateProvider).toHaveBeenCalledWith({
      type: 'ai-sdk',
      config: {
        apiKey: 'sk-custom-key',
        model: 'custom-v1',
        baseURL: 'https://custom.api.com',
      },
    });
  });

  it('Missing value for --api-key exits with code 1', async () => {
    const { io } = createMockIo();

    const result = await runCli([
      'generate',
      'x',
      '--provider', 'ai-sdk',
      '--api-key',
      '--template', 'reference',
      '--export', 'json',
      '--out', 'out.json',
    ], io);

    expect(result.code).toBe(1);
    expect(result.stderr).toContain('Missing value for --api-key');
  });

  it('Missing value for --model exits with code 1', async () => {
    const { io } = createMockIo();

    const result = await runCli([
      'generate',
      'x',
      '--provider', 'ai-sdk',
      '--api-key', 'sk-test',
      '--model',
      '--template', 'reference',
      '--export', 'json',
      '--out', 'out.json',
    ], io);

    expect(result.code).toBe(1);
    expect(result.stderr).toContain('Missing value for --model');
  });

  it('Missing value for --base-url exits with code 1', async () => {
    const { io } = createMockIo();

    const result = await runCli([
      'generate',
      'x',
      '--provider', 'ai-sdk',
      '--api-key', 'sk-test',
      '--base-url',
      '--template', 'reference',
      '--export', 'json',
      '--out', 'out.json',
    ], io);

    expect(result.code).toBe(1);
    expect(result.stderr).toContain('Missing value for --base-url');
  });

  it('PDF export is rejected with code 1 in Slice 1', async () => {
    const { io, writes } = createMockIo();

    const result = await runCli([
      'generate',
      'a prompt',
      '--template', 'reference',
      '--export', 'pdf',
      '--out', 'out.pdf',
    ], io);

    expect(result.code).toBe(1);
    expect(result.stderr).toContain('PDF generate export is reserved for Plan 13 Slice 3');
    expect(writes['out.pdf']).toBeUndefined();
  });

  it('Missing value for --provider exits with code 1', async () => {
    const { io } = createMockIo();

    const result = await runCli([
      'generate',
      'x',
      '--template', 'reference',
      '--export', 'json',
      '--out', 'out.json',
      '--provider',
    ], io);

    expect(result.code).toBe(1);
    expect(result.stderr).toContain('Missing value for --provider');
  });

  it('Missing value for --template exits with code 1', async () => {
    const { io } = createMockIo();

    const result = await runCli([
      'generate',
      'x',
      '--template',
      '--export', 'json',
      '--out', 'out.json',
    ], io);

    expect(result.code).toBe(1);
    expect(result.stderr).toContain('Missing value for --template');
  });

  it('Missing value for --export exits with code 1', async () => {
    const { io } = createMockIo();

    const result = await runCli([
      'generate',
      'x',
      '--template', 'reference',
      '--export',
      '--out', 'out.json',
    ], io);

    expect(result.code).toBe(1);
    expect(result.stderr).toContain('Missing value for --export');
  });

  it('Missing value for --out exits with code 1', async () => {
    const { io } = createMockIo();

    const result = await runCli([
      'generate',
      'x',
      '--template', 'reference',
      '--export', 'json',
      '--out',
    ], io);

    expect(result.code).toBe(1);
    expect(result.stderr).toContain('Missing value for --out');
  });

  it('Missing template exits with code 4', async () => {
    const { io, writes } = createMockIo();

    const result = await runCli([
      'generate',
      'a prompt',
      '--template', 'nonexistent',
      '--export', 'json',
      '--out', 'out.json',
    ], io);

    expect(result.code).toBe(4);
    expect(result.stderr).toContain('is not registered');
    expect(writes['out.json']).toBeUndefined();
  });

  it('Unknown command exits with code 1', async () => {
    const { io } = createMockIo();

    const result = await runCli(['foo'], io);

    expect(result.code).toBe(1);
    expect(result.stderr).toContain('Unknown command');
  });

  it('Help text includes generate', async () => {
    const { io } = createMockIo();

    const result = await runCli(['--help'], io);

    expect(result.code).toBe(0);
    expect(result.stdout).toContain('generate');
  });
});
