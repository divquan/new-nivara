import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import { runCli } from '../src/compiler';

const VALID_PROMPT = 'Create a short test presentation with one slide';

describe('Nivara CLI Generate Integration tests', () => {
  it('should generate PDF format and write PDF bytes starting with %PDF-', async () => {
    const outputPath = path.resolve(__dirname, 'temp_generate_output.pdf');

    const nodeFsIo = {
      readFile: () => { throw new Error('Unexpected readFile call'); },
      writeFile: (p: string, content: string | Uint8Array) => fs.writeFileSync(p, content),
    };

    try {
      const result = await runCli([
        'generate',
        VALID_PROMPT,
        '--template',
        'reference',
        '--export',
        'pdf',
        '--out',
        outputPath,
      ], nodeFsIo);

      expect(result.code).toBe(0);
      expect(result.stderr).toBeUndefined();

      const exists = fs.existsSync(outputPath);
      expect(exists).toBe(true);

      const content = fs.readFileSync(outputPath);
      const isPdf = content.subarray(0, 5).toString('utf-8') === '%PDF-';
      expect(isPdf).toBe(true);
    } finally {
      if (fs.existsSync(outputPath)) {
        fs.unlinkSync(outputPath);
      }
    }
  }, 30000);
});
