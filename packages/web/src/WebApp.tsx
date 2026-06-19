import { useState, useMemo, useCallback } from 'react';
import { MockAiProvider, parseAIDocumentIR, paginateDocument, validateDocumentIR } from '@nivara/contracts';
import type { DocumentIR, SlideUnit } from '@nivara/contracts';
import { getTemplate, getTemplateNames } from '@nivara/preview';
import { DocumentEditor } from './DocumentEditor';

const TEMPLATES = getTemplateNames();

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function renderBlockHtml(block: unknown): string {
  const b = block as Record<string, unknown>;
  switch (b.type) {
    case 'title':
    case 'heading':
    case 'paragraph':
      return `<div class="block-${b.type}">${escapeHtml(b.text as string)}</div>`;
    case 'bullets':
      return `<ul class="block-bullets">${(b.items as string[]).map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`;
    case 'numbered_list':
      return `<ol class="block-numbered">${(b.items as string[]).map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ol>`;
    case 'quote':
      return `<div class="block-quote"><p>${escapeHtml(b.text as string)}</p>${b.attribution ? `<footer>${escapeHtml(b.attribution as string)}</footer>` : ''}</div>`;
    case 'divider':
      return `<hr class="block-divider" />`;
    default:
      return `<div class="block-${b.type}">[${b.type}]</div>`;
  }
}

function generateExport(slides: SlideUnit[], title: string, format: string): { data: string; mime: string; ext: string } {
  if (format === 'json') {
    return {
      data: JSON.stringify({ title, slides, generatedAt: new Date().toISOString() }, null, 2),
      mime: 'application/json',
      ext: 'json',
    };
  }

  const slidesHtml = slides.map((slide, i) =>
    `<div class="slide">\n  <div class="slide-number">Slide ${i + 1}</div>\n${slide.blocks.map((b) => `  ${renderBlockHtml(b)}`).join('\n')}\n</div>`
  ).join('\n\n');

  const isPrint = format === 'print-html';
  const extraStyles = isPrint
    ? `@page { size: A4 portrait; margin: 0; } @media print { body { margin: 0; padding: 0; } .slide { page-break-after: always; } .slide:last-child { page-break-after: auto; } }`
    : '';

  const styles = `
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: system-ui, -apple-system, sans-serif; background: ${isPrint ? '#fff' : '#f0f2f5'}; color: #1a1a1a; ${isPrint ? '' : 'padding: 32px 16px;'} }
.slide { background: #fff; border-radius: ${isPrint ? '0' : '10px'}; box-shadow: ${isPrint ? 'none' : '0 1px 4px rgba(0,0,0,0.1)'}; padding: 32px 40px; margin: 0 auto 24px; max-width: 960px; ${isPrint ? 'width: 210mm; height: 297mm; position: relative; overflow: hidden;' : ''} }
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
.block-divider { border: none; border-top: 1px solid #e0e0e0; margin: 4px 0 14px; }
`;
  const html = `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8" />\n  <title>${escapeHtml(title)}</title>\n  <style>${extraStyles}\n${styles}</style>\n</head>\n<body>\n${slidesHtml}\n</body>\n</html>`;

  return { data: html, mime: 'text/html', ext: 'html' };
}

function downloadBlob(data: string, mime: string, filename: string): void {
  const blob = new Blob([data], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

type GenerationError =
  | { code: 'PROVIDER_FAILURE'; message: string }
  | { code: 'EMPTY_OUTPUT'; message?: string }
  | { code: 'MALFORMED_OUTPUT'; message: string }
  | { code: 'SCHEMA_INVALID'; message: string };

function errorMessage(err: GenerationError): string {
  switch (err.code) {
    case 'PROVIDER_FAILURE': return `Provider error: ${err.message}`;
    case 'EMPTY_OUTPUT': return 'The provider returned an empty response.';
    case 'MALFORMED_OUTPUT': return `The provider returned invalid data: ${err.message}`;
    case 'SCHEMA_INVALID': return `The generated document failed validation: ${err.message}`;
  }
}

export function WebApp() {
  const [prompt, setPrompt] = useState('');
  const [templateId, setTemplateId] = useState('reference');
  const [exportFormat, setExportFormat] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<GenerationError | null>(null);
  const [document, setDocument] = useState<DocumentIR | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'preview' | 'edit'>('preview');

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setError(null);
    setDocument(null);
    setValidationError(null);
    setViewMode('preview');

    try {
      const provider = new MockAiProvider();
      const result = await provider.generate({ topic: prompt.trim() });

      if (!result.ok) {
        setError({
          code: 'PROVIDER_FAILURE',
          message: result.error.message,
        });
        return;
      }

      const raw = result.raw;
      if (!raw || raw.trim().length === 0) {
        setError({ code: 'EMPTY_OUTPUT' });
        return;
      }

      const parsed = parseAIDocumentIR(raw);
      if (!parsed.ok) {
        setError({
          code: 'SCHEMA_INVALID',
          message: parsed.error.message,
        });
        return;
      }

      setDocument(parsed.document);
    } catch (err) {
      setError({
        code: 'PROVIDER_FAILURE',
        message: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setLoading(false);
    }
  }, [prompt]);

  const handleSaveEdit = useCallback((updated: DocumentIR) => {
    try {
      validateDocumentIR(updated);
      setDocument(updated);
      setValidationError(null);
      setViewMode('preview');
    } catch (err) {
      setValidationError(err instanceof Error ? err.message : String(err));
    }
  }, []);

  const paginated = useMemo(() => {
    if (!document) return null;
    return paginateDocument(document);
  }, [document]);

  const rendered = useMemo(() => {
    if (!paginated) return null;
    const template = getTemplate(templateId);
    if (!template) return null;
    const TemplateComponent = template.component;
    return <TemplateComponent slides={paginated.slides} />;
  }, [paginated, templateId]);

  const handleDownload = useCallback(() => {
    if (!paginated || !exportFormat) return;
    const title = document?.title ?? 'Presentation';
    const { data, mime, ext } = generateExport(paginated.slides, title, exportFormat);
    downloadBlob(data, mime, `presentation.${ext}`);
  }, [paginated, document, exportFormat]);

  return (
    <div className="web-app">
      <div className="web-header">
        <h1>Nivara Workspace</h1>
        <p className="web-subtitle">Generate presentations from natural language prompts</p>
      </div>

      <div className="web-controls">
        <div className="control-group">
          <label htmlFor="prompt">Prompt</label>
          <textarea
            id="prompt"
            className="prompt-input"
            placeholder="Create a presentation about..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={4}
          />
        </div>

        <div className="control-row">
          <div className="control-group">
            <label htmlFor="template">Template</label>
            <select
              id="template"
              value={templateId}
              onChange={(e) => setTemplateId(e.target.value)}
            >
              {TEMPLATES.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>

          <div className="control-group">
            <label htmlFor="export">Export</label>
            <select
              id="export"
              value={exportFormat}
              onChange={(e) => setExportFormat(e.target.value)}
            >
              <option value="">None</option>
              <option value="json">JSON</option>
              <option value="html">HTML</option>
              <option value="print-html">Print HTML</option>
            </select>
          </div>

          <div className="control-group control-action">
            <button
              className="generate-btn"
              onClick={handleGenerate}
              disabled={loading || !prompt.trim()}
            >
              {loading ? 'Generating...' : 'Generate'}
            </button>
          </div>
        </div>
      </div>

      <div className="web-content">
        {loading && (
          <div className="state-loading">
            <div className="spinner" />
            <p>Generating presentation from prompt...</p>
          </div>
        )}

        {!loading && error && (
          <div className="state-error">
            <div className="state-title">Generation Error</div>
            <div className="state-message">{errorMessage(error)}</div>
          </div>
        )}

        {!loading && document && (
          <>
            <div className="tab-bar">
              <button
                className={viewMode === 'preview' ? 'tab-active' : ''}
                onClick={() => setViewMode('preview')}
              >
                Preview
              </button>
              <button
                className={viewMode === 'edit' ? 'tab-active' : ''}
                onClick={() => setViewMode('edit')}
              >
                Edit Document
              </button>
            </div>

            {viewMode === 'preview' && (
              <>
                <div className="export-bar">
                  <span>Generated: {document.title}</span>
                  {exportFormat && (
                    <button onClick={handleDownload}>
                      Download {exportFormat}
                    </button>
                  )}
                </div>
                {rendered}
              </>
            )}

            {viewMode === 'edit' && (
              <DocumentEditor
                document={document}
                onSave={handleSaveEdit}
                validationError={validationError}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
