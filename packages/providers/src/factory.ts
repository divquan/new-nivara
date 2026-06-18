import { MockAiProvider } from '@nivara/contracts';
import type { AiProvider } from '@nivara/contracts';
import { AiSdkProvider } from './ai-sdk-provider';
import type { AiSdkProviderConfig } from './ai-sdk-provider';

export type ProviderType = 'mock' | 'ai-sdk';

export type ProviderSelectionErrorCode = 'UNKNOWN_PROVIDER' | 'MISSING_CONFIG';

export class ProviderSelectionError extends Error {
  code: ProviderSelectionErrorCode;

  constructor(code: ProviderSelectionErrorCode, message: string) {
    super(message);
    this.name = 'ProviderSelectionError';
    this.code = code;
    Object.setPrototypeOf(this, ProviderSelectionError.prototype);
  }
}

export interface ProviderFactoryInput {
  type: ProviderType;
  config?: AiSdkProviderConfig;
}

export function createProvider(input: ProviderFactoryInput): AiProvider {
  switch (input.type) {
    case 'mock':
      return new MockAiProvider();

    case 'ai-sdk': {
      const apiKey =
        input.config?.apiKey ?? process.env.DEEPSEEK_API_KEY ?? '';
      if (!apiKey) {
        throw new ProviderSelectionError(
          'MISSING_CONFIG',
          'DEEPSEEK_API_KEY is not set. Provide an apiKey or set the DEEPSEEK_API_KEY environment variable.'
        );
      }
      return new AiSdkProvider(input.config);
    }

    default:
      throw new ProviderSelectionError(
        'UNKNOWN_PROVIDER',
        `Unknown provider type: "${input.type}". Supported types: "mock", "ai-sdk".`
      );
  }
}
