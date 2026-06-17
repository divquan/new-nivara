import type { PresentationExporter, ExportInput, ExportResult } from './types';
import { renderBlock, escapeHtml } from './render';

function renderSlides(input: ExportInput): string {
  return input.slides
    .map(
      (slide, i) =>
        `<article class="slide">\n` +
        `  <div class="slide-number">${i + 1}</div>\n` +
        slide.blocks.map((block) => `  ${renderBlock(block)}`).join('\n') +
        `\n</article>`
    )
    .join('\n\n');
}

const PRINT_STYLES = `
* { box-sizing: border-box; margin: 0; padding: 0; }

@page {
  size: A4 portrait;
  margin: 0;
}

@media print {
  body { margin: 0; padding: 0; }
  .slide { page-break-after: always; }
  .slide:last-child { page-break-after: auto; }
}

body {
  font-family: system-ui, -apple-system, sans-serif;
  color: #1a1a1a;
}

.slide {
  position: relative;
  width: 210mm;
  height: 297mm;
  padding: 40px 48px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.slide-number {
  position: absolute;
  bottom: 20mm;
  right: 24mm;
  font-size: 10px;
  color: #999;
}

.block-title { font-size: 32px; font-weight: 700; line-height: 1.2; margin-bottom: 16px; }
.block-heading { font-size: 24px; font-weight: 600; line-height: 1.3; margin-bottom: 12px; }
.block-paragraph { font-size: 16px; line-height: 1.6; margin-bottom: 12px; }
.block-bullets { list-style: disc; padding-left: 24px; margin-bottom: 12px; }
.block-bullets li { font-size: 16px; line-height: 1.5; }
.block-numbered { list-style: decimal; padding-left: 24px; margin-bottom: 12px; }
.block-numbered li { font-size: 16px; line-height: 1.5; }
.block-quote { border-left: 4px solid #4a90d9; padding: 12px 16px; background: #f8faff; border-radius: 0 6px 6px 0; margin-bottom: 12px; }
.block-quote p { font-style: italic; font-size: 16px; line-height: 1.5; }
.block-quote footer { margin-top: 6px; font-style: normal; font-size: 13px; color: #666; }
.block-image { border: 2px dashed #ccc; border-radius: 8px; padding: 16px; text-align: center; color: #888; font-size: 13px; background: #fafafa; margin-bottom: 12px; }
.block-image img { max-width: 100%; height: auto; }
.block-table { width: 100%; border-collapse: collapse; font-size: 14px; margin-bottom: 12px; }
.block-table th, .block-table td { border: 1px solid #ddd; padding: 8px 12px; text-align: left; }
.block-table th { background: #f5f7fa; font-weight: 600; }
.block-chart { border: 2px dashed #ccc; border-radius: 8px; padding: 16px; text-align: center; color: #888; font-size: 13px; background: #fafafa; margin-bottom: 12px; }
.block-chart .chart-title { font-weight: 600; color: #555; margin-bottom: 4px; }
.block-callout { background: #fffbe6; border: 1px solid #ffe58f; border-radius: 8px; padding: 12px 16px; font-size: 14px; line-height: 1.5; margin-bottom: 12px; }
.block-divider { border: none; border-top: 1px solid #e0e0e0; margin: 4px 0 12px; }
`;

function buildPrintDocument(bodyHtml: string, title: string): string {
  return (
    `<!DOCTYPE html>\n` +
    `<html lang="en">\n` +
    `<head>\n` +
    `  <meta charset="UTF-8" />\n` +
    `  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n` +
    `  <title>${escapeHtml(title)}</title>\n` +
    `  <style>${PRINT_STYLES}</style>\n` +
    `</head>\n` +
    `<body>\n` +
    bodyHtml +
    `\n</body>\n` +
    `</html>`
  );
}

export class PrintHtmlExporter implements PresentationExporter {
  readonly format = 'print-html' as const;

  export(input: ExportInput): ExportResult {
    const title = input.metadata?.title ?? 'Untitled Presentation';
    const bodyHtml = renderSlides(input);

    return {
      format: 'print-html',
      data: buildPrintDocument(bodyHtml, title),
      mimeType: 'text/html',
    };
  }
}
