import type { PresentationExporter, ExportInput, ExportResult } from './types';
import { renderBlock, escapeHtml } from './render';

function renderSlides(input: ExportInput): string {
  return input.slides
    .map(
      (slide, i) =>
        `<div class="slide">\n` +
        `  <div class="slide-number">Slide ${i + 1}</div>\n` +
        slide.blocks.map((block) => `  ${renderBlock(block)}`).join('\n') +
        `\n</div>`
    )
    .join('\n\n');
}

const STYLES = `
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: system-ui, -apple-system, sans-serif; background: #f0f2f5; color: #1a1a1a; padding: 32px 16px; }
.slide { background: #fff; border-radius: 10px; box-shadow: 0 1px 4px rgba(0,0,0,0.1); padding: 32px 40px; margin: 0 auto 24px; max-width: 960px; }
.slide-number { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; color: #888; border-bottom: 1px solid #eee; padding-bottom: 6px; margin-bottom: 14px; }
.block-title { font-size: 28px; font-weight: 700; line-height: 1.2; margin-bottom: 14px; }
.block-heading { font-size: 22px; font-weight: 600; line-height: 1.3; margin-bottom: 10px; }
.block-paragraph { font-size: 15px; line-height: 1.6; margin-bottom: 10px; }
.block-bullets { list-style: disc; padding-left: 20px; margin-bottom: 10px; }
.block-bullets li { font-size: 15px; line-height: 1.5; }
.block-numbered { list-style: decimal; padding-left: 20px; margin-bottom: 10px; }
.block-numbered li { font-size: 15px; line-height: 1.5; }
.block-quote { border-left: 4px solid #4a90d9; padding: 12px 16px; background: #f8faff; border-radius: 0 6px 6px 0; margin-bottom: 10px; }
.block-quote p { font-style: italic; font-size: 15px; line-height: 1.5; }
.block-quote footer { margin-top: 6px; font-style: normal; font-size: 13px; color: #666; }
.block-image { border: 2px dashed #ccc; border-radius: 8px; padding: 16px; text-align: center; color: #888; font-size: 13px; background: #fafafa; margin-bottom: 10px; }
.block-image img { max-width: 100%; height: auto; }
.block-table { width: 100%; border-collapse: collapse; font-size: 14px; margin-bottom: 10px; }
.block-table th, .block-table td { border: 1px solid #ddd; padding: 8px 12px; text-align: left; }
.block-table th { background: #f5f7fa; font-weight: 600; }
.block-chart { border: 2px dashed #ccc; border-radius: 8px; padding: 16px; text-align: center; color: #888; font-size: 13px; background: #fafafa; margin-bottom: 10px; }
.block-chart .chart-title { font-weight: 600; color: #555; margin-bottom: 4px; }
.block-callout { background: #fffbe6; border: 1px solid #ffe58f; border-radius: 8px; padding: 12px 16px; font-size: 14px; line-height: 1.5; margin-bottom: 10px; }
.block-divider { border: none; border-top: 1px solid #e0e0e0; margin: 4px 0 14px; }
.slide-count { text-align: center; margin: 24px 0; font-size: 13px; color: #888; }
`;

function buildHtmlDocument(bodyHtml: string, title: string, slideCount: number): string {
  return (
    `<!DOCTYPE html>\n` +
    `<html lang="en">\n` +
    `<head>\n` +
    `  <meta charset="UTF-8" />\n` +
    `  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n` +
    `  <title>${escapeHtml(title)}</title>\n` +
    `  <style>${STYLES}</style>\n` +
    `</head>\n` +
    `<body>\n` +
    `  <div class="slide-count">${slideCount} slide${slideCount !== 1 ? 's' : ''}</div>\n` +
    bodyHtml +
    `\n</body>\n` +
    `</html>`
  );
}

export class HtmlExporter implements PresentationExporter {
  readonly format = 'html' as const;

  export(input: ExportInput): ExportResult {
    const title = input.metadata?.title ?? 'Untitled Presentation';
    const bodyHtml = renderSlides(input);

    return {
      format: 'html',
      data: buildHtmlDocument(bodyHtml, title, input.slides.length),
      mimeType: 'text/html',
    };
  }
}
