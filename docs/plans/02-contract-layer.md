# Plan 02: Contract Layer

## Status

Done

## Purpose

Create the stable TypeScript contract shared by AI integration, pagination, templates, and exporters.

## Completed

- [x] Added `DocumentIR`.
- [x] Added `DocumentSection`.
- [x] Added semantic `Block` union.
- [x] Added `SlideUnit`.
- [x] Added `TemplateContract`.
- [x] Added `ThemeContract`.
- [x] Added `PaginationOptions`.
- [x] Added `PaginationResult`.
- [x] Added runtime validation for valid and invalid documents.
- [x] Rejected unknown block types.
- [x] Rejected layout/template/slide-type pollution at document, section, block, and chart dataset levels.
- [x] Added fixtures for simple, long overflowing, and mixed-content documents.
- [x] Added deterministic pagination.
- [x] Added splitting for oversized paragraphs, quotes, callouts, lists, and tables.
- [x] Added a reference template renderer.
- [x] Added tests for validation, pagination, and reference rendering.

## Artifacts

- `packages/contracts`

## Verification

- [x] `npm test` passes in `packages/contracts`.
- [x] `npm run build` passes in `packages/contracts`.

## Exit Criteria

- [x] A developer can import contract types.
- [x] Unknown AI JSON can be validated into `DocumentIR`.
- [x] A valid document can be paginated into `SlideUnit[]`.
- [x] A reference template can render generic slide units.
- [x] Tests protect the initial contract and paginator behavior.
