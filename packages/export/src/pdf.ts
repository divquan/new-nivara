import type { Browser } from 'playwright';
import { PrintHtmlExporter } from './print-html';
import type { PresentationExporter, ExportInput, ExportResult } from './types';

let browserPromise: Promise<Browser> | null = null;

async function getBrowser(): Promise<Browser> {
  if (!browserPromise) {
    browserPromise = import('playwright')
      .then(({ chromium }) => chromium.launch({ headless: true }))
      .catch((err) => {
        browserPromise = null;
        throw err;
      });
  }
  return browserPromise;
}

export async function closeBrowser(): Promise<void> {
  const p = browserPromise;
  if (p) {
    try {
      const b = await p;
      await b.close();
    } finally {
      browserPromise = null;
    }
  }
}

export class PdfExporter implements PresentationExporter {
  readonly format = 'pdf' as const;

  private readonly printExporter = new PrintHtmlExporter();

  async export(input: ExportInput): Promise<ExportResult> {
    const printResult = this.printExporter.export(input);
    const html = printResult.data as string;

    const b = await getBrowser();
    const page = await b.newPage();

    try {
      await page.route('**/*', (route) => route.abort());
      await page.setContent(html, { waitUntil: 'load' });
      const pdfBytes = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: { top: '0', right: '0', bottom: '0', left: '0' },
      });

      return {
        format: 'pdf',
        data: pdfBytes,
        mimeType: 'application/pdf',
      };
    } finally {
      await page.close();
    }
  }
}
