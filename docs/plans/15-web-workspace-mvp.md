# Plan 15: Web Workspace MVP

## Status

Planned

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

- [ ] Add a web app shell if one does not already exist.
- [ ] Prompt input.
- [ ] Template selector.
- [ ] Export format selector.
- [ ] Generate button.
- [ ] Loading/error states.

### Slice 2 -- Preview Integration

- [ ] Render generated slides with selected template.
- [ ] Reuse preview renderer and template registry.
- [ ] Show validation/provider errors clearly.
- [ ] No template-specific content logic.

### Slice 3 -- Export Integration

- [ ] Export JSON/HTML/PrintHTML from workspace.
- [ ] PDF export behind async/integration path.
- [ ] Download generated artifact.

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

- [ ] User can enter prompt and generate a deck with mock provider.
- [ ] User can switch template without regenerating content.
- [ ] User can preview slides.
- [ ] User can export at least HTML and JSON.
- [ ] Errors are visible and actionable.
- [ ] No AI/template/layout coupling is introduced.

## Key Decisions

- UI comes after CLI and provider boundary to avoid product ambiguity.
- Preview uses existing template registry.
- Editing starts at structured document/block level, not coordinates.

## Files

- `packages/web/` or existing app package if chosen.
- `packages/web/src/`
- `packages/web/tests/`
- `docs/plans/15-web-workspace-mvp.md`

## Target Commits

- `Add web workspace shell` -- Slice 1
- `Add generated deck preview workflow` -- Slice 2
- `Add workspace export workflow` -- Slice 3
- `Add structured document editing boundary` -- Slice 4
