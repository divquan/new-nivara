import { parseAIDocumentIR } from '@nivara/contracts';
import type { AiProvider, DocumentIR, SlideUnit } from '@nivara/contracts';
import type { TemplateDefinition } from '@nivara/preview';
import type { ExportFormat, ExportResult } from '@nivara/export';
import { runPipelineAsync, PipelineError } from './pipeline';

export type GenerateDocumentErrorCode =
  | 'PROVIDER_FAILURE'
  | 'EMPTY_OUTPUT'
  | 'MALFORMED_OUTPUT'
  | 'SCHEMA_INVALID';

export interface GenerateDocumentError {
  code: GenerateDocumentErrorCode;
  message: string;
  rawText?: string;
}

export interface GenerationMeta {
  /** Provider identifier, e.g. "mock" or "ai-sdk/deepseek". */
  provider?: string;
  /** Model identifier, e.g. "deepseek-v4-flash". */
  model?: string;
  /** ISO 8601 timestamp of when the generation completed. */
  generatedAt: string;
}

export type GenerateDocumentFromPromptResult =
  | { ok: true; document: DocumentIR; rawText: string; meta: GenerationMeta }
  | { ok: false; error: GenerateDocumentError };

export interface GenerateDocumentFromPromptInput {
  prompt: string;
  provider: AiProvider;
}

export type GeneratePresentationErrorCode =
  | GenerateDocumentErrorCode
  | 'MISSING_TEMPLATE'
  | 'EXPORT_FAILED';

export interface GeneratePresentationError {
  code: GeneratePresentationErrorCode;
  message: string;
  rawText?: string;
}

export type GeneratePresentationResult =
  | {
      ok: true;
      slides: SlideUnit[];
      template: TemplateDefinition;
      export?: ExportResult;
      rawText: string;
      meta: GenerationMeta;
    }
  | { ok: false; error: GeneratePresentationError };

export interface GeneratePresentationFromPromptInput {
  prompt: string;
  provider: AiProvider;
  templateId: string;
  exportFormat?: ExportFormat;
}

function isJSON(text: string): boolean {
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
}

export async function generateDocumentFromPrompt(
  input: GenerateDocumentFromPromptInput,
): Promise<GenerateDocumentFromPromptResult> {
  const providerResult = await input.provider.generate({ topic: input.prompt });

  if (!providerResult.ok) {
    return {
      ok: false,
      error: {
        code: providerResult.error.code,
        message: providerResult.error.message,
        rawText: providerResult.error.raw,
      },
    };
  }

  const rawText = providerResult.raw;
  const parsed = parseAIDocumentIR(rawText);

  if (!parsed.ok) {
    const code: GenerateDocumentErrorCode = isJSON(rawText)
      ? 'SCHEMA_INVALID'
      : 'MALFORMED_OUTPUT';
    return {
      ok: false,
      error: { code, message: parsed.error.message, rawText },
    };
  }

  return {
    ok: true,
    document: parsed.document,
    rawText,
    meta: {
      provider: input.provider.providerId,
      model: input.provider.model,
      generatedAt: new Date().toISOString(),
    },
  };
}

export async function generatePresentationFromPrompt(
  input: GeneratePresentationFromPromptInput,
): Promise<GeneratePresentationResult> {
  const docResult = await generateDocumentFromPrompt({
    prompt: input.prompt,
    provider: input.provider,
  });

  if (!docResult.ok) {
    return {
      ok: false,
      error: {
        code: docResult.error.code,
        message: docResult.error.message,
        rawText: docResult.error.rawText,
      },
    };
  }

  try {
    const pipelineResult = await runPipelineAsync({
      document: docResult.document,
      templateId: input.templateId,
      exportFormat: input.exportFormat,
    });

    return {
      ok: true,
      slides: pipelineResult.slides,
      template: pipelineResult.template,
      export: pipelineResult.export,
      rawText: docResult.rawText,
      meta: docResult.meta,
    };
  } catch (err) {
    if (err instanceof PipelineError) {
      return {
        ok: false,
        error: { code: err.code, message: err.message },
      };
    }
    return {
      ok: false,
      error: {
        code: 'EXPORT_FAILED',
        message: err instanceof Error ? err.message : String(err),
      },
    };
  }
}
