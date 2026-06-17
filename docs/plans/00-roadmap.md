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

## Current Next Step

All planned core milestones (Plans 01 to 09) are now complete. The next phase involves:
1. Integrating real LLM/AI provider APIs to generate the `DocumentIR` (using the AI prompt contracts and golden examples from Plan 04).
2. Building a frontend workspace UI or a CLI compiler wrapper that exposes the orchestrator pipeline directly to users.
3. Expanding the template importer to support converting PPTX or Figma templates into the manifest contract.
