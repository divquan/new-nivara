# Plan 05: HTML/React Preview Renderer

## Status

Done

## Purpose

Create the first inspectable visual output for paginated slide units.

This renderer is for preview and development confidence before export engines are added.

## Scope

- [x] Add a preview app or package.
- [x] Consume `SlideUnit[]`.
- [x] Render generic blocks.
- [x] Use one simple template.
- [x] Show title, headings, paragraphs, lists, quotes, images, tables, charts, callouts, and dividers.
- [x] Add empty/error states.
- [x] Add a fixture-driven preview route or screen.

## Non-Goals

- Do not build full template marketplace behavior.
- Do not add PPTX/PDF export.
- Do not let the preview app depend on raw AI output.

## Acceptance Criteria

- [x] A fixture document can be paginated and previewed.
- [x] The preview consumes slide units, not Document IR directly.
- [x] All initial block types have a visible representation.
- [x] No visual code relies on AI-specific fields.

## Target Commit

`Add slide preview renderer`
