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
- [x] CLI compiler
- [ ] AI provider gateway
- [ ] Prompt generation pipeline
- [ ] CLI generate command
- [ ] Quality and invariant harness
- [ ] Web workspace MVP
- [ ] Release hardening

## Current Next Step

Plan 11: AI Provider Gateway.

The compiler can already turn `DocumentIR` into exported presentations. The remaining product path is:

```text
user prompt
  -> AI provider gateway
  -> validated DocumentIR
  -> app pipeline
  -> CLI/web output
```

Implement the remaining plans in order. Do not build UI, real provider calls, or template-import parsing before their plan gates.
