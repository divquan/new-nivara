# Plan 08: Template Importer

## Status

Planned

## Purpose

Allow external design systems to become Nivara templates.

This is intentionally later work. The contract, adapter, renderer, and template registry should exist first.

## Scope

- [ ] Investigate imported PowerPoint templates.
- [ ] Investigate Figma or design-token imports.
- [ ] Map imported design assets to generic block renderers.
- [ ] Preserve the same `SlideUnit` input contract.

## Non-Goals

- Do not change the AI schema for imported templates.
- Do not import templates before the native template registry exists.
- Do not treat imported slide layouts as AI output.

## Acceptance Criteria

- [ ] Imported templates render generic slide units.
- [ ] Imported templates can define visual capabilities and theme data.
- [ ] No AI prompt changes are required for imported templates.

## Target Commit

`Add imported template support`
