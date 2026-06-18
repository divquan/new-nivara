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
- [x] Template importer
- [x] App pipeline orchestrator
- [ ] CLI compiler (Slice 1 complete)

## Current Next Step

Build out CLI compiler PDF integration (Plan 10 Slice 2), enabling `--export pdf` through the async orchestrator pipeline while ensuring default tests remain independent of Chromium.
