# Plan 08: Template Importer

## Status

In Progress (Slice 2)

## Purpose

Allow external design systems to become Nivara templates by defining a controlled importer contract.

## Scope

### Slice 1 -- Manifest Support (Done)

- [x] Define `TemplateManifest` type (id, name, version, capabilities, theme tokens, asset references).
- [x] Build `validateManifest()` function that rejects malformed/incomplete manifests (unknown root keys, unknown capability keys, strict ID/version/capability/theme/asset validation).
- [x] Build `loadTemplatePackage()` that validates the manifest then registers the template component into the existing registry, preserving version/description/theme/assets on the `TemplateDefinition`.
- [x] Imported template consumes SlideUnit[] only -- same contract as native templates.
- [x] Unknown root keys and unknown capability keys rejected to prevent slide-archetype back doors.

### Slice 2 -- Theme Token Application (current)

- [ ] Build `themeToCssVariables()` helper: converts ThemeTokens into namespaced `--nivara-{category}-{name}` CSS custom properties.
- [ ] Build lightweight `ThemeProvider` component that applies theme CSS vars to its children.
- [ ] Preserve only generic categories: colors, typography, spacing, radius, shadows.
- [ ] Keep assets unresolved (no font/image fetching yet).
- [ ] No AI/schema changes.

### Future Slices

- [ ] Investigate imported PowerPoint templates.
- [ ] Investigate Figma or design-token imports.
- [ ] Map imported design assets to generic block renderers.

## Non-Goals

- Do not change the AI schema for imported templates.
- Do not treat imported slide layouts as AI output.
- No PPTX/Figma parsing yet -- manifest boundary first.

## Acceptance Criteria

### Slice 1 (Done)

- [x] `TemplateManifest` declares id, name, version, description, capabilities, theme, and assets.
- [x] `validateManifest()` rejects missing required fields, invalid IDs/versions/capabilities, unknown root keys, unknown capability keys, invalid theme shapes, and invalid asset refs.
- [x] `loadTemplatePackage()` validates then registers, preserving manifest metadata on the `TemplateDefinition`.
- [x] Existing native templates still register and render correctly.

### Slice 2

- [ ] `themeToCssVariables()` converts ThemeTokens to `Record<string, string>` with `--nivara-{category}-{name}` keys.
- [ ] `ThemeProvider` renders theme CSS vars on a wrapper element.
- [ ] Unknown theme token categories still rejected by `validateManifest()` (unchanged from Slice 1).
- [ ] Theme application does not change SlideUnit, DocumentIR, or AI contracts.

## Key Decisions

- Manifest is the stable plug-in contract; real imports (PPTX, Figma) produce manifests.
- Validation runs at registration time, not render time.
- Theme tokens become CSS custom properties with `--nivara-{category}-{name}` naming.
- ThemeProvider wraps a template's output to inject the CSS vars at render time.
- Asset references are URLs or bundle paths; resolution is deferred to a future slice.

## Files

- `packages/preview/src/templates/manifest.ts` -- types and validation
- `packages/preview/src/templates/theme.ts` -- themeToCssVariables() and ThemeProvider (Slice 2)
- `packages/preview/src/templates/loader.ts` -- load + validate + register pipeline
- `packages/preview/tests/manifest.test.ts` -- manifest validation tests
- `packages/preview/tests/theme.test.tsx` -- theme token application tests (Slice 2)

## Target Commits

- `Add template package manifest and loader` -- Slice 1
- `Add theme token to CSS variable helper and ThemeProvider` -- Slice 2
