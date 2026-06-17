import type { DocumentIR, SlideUnit } from '@nivara/contracts';
import { paginateDocument } from '@nivara/contracts';
import { getTemplate, listTemplates } from '@nivara/preview';
import type { TemplateDefinition } from '@nivara/preview';
import {
  JsonExporter,
  HtmlExporter,
  PrintHtmlExporter,
  PdfExporter,
} from '@nivara/export';
import type { ExportFormat, ExportResult, PresentationExporter } from '@nivara/export';

export interface PipelineInput {
  document: DocumentIR;
  templateId: string;
  exportFormat?: ExportFormat;
}

export interface PipelineResult {
  slides: SlideUnit[];
  template: TemplateDefinition;
  export?: ExportResult;
}

export type PipelineErrorCode = 'MISSING_TEMPLATE' | 'EXPORT_FAILED';

export class PipelineError extends Error {
  code: PipelineErrorCode;

  constructor(code: PipelineErrorCode, message: string) {
    super(message);
    this.name = 'PipelineError';
    this.code = code;
    Object.setPrototypeOf(this, PipelineError.prototype);
  }
}

const EXPORTERS: Record<ExportFormat, PresentationExporter> = {
  json: new JsonExporter(),
  html: new HtmlExporter(),
  'print-html': new PrintHtmlExporter(),
  pdf: new PdfExporter(),
};

function missingTemplateError(templateId: string): PipelineError {
  const available = listTemplates().map((t) => t.id).join(', ');
  return new PipelineError(
    'MISSING_TEMPLATE',
    `Template "${templateId}" is not registered. Available templates: ${available || '(none)'}`
  );
}

export function runPipeline(input: PipelineInput): PipelineResult {
  const template = getTemplate(input.templateId);
  if (!template) {
    throw missingTemplateError(input.templateId);
  }

  const { slides } = paginateDocument(input.document);

  const result: PipelineResult = { slides, template };

  if (input.exportFormat) {
    if (input.exportFormat === 'pdf') {
      throw new PipelineError(
        'EXPORT_FAILED',
        'PDF export requires async handling. Use runPipelineAsync for PDF format.'
      );
    }

    const exporter = EXPORTERS[input.exportFormat];
    const exportResult = exporter.export({ slides });

    if (
      exportResult instanceof Promise ||
      (exportResult && typeof (exportResult as any).then === 'function')
    ) {
      throw new PipelineError(
        'EXPORT_FAILED',
        `Exporter for "${input.exportFormat}" requires async handling. Use runPipelineAsync instead.`
      );
    }

    result.export = exportResult;
  }

  return result;
}

export async function runPipelineAsync(input: PipelineInput): Promise<PipelineResult> {
  const template = getTemplate(input.templateId);
  if (!template) {
    throw missingTemplateError(input.templateId);
  }

  const { slides } = paginateDocument(input.document);

  const result: PipelineResult = { slides, template };

  if (input.exportFormat) {
    const exporter = EXPORTERS[input.exportFormat];
    result.export = await exporter.export({ slides });
  }

  return result;
}
