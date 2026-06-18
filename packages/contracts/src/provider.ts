import type { DocumentIR } from './types';

export interface GenerateDocumentInput {
  topic: string;
}

export type AiProviderErrorCode =
  | 'PROVIDER_FAILURE'
  | 'EMPTY_OUTPUT'
  | 'MALFORMED_OUTPUT'
  | 'SCHEMA_INVALID';

export interface AiProviderError {
  code: AiProviderErrorCode;
  message: string;
  /** Raw provider text when available (absent for PROVIDER_FAILURE). */
  raw?: string;
}

export type GenerateDocumentResult =
  | { ok: true; raw: string }
  | { ok: false; error: AiProviderError };

export interface AiProvider {
  /** Optional provider identifier (e.g. "mock", "ai-sdk/deepseek"). */
  readonly providerId?: string;
  /** Optional resolved model identifier (e.g. "deepseek-v4-flash"). */
  readonly model?: string;
  generate(input: GenerateDocumentInput): Promise<GenerateDocumentResult>;
}

const DEFAULT_MOCK_DOCUMENT: DocumentIR = {
  title: 'Mock Presentation',
  sections: [
    {
      heading: 'Introduction',
      blocks: [
        { type: 'paragraph', text: 'This is a mock-generated presentation for testing.' },
        {
          type: 'bullets',
          items: [
            'Supports the full pipeline',
            'Feeds through parseAIDocumentIR',
            'Validates against DocumentIR schema',
          ],
        },
      ],
    },
  ],
};

export class MockAiProvider implements AiProvider {
  private result: GenerateDocumentResult;

  constructor(response?: string | GenerateDocumentResult) {
    if (response === undefined) {
      this.result = { ok: true, raw: JSON.stringify(DEFAULT_MOCK_DOCUMENT) };
    } else if (typeof response === 'string') {
      this.result = { ok: true, raw: response };
    } else {
      this.result = response;
    }
  }

  async generate(_input: GenerateDocumentInput): Promise<GenerateDocumentResult> {
    return this.result;
  }
}
