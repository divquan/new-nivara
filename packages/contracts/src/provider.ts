import type { DocumentIR } from './types';

export interface GenerateDocumentInput {
  topic: string;
}

export type GenerateDocumentResult =
  | { ok: true; raw: string }
  | { ok: false; error: string };

export interface AiProvider {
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
  private responseJson: string;

  constructor(responseJson?: string) {
    this.responseJson = responseJson ?? JSON.stringify(DEFAULT_MOCK_DOCUMENT);
  }

  async generate(_input: GenerateDocumentInput): Promise<GenerateDocumentResult> {
    return { ok: true, raw: this.responseJson };
  }
}
