# Plan 06: Template System

## Status

Planned

## Purpose

Make visual design pluggable while preserving the generic slide unit contract.

## Scope

- [ ] Define template registry behavior.
- [ ] Define template capability metadata.
- [ ] Support multiple templates consuming the same `SlideUnit`.
- [ ] Add template-level density and supported-block metadata.
- [ ] Add tests proving the same slide units render through multiple templates.

## Non-Goals

- Do not let templates require custom AI output.
- Do not introduce slide archetypes like problem/solution.
- Do not add imported PowerPoint/Figma templates yet.

## Acceptance Criteria

- [ ] New templates can be registered without changing AI prompts.
- [ ] Templates consume generic blocks only.
- [ ] Template capabilities can influence pagination without introducing template-specific slide types.

## Target Commit

`Add pluggable template registry`
