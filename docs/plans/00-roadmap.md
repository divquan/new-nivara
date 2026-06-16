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
- [ ] AI document adapter
- [ ] Prompt contract and golden examples
- [ ] HTML/React preview renderer
- [ ] Template system
- [ ] Export engine
- [ ] Template importer

## Current Next Step

Implement the AI document adapter.

The adapter should take unknown raw AI JSON, validate it against the contract package, reject layout-specific pollution, and return a trusted `DocumentIR`.
