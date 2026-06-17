# Plan 06: Template System

## Status

Done

## Purpose

Make visual design pluggable while preserving the generic slide unit contract.

## Scope

- [x] Define template registry behavior.
- [x] Define template capability metadata.
- [x] Support multiple templates consuming the same `SlideUnit`.
- [x] Add template-level density and supported-block metadata.
- [x] Add tests proving the same slide units render through multiple templates.

## Non-Goals

- Do not let templates require custom AI output.
- Do not introduce slide archetypes like problem/solution.
- Do not add imported PowerPoint/Figma templates yet.

## Acceptance Criteria

- [x] New templates can be registered without changing AI prompts.
- [x] Templates consume generic blocks only.
- [x] Template capabilities can influence pagination without introducing template-specific slide types.

## Key Decisions

- Template registry lives in `packages/preview/src/templates/` as a React-aware module.
- Templates receive `SlideUnit[]` and return JSX; no intermediate render-object format.
- Capability metadata includes `density`, `slideCapacity`, `supportedBlockTypes` for future pagination-aware use.
- Registry throws on duplicate `id` to prevent silent overwrites.
- ReferenceTemplate matches existing visual output (slide cards, BlockRenderer).
- CompactTemplate uses inline styles (no CSS class coupling) for portability.

## Files

- `packages/preview/src/templates/registry.ts` -- register/get/list with duplicate guard
- `packages/preview/src/templates/ReferenceTemplate.tsx` -- reference visual style
- `packages/preview/src/templates/CompactTemplate.tsx` -- compact/dense visual style
- `packages/preview/src/templates/index.ts` -- auto-registers both templates
- `packages/preview/src/PreviewApp.tsx` -- fixture selector + template selector switching

## Target Commit

`Add pluggable template registry`
