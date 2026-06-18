import { parseAIDocumentIR } from '@nivara/contracts';
import type { AiProvider, DocumentIR } from '@nivara/contracts';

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

export type GenerateDocumentFromPromptResult =
  | { ok: true; document: DocumentIR; rawText: string }
  | { ok: false; error: GenerateDocumentError };

export interface GenerateDocumentFromPromptInput {
  prompt: string;
  provider: AiProvider;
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

  return { ok: true, document: parsed.document, rawText };
}
