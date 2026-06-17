# Plan 08: Template Importer

## Status

In Progress

## Purpose

Allow external design systems to become Nivara templates by defining a controlled importer contract. First slice: template package manifest support.

## Scope

### Slice 1 -- Manifest Support (current)

- [ ] Define `TemplateManifest` type (id, name, version, capabilities, theme tokens, asset references).
- [ ] Build `validateManifest()` function that rejects malformed/incomplete manifests.
- [ ] Build `loadTemplatePackage()` that reads a manifest, validates it, and registers a template component into the existing registry.
- [ ] Imported template consumes SlideUnit[] only -- same contract as native templates.
- [ ] No AI schema changes.

### Future Slices

- [ ] Investigate imported PowerPoint templates.
- [ ] Investigate Figma or design-token imports.
- [ ] Map imported design assets to generic block renderers.

## Non-Goals

- Do not change the AI schema for imported templates.
- Do not treat imported slide layouts as AI output.
- No PPTX/Figma parsing yet -- manifest boundary first.

## Acceptance Criteria (Slice 1)

- [ ] `TemplateManifest` declares id, name, version, description, capabilities, theme, and assets.
- [ ] `validateManifest()` rejects missing required fields and invalid capability values.
- [ ] `loadTemplatePackage()` validates the manifest, registers the template component, and returns the registered `TemplateDefinition`.
- [ ] Manifest-driven template renders SlideUnit[] identically to a native template.
- [ ] Existing native templates still register and render correctly.

## Key Decisions

- Manifest is the stable plug-in contract; real imports (PPTX, Figma) produce manifests.
- Validation runs at registration time, not render time.
- Theme tokens are plain CSS custom properties injected into the template component.
- Asset references are URLs or bundle paths; resolution is deferred to a future slice.

## Files

- `packages/preview/src/templates/manifest.ts` -- types and validation
- `packages/preview/src/templates/loader.ts` -- load + validate + register pipeline
- `packages/preview/src/templates/__tests__/manifest.test.ts`
- `packages/preview/src/templates/__tests__/loader.test.ts`

## Target Commit

`Add template package manifest and loader`
