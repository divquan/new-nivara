import { describe, it, expect } from 'vitest';
import { runCli } from '../src/compiler';

const VALID_DOC = {
  title: 'Test Presentation',
  sections: [
    {
      heading: 'Slide 1',
      blocks: [
        {
          type: 'paragraph',
          text: 'Hello world',
        },
      ],
    },
  ],
};

const INVALID_SCHEMA_DOC = {
  title: 'Bad Presentation',
  layout: 'invalid-layout-pollution', // Schema validation should reject this
  sections: [
    {
      heading: 'Slide 1',
      blocks: [
        {
          type: 'paragraph',
          text: 'Hello world',
        },
      ],
    },
  ],
};

describe('Nivara CLI Compiler', () => {
  const createMockIo = (initialFiles: Record<string, string> = {}) => {
    const files = { ...initialFiles };
    const writes: Record<string, string | Uint8Array> = {};

    return {
      io: {
        readFile: (path: string) => {
          if (files[path] !== undefined) {
            return files[path];
          }
          throw new Error(`ENOENT: no such file or directory, open '${path}'`);
        },
        writeFile: (path: string, content: string | Uint8Array) => {
          writes[path] = content;
        },
      },
      writes,
    };
  };

  it('JSON export writes a file', async () => {
    const { io, writes } = createMockIo({
      'valid.json': JSON.stringify(VALID_DOC),
    });

    const result = await runCli([
      'compile',
      'valid.json',
      '--template',
      'reference',
      '--export',
      'json',
      '--out',
      'out.json',
    ], io);

    expect(result.code).toBe(0);
    expect(result.stderr).toBeUndefined();
    expect(writes['out.json']).toBeDefined();

    const writtenContent = JSON.parse(writes['out.json'] as string);
    expect(writtenContent.format).toBe('nivara-presentation');
    expect(writtenContent.slides[0].blocks[0].text).toBe('Test Presentation');
  });

  it('HTML export writes a file', async () => {
    const { io, writes } = createMockIo({
      'valid.json': JSON.stringify(VALID_DOC),
    });

    const result = await runCli([
      'compile',
      'valid.json',
      '--template',
      'reference',
      '--export',
      'html',
      '--out',
      'out.html',
    ], io);

    expect(result.code).toBe(0);
    expect(writes['out.html']).toBeDefined();
    expect(writes['out.html'] as string).toContain('<!DOCTYPE html>');
  });

  it('PrintHTML export writes a file', async () => {
    const { io, writes } = createMockIo({
      'valid.json': JSON.stringify(VALID_DOC),
    });

    const result = await runCli([
      'compile',
      'valid.json',
      '--template',
      'reference',
      '--export',
      'print-html',
      '--out',
      'out_print.html',
    ], io);

    expect(result.code).toBe(0);
    expect(writes['out_print.html']).toBeDefined();
    expect(writes['out_print.html'] as string).toContain('@page');
    expect(writes['out_print.html'] as string).toContain('Test Presentation');
  });

  it('Invalid JSON exits non-zero (exit code 2)', async () => {
    const { io } = createMockIo({
      'invalid.json': '{ malformed json: true ',
    });

    const result = await runCli([
      'compile',
      'invalid.json',
      '--template',
      'reference',
      '--export',
      'html',
      '--out',
      'out.html',
    ], io);

    expect(result.code).toBe(2);
    expect(result.stderr).toContain('not valid JSON');
  });

  it('Invalid DocumentIR exits non-zero (exit code 3)', async () => {
    const { io } = createMockIo({
      'invalid_schema.json': JSON.stringify(INVALID_SCHEMA_DOC),
    });

    const result = await runCli([
      'compile',
      'invalid_schema.json',
      '--template',
      'reference',
      '--export',
      'html',
      '--out',
      'out.html',
    ], io);

    expect(result.code).toBe(3);
    expect(result.stderr).toContain('unexpected keys');
  });

  it('Missing template exits non-zero (exit code 4)', async () => {
    const { io } = createMockIo({
      'valid.json': JSON.stringify(VALID_DOC),
    });

    const result = await runCli([
      'compile',
      'valid.json',
      '--template',
      'nonexistent',
      '--export',
      'html',
      '--out',
      'out.html',
    ], io);

    expect(result.code).toBe(4);
    expect(result.stderr).toContain('is not registered');
  });

  it('Missing required flags exits non-zero (exit code 1)', async () => {
    const { io } = createMockIo({
      'valid.json': JSON.stringify(VALID_DOC),
    });

    const result = await runCli([
      'compile',
      'valid.json',
      '--export',
      'html',
      '--out',
      'out.html',
    ], io);

    expect(result.code).toBe(1);
    expect(result.stderr).toContain('Missing required option --template');
  });
});
