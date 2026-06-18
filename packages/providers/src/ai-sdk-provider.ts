import { generateText } from 'ai';
import { createDeepSeek } from '@ai-sdk/deepseek';
import type {
  AiProvider,
  GenerateDocumentInput,
  GenerateDocumentResult,
} from '@nivara/contracts';
import { buildDocumentIRPrompt } from '@nivara/contracts';

export interface AiSdkProviderConfig {
  apiKey?: string;
  model?: string;
  baseURL?: string;
}

export class AiSdkProvider implements AiProvider {
  readonly providerId = 'ai-sdk/deepseek';
  private config: Required<Pick<AiSdkProviderConfig, 'model'>> &
    Pick<AiSdkProviderConfig, 'apiKey' | 'baseURL'>;

  constructor(config?: AiSdkProviderConfig) {
    this.config = {
      apiKey: config?.apiKey ?? process.env.DEEPSEEK_API_KEY ?? '',
      model: config?.model ?? 'deepseek-v4-flash',
      baseURL: config?.baseURL,
    };
  }

  /** The resolved model identifier (useful for diagnostics). */
  get model(): string {
    return this.config.model;
  }

  async generate(input: GenerateDocumentInput): Promise<GenerateDocumentResult> {
    try {
      const deepseek = createDeepSeek({
        apiKey: this.config.apiKey || undefined,
        ...(this.config.baseURL ? { baseURL: this.config.baseURL } : {}),
      });

      const { text } = await generateText({
        model: deepseek(this.config.model),
        prompt: buildDocumentIRPrompt(input.topic),
      });

      if (!text || text.trim().length === 0) {
        return {
          ok: false,
          error: {
            code: 'EMPTY_OUTPUT',
            message: 'AI provider returned empty response',
            raw: '',
          },
        };
      }

      return { ok: true, raw: text };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      return {
        ok: false,
        error: {
          code: 'PROVIDER_FAILURE',
          message,
        },
      };
    }
  }
}
