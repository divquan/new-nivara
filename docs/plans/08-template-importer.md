# Plan 08: Template Importer

## Status

Complete (all 7 slices)

## Purpose

Allow external design systems to become Nivara templates by defining a controlled importer contract.

## Scope

### Slice 1 -- Manifest Support (Done)

- [x] Define `TemplateManifest` type (id, name, version, capabilities, theme tokens, asset references).
- [x] Build `validateManifest()` function that rejects malformed/incomplete manifests (unknown root keys, unknown capability keys, strict ID/version/capability/theme/asset validation).
- [x] Build `loadTemplatePackage()` that validates the manifest then registers the template component into the existing registry, preserving version/description/theme/assets on the `TemplateDefinition`.
- [x] Imported template consumes SlideUnit[] only -- same contract as native templates.
- [x] Unknown root keys and unknown capability keys rejected to prevent slide-archetype back doors.

### Slice 2 -- Theme Token Application (Done)

- [x] Build `themeToCssVariables()` helper: converts ThemeTokens into namespaced `--nivara-{category}-{name}` CSS custom properties using exact manifest category names.
- [x] Build lightweight `ThemeProvider` component that applies theme CSS vars to its children.
- [x] Preserve only generic categories: colors, typography, spacing, radius, shadows.
- [x] Keep assets unresolved (no font/image fetching yet).
- [x] No AI/schema changes.

### Slice 3 -- Imported Template Render Wrapper (Done)

- [x] `loadTemplatePackage()` wraps imported component with `ThemeProvider` when manifest has `theme`.
- [x] Template without theme registers without wrapping.
- [x] Wrapped component still receives the same `SlideUnit[]` as native templates.
- [x] No AI/schema/SlideUnit changes.

### Slice 4 -- Asset Reference Resolution (Done)

- [x] Build `resolveAssetRefs()` that normalises asset refs into a lookup map (`byId`, `byType`).
- [x] Detect duplicate asset IDs (rejected at validation time).
- [x] Expose `getTemplateAsset(template, assetId)` convenience helper.
- [x] No fetching, no font/image injection yet.
- [x] No AI/schema/SlideUnit changes.

### Slice 5 -- Template Package Fixtures (Done)

- [x] Add 1-2 sample imported template packages under preview fixtures dir.
- [x] Each fixture includes: manifest, component, theme tokens (when applicable), asset refs.
- [x] Load fixture with `loadTemplatePackage()`.
- [x] Render from generic `SlideUnit[]`.
- [x] Assert theme CSS vars are present.
- [x] Assert asset helpers can find declared assets.
- [x] No AI/schema/DocumentIR/SlideUnit changes.

### Slice 6 -- Template Package Public API (Done)

- [x] Add `TemplatePackage` type: `{ manifest: TemplateManifest; component: FC<{ slides: SlideUnit[] }> }`.
- [x] Add `loadTemplatePackageFromObject(pkg)` as the canonical single-object entry point.
- [x] Keep `loadTemplatePackage(manifest, component)` for backwards compatibility.
- [x] Export `TemplatePackage` from package public API.
- [x] Update fixtures/tests to cover package-object API path.
- [x] No PPTX/Figma parsing yet.

### Slice 7 -- Importer Error Contract (Done)

- [x] `TemplateLoadError` discriminated union with `INVALID_MANIFEST` and `DUPLICATE_TEMPLATE_ID` codes.
- [x] `loadTemplatePackageResult()` returns `{ ok: true, template } | { ok: false, error }`.
- [x] Throwing loaders preserved for backwards compatibility.
- [x] Failed loads do not mutate the registry.
- [x] No AI/schema/SlideUnit changes.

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

### Slice 2 (Done)

- [x] `themeToCssVariables()` converts ThemeTokens to `Record<string, string>` with `--nivara-{category}-{name}` keys.
- [x] `ThemeProvider` renders theme CSS vars on a wrapper element.
- [x] Unknown theme token categories still rejected by `validateManifest()` (unchanged from Slice 1).
- [x] Theme application does not change SlideUnit, DocumentIR, or AI contracts.

### Slice 3 (Done)

- [x] `loadTemplatePackage()` wraps imported component with `ThemeProvider` when theme exists.
- [x] Template without theme registers without wrapping (component identity preserved).
- [x] Wrapped component passes `SlideUnit[]` through to the inner component.
- [x] Native templates are unaffected by wrapping logic.

### Slice 4

- [x] `resolveAssetRefs()` returns `{ byId, byType, duplicateIds }` from an `AssetReference[]`.
- [x] `validateManifest()` rejects duplicate asset IDs.
- [x] `getTemplateAsset(template, assetId)` returns the matching asset or undefined.
- [x] No fetching or font/image injection.

### Slice 5

- [x] Fixture directories with manifest + component + theme + assets.
- [x] Loaded via `loadTemplatePackage()` and rendered from `SlideUnit[]`.
- [x] Theme CSS vars present in rendered output.
- [x] Asset helpers resolve declared assets correctly.

### Slice 6

- [x] `TemplatePackage` type bundles manifest + component.
- [x] `loadTemplatePackageFromObject()` accepts one object and delegates to the existing load+wrap+register pipeline.
- [x] Old `loadTemplatePackage(manifest, component)` still works.
- [x] Package-object API is the canonical import path for external converters.

### Slice 7

- [x] `TemplateLoadError` type with `INVALID_MANIFEST` and `DUPLICATE_TEMPLATE_ID` codes.
- [x] `loadTemplatePackageResult()` returns result object instead of throwing.
- [x] Throwing loaders still work unchanged.
- [x] Failed loads do not register.

## Key Decisions

- Manifest is the stable plug-in contract; real imports (PPTX, Figma) produce manifests.
- Validation runs at registration time, not render time.
- Theme tokens become CSS custom properties with `--nivara-{category}-{name}` naming.
- ThemeProvider wraps a template's output to inject the CSS vars at render time.
- Asset references are URLs or bundle paths; resolution is deferred to a future slice.
- Duplicate asset IDs are rejected at manifest validation time.
- AssetMap provides O(1) by-ID and by-type lookup for render-time usage.

## Files

- `packages/preview/src/templates/manifest.ts` -- types and validation
- `packages/preview/src/templates/theme.tsx` -- themeToCssVariables(), ThemeProvider, and wrapWithTheme (Slices 2 & 3)
- `packages/preview/src/templates/loader.ts` -- load + validate + register + auto-wrap pipeline (Slice 3)
- `packages/preview/tests/manifest.test.ts` -- manifest validation + loader tests
- `packages/preview/tests/theme.test.tsx` -- theme token application + wrapWithTheme + loadTemplatePackage integration tests (Slices 2 & 3)
- `packages/preview/src/templates/assets.ts` -- asset resolution contract (Slice 4)
- `packages/preview/tests/assets.test.ts` -- asset resolution tests (Slice 4)
- `packages/preview/src/templates/fixtures/` -- sample imported template packages (Slice 5)
- `packages/preview/tests/fixtures.test.tsx` -- end-to-end fixture integration tests (Slice 5)
- `packages/preview/src/templates/loader.ts` -- `TemplatePackage` type and `loadTemplatePackageFromObject` (Slice 6)
- `packages/preview/tests/loader-result.test.tsx` -- result API tests (Slice 7)

## Target Commits

- `Add template package manifest and loader` -- Slice 1
- `Add theme token to CSS variable helper and ThemeProvider` -- Slice 2
- `Wrap imported templates with ThemeProvider in loadTemplatePackage` -- Slice 3
- `Add asset reference resolution contract` -- Slice 4
- `Add template package fixtures` -- Slice 5
- `Add template package public API` -- Slice 6
- `Add importer error contract` -- Slice 7
