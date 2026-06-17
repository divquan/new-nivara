import type { PresentationExporter, ExportInput, ExportResult } from './types';

export class JsonExporter implements PresentationExporter {
  readonly format = 'json' as const;

  export(input: ExportInput): ExportResult {
    const payload = {
      format: 'nivara-presentation' as const,
      version: 1,
      metadata: {
        title: input.metadata?.title ?? 'Untitled Presentation',
        generator: input.metadata?.generator ?? 'Nivara Export Engine',
        generatedAt: input.metadata?.generatedAt ?? new Date().toISOString(),
        slideCount: input.slides.length,
      },
      slides: input.slides,
    };

    return {
      format: 'json',
      data: JSON.stringify(payload, null, 2),
      mimeType: 'application/json',
    };
  }
}
