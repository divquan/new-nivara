import { validateDocumentIR, ValidationError } from './validate';
import type { DocumentIR } from './types';

// ---------------------------------------------------------------
// AI Document Adapter
// ---------------------------------------------------------------
// The first production-facing safety gate: nothing from the AI
// enters pagination or rendering until it passes this layer.
// ---------------------------------------------------------------

export interface AIDocumentParseError {
  message: string;
}

export type ParseAIDocumentResult =
  | { ok: true; document: DocumentIR }
  | { ok: false; error: AIDocumentParseError };

type JSONParseResult =
  | { ok: true; value: unknown }
  | { ok: false; error: string };

function tryParseJSON(raw: string): JSONParseResult {
  try {
    return { ok: true, value: JSON.parse(raw) };
  } catch {
    return { ok: false, error: 'AI output is not valid JSON' };
  }
}

// Supported envelopes:
//   - raw DocumentIR object
//   - { document: DocumentIR }  (strict: no extra envelope keys allowed)
function extractDocumentCandidate(value: Record<string, unknown>): unknown {
  // If it has a 'document' property, treat as envelope
  if ('document' in value) {
    const extraKeys = Object.keys(value).filter((k) => k !== 'document');
    if (extraKeys.length > 0) {
      throw new ValidationError(
        `AI response envelope: unexpected keys ${extraKeys.map((k) => `"${k}"`).join(', ')}`
      );
    }
    // Unwrap the inner value
    return value.document;
  }

  // Treat as a raw DocumentIR
  return value;
}

export function parseAIDocumentIR(raw: unknown): ParseAIDocumentResult {
  // --- Step 1: try to JSON-parse if input is a string ---
  let parsed: unknown = raw;
  if (typeof raw === 'string') {
    const r = tryParseJSON(raw);
    if (!r.ok) {
      return { ok: false, error: { message: r.error } };
    }
    parsed = r.value;
  }

  if (parsed === null || parsed === undefined) {
    return {
      ok: false,
      error: { message: 'AI output must be a valid JSON object or a JSON string' },
    };
  }

  if (typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {
      ok: false,
      error: {
        message: 'AI output must be a valid JSON object or a JSON string',
      },
    };
  }

  // --- Step 2: unwrap known envelopes and validate ---
  try {
    const candidate = extractDocumentCandidate(parsed as Record<string, unknown>);
    const document = validateDocumentIR(candidate);
    return { ok: true, document };
  } catch (err) {
    if (err instanceof ValidationError) {
      return { ok: false, error: { message: err.message } };
    }
    return { ok: false, error: { message: String(err) } };
  }
}
