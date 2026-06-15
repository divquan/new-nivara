# ADR 0001: Template-Agnostic Presentation Compiler

## Status

Accepted

## Context

Nivara must support arbitrary presentation templates over time without changing the AI layer for each new design system, deck style, school format, corporate brand, or export target.

The main architectural risk is allowing AI output or business logic to depend on template-specific concepts such as slide names, coordinates, fixed layouts, or domain-specific slide types. Those choices make each future template require prompt changes, schema changes, and custom logic.

## Decision

Nivara is a document-to-presentation compiler with three separate layers:

1. Meaning layer: AI extracts and organizes what the presentation says.
2. Structure layer: Nivara converts content into a generic structured document and paginated slide units.
3. Design layer: templates render generic slide units into a visual presentation.

The stable contract between these layers is a block-based document model.

AI must produce only a template-agnostic document IR:

```json
{
  "document": {
    "title": "Climate Change in Ghana",
    "sections": [
      {
        "heading": "Overview",
        "blocks": [
          {
            "type": "paragraph",
            "text": "Climate change is affecting rainfall patterns and agriculture."
          }
        ]
      }
    ]
  }
}
```

Nivara then paginates the document IR into slide units:

```json
{
  "slides": [
    {
      "blocks": [
        { "type": "title", "text": "Climate Change in Ghana" }
      ]
    },
    {
      "blocks": [
        { "type": "heading", "text": "Overview" },
        {
          "type": "paragraph",
          "text": "Climate change is affecting rainfall patterns and agriculture."
        }
      ]
    }
  ]
}
```

Templates consume only generic slide units and blocks. They control spacing, typography, composition, decoration, and brand expression. They do not control meaning or require custom AI output.

## Ground Truth

These rules are architectural invariants:

- AI output must not include coordinates, absolute positions, layout names, template names, or renderer-specific props.
- AI output must not include hardcoded slide types such as `problem`, `solution`, `market`, `traction`, or `comparison`.
- The document IR is the source of truth for meaning.
- The paginator is the source of truth for slide boundaries and overflow handling.
- Templates are the source of truth for visual presentation only.
- Templates must render the same generic block contract.
- Adding a new template must not require prompt changes or document schema changes.
- Export targets must consume rendered output or generic slide units, not AI-specific structures.
- Domain-specific deck patterns may exist as optional content strategy helpers, but they must compile into the same document IR.

## Initial Block Contract

The block system should start small and grow only when a new block type represents a reusable semantic structure:

- `title`
- `heading`
- `paragraph`
- `bullets`
- `numbered_list`
- `quote`
- `image`
- `table`
- `chart`
- `callout`
- `divider`

Block types describe content semantics, not visual layouts. For example, `callout` is allowed because it means emphasized content; `left_image_right_text` is not allowed because it describes layout.

## Pagination Principles

Pagination is deterministic application logic, not AI logic.

- Sections become one or more slides.
- Blocks are placed according to estimated content capacity.
- Overflow creates additional slides.
- Splitting must preserve semantic order.
- Splitting must avoid orphan headings where possible.
- The paginator may use template capability metadata, but not template-specific slide types.

## Template Principles

A template is a renderer for generic slide units:

```ts
type Template = {
  id: string;
  name: string;
  capabilities: TemplateCapabilities;
  renderSlide(slide: SlideUnit, theme: Theme): RenderedSlide;
};
```

Templates may define:

- typography
- colors
- spacing
- grid behavior
- decorative elements
- block variants
- density preferences
- export-specific rendering details

Templates must not require:

- custom AI prompts
- custom AI schemas
- hardcoded semantic deck types
- slide layouts selected by AI

## Consequences

This keeps Nivara flexible enough to support imported designs, brand systems, educational templates, pitch templates, web rendering, PDF export, and PPTX export without rebuilding the AI layer.

The tradeoff is that pagination and template rendering become first-class engineering problems. That is intentional. Visual quality should come from strong renderers and template metadata, not from making AI guess layout.

## Review Checklist

Use this checklist when adding prompt, schema, pagination, template, or export code:

- Does this change keep AI output template-agnostic?
- Does this change preserve the document IR as the meaning source of truth?
- Does this change avoid hardcoded slide archetypes?
- Can a new template use this without changing AI prompts?
- Is visual behavior owned by the template layer?
- Is overflow handled by the paginator instead of the AI?
- Are new block types semantic rather than visual?
