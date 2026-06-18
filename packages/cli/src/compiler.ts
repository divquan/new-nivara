import { runPipeline } from '@nivara/app';
import { validateDocumentIR } from '@nivara/contracts';
import type { DocumentIR } from '@nivara/contracts';

export interface CliResult {
  code: number;
  stdout?: string;
  stderr?: string;
}

export interface CliIO {
  readFile: (path: string) => string;
  writeFile: (path: string, content: string | Uint8Array) => void;
}

export function runCli(args: string[], io: CliIO): CliResult {
  if (args.length === 0 || args[0] === '--help' || args[0] === '-h') {
    return {
      code: 0,
      stdout: `Usage: nivara compile <input-file> --template <templateId> --export <exportFormat> --out <outputPath>

Options:
  --template, -t   Template ID (required)
  --export, -e     Export format: json, html, print-html (required)
  --out, -o        Output file path (required)
`,
    };
  }

  if (args[0] !== 'compile') {
    return {
      code: 1,
      stderr: `Error: Unknown command "${args[0]}". Only "compile" is supported.`,
    };
  }

  const inputFile = args[1];
  if (!inputFile || inputFile.startsWith('-')) {
    return {
      code: 1,
      stderr: `Error: Missing input file path.\nUsage: nivara compile <input-file> --template <templateId> --export <exportFormat> --out <outputPath>`,
    };
  }

  let templateId: string | undefined;
  let exportFormat: string | undefined;
  let outputPath: string | undefined;

  for (let i = 2; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--template' || arg === '-t') {
      templateId = args[++i];
    } else if (arg === '--export' || arg === '-e') {
      exportFormat = args[++i];
    } else if (arg === '--out' || arg === '-o') {
      outputPath = args[++i];
    } else {
      return {
        code: 1,
        stderr: `Error: Unknown option "${arg}"`,
      };
    }
  }

  if (!templateId) {
    return {
      code: 1,
      stderr: 'Error: Missing required option --template',
    };
  }
  if (!exportFormat) {
    return {
      code: 1,
      stderr: 'Error: Missing required option --export',
    };
  }
  if (!outputPath) {
    return {
      code: 1,
      stderr: 'Error: Missing required option --out',
    };
  }

  if (exportFormat === 'pdf') {
    return {
      code: 1,
      stderr: 'Error: PDF export is not supported in the CLI yet.',
    };
  }

  if (exportFormat !== 'json' && exportFormat !== 'html' && exportFormat !== 'print-html') {
    return {
      code: 1,
      stderr: `Error: Invalid export format "${exportFormat}". Supported formats: json, html, print-html.`,
    };
  }

  let fileContent: string;
  try {
    fileContent = io.readFile(inputFile);
  } catch (err) {
    return {
      code: 2,
      stderr: `Error: Cannot read input file "${inputFile}": ${(err as Error).message}`,
    };
  }

  let rawJson: unknown;
  try {
    rawJson = JSON.parse(fileContent);
  } catch (err) {
    return {
      code: 2,
      stderr: `Error: Input file is not valid JSON: ${(err as Error).message}`,
    };
  }

  let validatedDoc: DocumentIR;
  try {
    validatedDoc = validateDocumentIR(rawJson);
  } catch (err) {
    return {
      code: 3,
      stderr: `Error: Input JSON does not match DocumentIR schema: ${(err as Error).message}`,
    };
  }

  try {
    const result = runPipeline({
      document: validatedDoc,
      templateId,
      exportFormat: exportFormat as any,
    });

    if (!result.export || result.export.data === undefined) {
      return {
        code: 5,
        stderr: 'Error: Pipeline failed to produce export data.',
      };
    }

    const data = result.export.data;
    const contentToWrite = typeof data === 'string' ? data : Buffer.from(data);
    io.writeFile(outputPath, contentToWrite);

    return {
      code: 0,
    };
  } catch (err: any) {
    if (err && err.code === 'MISSING_TEMPLATE') {
      return {
        code: 4,
        stderr: `Error: ${err.message}`,
      };
    } else if (err && err.code === 'EXPORT_FAILED') {
      return {
        code: 5,
        stderr: `Error: ${err.message}`,
      };
    } else {
      return {
        code: 1,
        stderr: `Error: ${(err as Error).message}`,
      };
    }
  }
}
