import { runPipelineAsync, generatePresentationFromPrompt } from '@nivara/app';
import { validateDocumentIR, MockAiProvider } from '@nivara/contracts';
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

function writeExport(
  result: { export?: { format: string; data: string | Uint8Array } },
  outputPath: string,
  io: CliIO,
): CliResult | undefined {
  if (!result.export || result.export.data === undefined) {
    return {
      code: 5,
      stderr: 'Error: Pipeline failed to produce export data.',
    };
  }

  const data = result.export.data;
  const contentToWrite = typeof data === 'string' ? data : Buffer.from(data);
  io.writeFile(outputPath, contentToWrite);
  return undefined;
}

export async function runCli(args: string[], io: CliIO): Promise<CliResult> {
  if (args.length === 0 || args[0] === '--help' || args[0] === '-h') {
    return {
      code: 0,
      stdout: `Usage: nivara compile <input-file> --template <templateId> --export <exportFormat> --out <outputPath>
       nivara generate <prompt> --template <templateId> --export <exportFormat> --out <outputPath>

Options:
  --template, -t   Template ID (required)
  --export, -e     Export format: json, html, print-html (required; compile also supports pdf)
  --out, -o        Output file path (required)
  --provider, -p   Provider: mock (default: mock)
`,
    };
  }

  if (args[0] === 'generate') {
    return handleGenerate(args.slice(1), io);
  }

  if (args[0] !== 'compile') {
    return {
      code: 1,
      stderr: `Error: Unknown command "${args[0]}". Only "compile" and "generate" are supported.`,
    };
  }

  return handleCompile(args.slice(1), io);
}

function missingOptionValue(optionName: string): CliResult {
  return { code: 1, stderr: `Error: Missing value for ${optionName}` };
}

async function handleGenerate(cmdArgs: string[], io: CliIO): Promise<CliResult> {
  const prompt = cmdArgs[0];
  if (!prompt || prompt.startsWith('-')) {
    return {
      code: 1,
      stderr: 'Error: Missing prompt. Usage: nivara generate <prompt> --template <templateId> --export <exportFormat> --out <outputPath>',
    };
  }

  let templateId: string | undefined;
  let exportFormat: string | undefined;
  let outputPath: string | undefined;
  let providerType = 'mock';

  for (let i = 1; i < cmdArgs.length; i++) {
    const arg = cmdArgs[i];
    if (arg === '--template' || arg === '-t') {
      if (!cmdArgs[i + 1] || cmdArgs[i + 1].startsWith('-')) return missingOptionValue('--template');
      templateId = cmdArgs[++i];
    } else if (arg === '--export' || arg === '-e') {
      if (!cmdArgs[i + 1] || cmdArgs[i + 1].startsWith('-')) return missingOptionValue('--export');
      exportFormat = cmdArgs[++i];
    } else if (arg === '--out' || arg === '-o') {
      if (!cmdArgs[i + 1] || cmdArgs[i + 1].startsWith('-')) return missingOptionValue('--out');
      outputPath = cmdArgs[++i];
    } else if (arg === '--provider' || arg === '-p') {
      if (!cmdArgs[i + 1] || cmdArgs[i + 1].startsWith('-')) return missingOptionValue('--provider');
      providerType = cmdArgs[++i];
    } else {
      return {
        code: 1,
        stderr: `Error: Unknown option "${arg}"`,
      };
    }
  }

  if (!templateId) {
    return { code: 1, stderr: 'Error: Missing required option --template' };
  }
  if (!exportFormat) {
    return { code: 1, stderr: 'Error: Missing required option --export' };
  }
  if (!outputPath) {
    return { code: 1, stderr: 'Error: Missing required option --out' };
  }

  if (exportFormat === 'pdf') {
    return {
      code: 1,
      stderr: 'Error: PDF generate export is reserved for Plan 13 Slice 3.',
    };
  }

  if (
    exportFormat !== 'json' && exportFormat !== 'html' &&
    exportFormat !== 'print-html'
  ) {
    return {
      code: 1,
      stderr: `Error: Invalid export format "${exportFormat}". Supported formats: json, html, print-html.`,
    };
  }

  if (providerType !== 'mock') {
    return {
      code: 1,
      stderr: `Error: Unsupported provider "${providerType}". Supported: mock.`,
    };
  }

  const provider = new MockAiProvider();

  try {
    const result = await generatePresentationFromPrompt({
      prompt,
      provider,
      templateId,
      exportFormat: exportFormat as any,
    });

    if (!result.ok) {
      const code = result.error.code === 'MISSING_TEMPLATE' ? 4
        : result.error.code === 'EXPORT_FAILED' ? 5
        : 2;
      return {
        code,
        stderr: `Error: ${result.error.message}`,
      };
    }

    const writeError = writeExport(result, outputPath, io);
    if (writeError) return writeError;

    return { code: 0 };
  } catch (err: any) {
    return {
      code: 2,
      stderr: `Error: ${(err as Error).message}`,
    };
  }
}

async function handleCompile(cmdArgs: string[], io: CliIO): Promise<CliResult> {
  const inputFile = cmdArgs[0];
  if (!inputFile || inputFile.startsWith('-')) {
    return {
      code: 1,
      stderr: `Error: Missing input file path.\nUsage: nivara compile <input-file> --template <templateId> --export <exportFormat> --out <outputPath>`,
    };
  }

  let templateId: string | undefined;
  let exportFormat: string | undefined;
  let outputPath: string | undefined;

  for (let i = 1; i < cmdArgs.length; i++) {
    const arg = cmdArgs[i];
    if (arg === '--template' || arg === '-t') {
      templateId = cmdArgs[++i];
    } else if (arg === '--export' || arg === '-e') {
      exportFormat = cmdArgs[++i];
    } else if (arg === '--out' || arg === '-o') {
      outputPath = cmdArgs[++i];
    } else {
      return {
        code: 1,
        stderr: `Error: Unknown option "${arg}"`,
      };
    }
  }

  if (!templateId) {
    return { code: 1, stderr: 'Error: Missing required option --template' };
  }
  if (!exportFormat) {
    return { code: 1, stderr: 'Error: Missing required option --export' };
  }
  if (!outputPath) {
    return { code: 1, stderr: 'Error: Missing required option --out' };
  }
  if (
    exportFormat !== 'json' && exportFormat !== 'html' &&
    exportFormat !== 'print-html' && exportFormat !== 'pdf'
  ) {
    return {
      code: 1,
      stderr: `Error: Invalid export format "${exportFormat}". Supported formats: json, html, print-html, pdf.`,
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
    const result = await runPipelineAsync({
      document: validatedDoc,
      templateId,
      exportFormat: exportFormat as any,
    });

    const writeError = writeExport(result, outputPath, io);
    if (writeError) return writeError;

    return { code: 0 };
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
