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
- [ ] HTML/React preview renderer
- [ ] Template system
- [ ] Export engine
- [ ] Template importer

## Current Next Step

Build the first visual preview renderer.

The preview renderer takes paginated SlideUnits and renders them as HTML/React. Template system comes after; this first renderer is a plain reference that proves end-to-end data flow from document to visual output.
