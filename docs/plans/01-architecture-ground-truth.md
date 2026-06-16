# Plan 01: Architecture Ground Truth

## Status

Done

## Purpose

Write down the foundational rules that keep Nivara template-agnostic as the product grows.

## Completed

- [x] Defined Nivara as a document-to-presentation compiler.
- [x] Split the system into meaning, structure, and design layers.
- [x] Established Document IR as the source of truth for meaning.
- [x] Established paginator ownership over slide boundaries and overflow.
- [x] Established templates as renderers of generic slide units.
- [x] Banned AI-owned coordinates, layouts, template names, and slide archetypes.

## Artifacts

- `docs/architecture/0001-template-agnostic-presentation-compiler.md`
- `docs/architecture/0002-contract-layer-implementation-plan.md`

## Exit Criteria

- [x] Architecture rules are documented.
- [x] The rules can be used as a review checklist for future code.
