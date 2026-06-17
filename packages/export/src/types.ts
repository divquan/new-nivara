import type { SlideUnit } from '@nivara/contracts';

export type ExportFormat = 'json' | 'html' | 'print-html' | 'pdf';

export interface ExportInput {
  slides: SlideUnit[];
  metadata?: {
    title?: string;
    generator?: string;
    generatedAt?: string;
  };
}

export interface ExportResult {
  format: ExportFormat;
  data: string | Uint8Array;
  mimeType: string;
}

export interface PresentationExporter {
  readonly format: ExportFormat;
  export(input: ExportInput): ExportResult | Promise<ExportResult>;
}
