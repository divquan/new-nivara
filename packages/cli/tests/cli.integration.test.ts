import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import { runCli } from '../src/compiler';

const VALID_DOC = {
  title: 'Integration Test PDF Presentation',
  sections: [
    {
      heading: 'Slide 1',
      blocks: [
        {
          type: 'paragraph',
          text: 'This is a PDF export test.',
        },
      ],
    },
  ],
};

describe('Nivara CLI Integration tests', () => {
  it('should compile to PDF format and write PDF bytes to file starting with %PDF-', async () => {
    const inputPath = path.resolve(__dirname, 'temp_input.json');
    const outputPath = path.resolve(__dirname, 'temp_output.pdf');

    // Write input JSON file
    fs.writeFileSync(inputPath, JSON.stringify(VALID_DOC), 'utf-8');

    const nodeFsIo = {
      readFile: (p: string) => fs.readFileSync(p, 'utf-8'),
      writeFile: (p: string, content: string | Uint8Array) => fs.writeFileSync(p, content),
    };

    try {
      const result = await runCli([
        'compile',
        inputPath,
        '--template',
        'reference',
        '--export',
        'pdf',
        '--out',
        outputPath,
      ], nodeFsIo);

      expect(result.code).toBe(0);
      expect(result.stderr).toBeUndefined();

      // Read output file
      const exists = fs.existsSync(outputPath);
      expect(exists).toBe(true);

      const content = fs.readFileSync(outputPath);
      // Check for %PDF- at the beginning of the file (0x25, 0x50, 0x44, 0x46, 0x2d)
      const isPdf = content.subarray(0, 5).toString('utf-8') === '%PDF-';
      expect(isPdf).toBe(true);
    } finally {
      // Clean up files
      if (fs.existsSync(inputPath)) {
        fs.unlinkSync(inputPath);
      }
      if (fs.existsSync(outputPath)) {
        fs.unlinkSync(outputPath);
      }
    }
  }, 30000);
});
