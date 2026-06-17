# Plan 07: Export Engine

## Status

In Progress

## Purpose

Export rendered presentations to standard formats without layout complexity.

## Scope

- [x] Define export contracts: ExportFormat, ExportInput, ExportResult, PresentationExporter.
- [x] JSON export: serializes SlideUnit[] plus metadata, proves the pipeline.
- [x] HTML export: renders slide units into static HTML with inline CSS.
- [x] Tests using golden fixtures: DocumentIR > paginateDocument > export.
- [ ] PDF export (future): render static HTML to PDF.
- [ ] PPTX export (future): map SlideUnit blocks into PowerPoint objects.

## Non-Goals

- No AI prompt changes or slide archetypes.
- No template system coupling; export consumes SlideUnit[] directly.
- No PDF or PPTX yet.

## Acceptance Criteria

- [x] Exporters accept SlideUnit[] produced by paginateDocument.
- [x] Exporters reject raw DocumentIR (type-safe, won't compile).
- [x] JSON output preserves slide/block order and all block fields.
- [x] HTML output renders all 11 block types without JS/React.
- [x] Tests assert against every golden fixture.

## Key Decisions

- Export package is a library (like contracts), not an app (like preview).
- HTML exporter bakes CSS inline for standalone use; uses semantic class names.
- Both exporters are stateless classes implementing PresentationExporter interface.

## Files

- `packages/export/src/types.ts`
- `packages/export/src/json.ts`
- `packages/export/src/html.ts`
- `packages/export/src/index.ts`

## Target Commit

`Add presentation export contracts`
