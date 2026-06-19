# Plan 15: Web Workspace MVP

## Status

In Progress (Slices 1-3 implemented, awaiting review)

## Purpose

Build the first user-facing web workflow after the CLI and generation pipeline are stable.

The workspace should expose the product loop:

```text
prompt
  -> generate DocumentIR
  -> choose template
  -> preview slides
  -> export
```

## Scope

### Slice 1 -- Local Workspace Shell

- [x] Add a web app shell if one does not already exist.
- [x] Prompt input.
- [x] Template selector.
- [x] Export format selector.
- [x] Generate button.
- [x] Loading/error states.

### Slice 2 -- Preview Integration

- [x] Render generated slides with selected template.
- [x] Reuse preview renderer and template registry.
- [x] Show validation/provider errors clearly.
- [x] No template-specific content logic.

### Slice 3 -- Export Integration

- [x] Export JSON/HTML/PrintHTML from workspace (browser-safe inline exporters, no server deps).
- [ ] PDF export behind async/integration path (deferred -- requires server-side rendering or separate packaging).
- [x] Download generated artifact via Blob/URL.createObjectURL.

### Slice 4 -- Editing Boundary

- [ ] Allow editing generated `DocumentIR` or structured blocks only.
- [ ] Do not introduce slide layout editing yet.
- [ ] Preserve validation before preview/export.

## Non-Goals

- No collaborative editing.
- No accounts/auth.
- No server deployment.
- No Figma/PPTX importer.
- No drag-and-drop layout editor.

## Acceptance Criteria

- [x] User can enter prompt and generate a deck with mock provider.
- [x] User can switch template without regenerating content.
- [x] User can preview slides.
- [x] User can export at least HTML and JSON.
- [x] Errors are visible and actionable.
- [x] No AI/template/layout coupling is introduced.

## Key Decisions

- UI comes after CLI and provider boundary to avoid product ambiguity.
- Preview uses existing template registry.
- Editing starts at structured document/block level, not coordinates.

## Files

- `packages/web/`
- `packages/web/src/`
- `packages/web/tests/`
- `docs/plans/15-web-workspace-mvp.md`

## Target Commits

- `Add web workspace shell` -- Slice 1
- `Add generated deck preview workflow` -- Slice 2
- `Add workspace export workflow` -- Slice 3
- `Add structured document editing boundary` -- Slice 4
