# Nivara Roadmap

## Goal

Build Nivara as a universal document-to-presentation compiler:

```text
User input
  -> AI content generation
  -> validated Document IR
  -> pagination into Slide Units
  -> template rendering
  -> preview/export
```

## Core Invariant

AI owns meaning. Nivara owns structure. Templates own design.

The AI must not output coordinates, layout names, template names, or hardcoded slide archetypes.

## Milestones

- [x] Architecture ground truth
- [x] Contract layer
- [x] AI document adapter
- [x] Prompt contract and golden examples
- [x] HTML/React preview renderer
- [x] Template system
- [x] Export engine (JSON, HTML, PrintHtml, PDF)
- [ ] Template importer

## Current Next Step

Build the template importer with manifest support.

The export engine is complete (JSON, HTML, PrintHtml, PDF). Next step is to define a controlled importer contract: external template packages declare id, name, version, capabilities, theme, and asset references in a manifest. The importer validates the manifest and registers the template into the existing registry. No PPTX/Figma import yet -- the manifest boundary provides a stable plug-in contract first.
