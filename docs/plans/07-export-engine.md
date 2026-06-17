# Plan 07: Export Engine

## Status

Complete

## Purpose

Export rendered presentations to standard formats without layout complexity.

## Scope

- [x] Define export contracts: ExportFormat, ExportInput, ExportResult, PresentationExporter.
- [x] JSON export: serializes SlideUnit[] plus metadata, proves the pipeline.
- [x] HTML export: renders slide units into static HTML with inline CSS.
- [x] PrintHtml export: A4 @page rules, page-break-after, print-ready HTML bridge toward PDF.
- [x] PDF export: renders print-ready HTML to PDF bytes via Playwright Chromium.
- [x] Integration tests separated from deterministic unit tests (npm test vs npm run test:integration).
- [x] Tests using golden fixtures: DocumentIR > paginateDocument > export.

## Non-Goals

- No AI prompt changes or slide archetypes.
- No template system coupling; export consumes SlideUnit[] directly.

## Acceptance Criteria

- [x] Exporters accept SlideUnit[] produced by paginateDocument.
- [x] Exporters reject raw DocumentIR (type-safe, won't compile).
- [x] JSON output preserves slide/block order and all block fields.
- [x] HTML output renders all 11 block types without JS/React.
- [x] PrintHtml output produces A4-sized, page-break-separated `<article>` slides.
- [x] PDF output returns valid %PDF- binary with correct page count.
- [x] External resources blocked during PDF generation (page.route abort).
- [x] Failed browser launch does not permanently poison PdfExporter (self-healing promise).
- [x] Tests assert against every golden fixture.

## Key Decisions

- Export package is a library (like contracts), not an app (like preview).
- HTML exporters bake CSS inline for standalone use; use semantic class names.
- Exporters are stateless classes implementing PresentationExporter interface.
- PDF uses Playwright Chromium; Chromium-dependent tests live in `pdf.integration.test.ts`, excluded from `npm test`.
- External resource loading is blocked during PDF generation via `page.route('**/*', route => route.abort())`.
- Browser launch uses a `browserPromise` with `.catch()` reset so a failed launch does not permanently poison the exporter.

## Files

- `packages/export/src/types.ts`
- `packages/export/src/json.ts`
- `packages/export/src/html.ts`
- `packages/export/src/print-html.ts`
- `packages/export/src/pdf.ts`
- `packages/export/src/render.ts`
- `packages/export/src/index.ts`
- `packages/export/tests/export.test.ts`
- `packages/export/tests/pdf.integration.test.ts`
- `packages/export/vite.config.ts`
- `packages/export/vitest.integration.config.ts`
- `packages/export/tsconfig.build.json`
- `packages/export/package.json`

## Target Commit

`Add PDF export integration path`
