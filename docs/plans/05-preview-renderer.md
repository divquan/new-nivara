# Plan 05: HTML/React Preview Renderer

## Status

Planned

## Purpose

Create the first inspectable visual output for paginated slide units.

This renderer is for preview and development confidence before export engines are added.

## Scope

- [ ] Add a preview app or package.
- [ ] Consume `SlideUnit[]`.
- [ ] Render generic blocks.
- [ ] Use one simple template.
- [ ] Show title, headings, paragraphs, lists, quotes, images, tables, charts, callouts, and dividers.
- [ ] Add empty/error states.
- [ ] Add a fixture-driven preview route or screen.

## Non-Goals

- Do not build full template marketplace behavior.
- Do not add PPTX/PDF export.
- Do not let the preview app depend on raw AI output.

## Acceptance Criteria

- [ ] A fixture document can be paginated and previewed.
- [ ] The preview consumes slide units, not Document IR directly.
- [ ] All initial block types have a visible representation.
- [ ] No visual code relies on AI-specific fields.

## Target Commit

`Add slide preview renderer`
