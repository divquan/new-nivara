# ADR 0002: Contract Layer Implementation Plan

## Status

Proposed

## Goal

Build the first executable foundation for Nivara's template-agnostic presentation compiler.

The first milestone is not a polished slide generator. It is the stable contract layer that future AI prompts, pagination logic, templates, and exporters must share.

## Milestone 1: Universal Contract Package

Create a small core TypeScript package that owns:

- document IR types
- generic block types
- slide unit types
- template and theme contracts
- runtime validation
- sample fixtures
- deterministic pagination

The package should be dependency-light and testable without a UI.

## Build Order

### 1. Schema and Types

Define the canonical contract:

- `DocumentIR`
- `DocumentSection`
- `Block`
- `SlideUnit`
- `TemplateContract`
- `ThemeContract`
- `PaginationOptions`
- `PaginationResult`

The first block set should include:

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

Rules:

- Block names must be semantic, not visual.
- No block may encode positions, coordinates, templates, layouts, or deck archetypes.
- Runtime validation must reject unknown block types and malformed required fields.

### 2. Fixtures

Add fixtures that represent real contract pressure:

- simple document
- long overflowing document
- mixed-content document

Fixtures should be valid `DocumentIR`, not rendered slides.

### 3. Paginator

Build a deterministic paginator:

- title becomes a title slide
- each section becomes one or more content slides
- blocks are placed according to estimated content weight
- overflow creates continuation slides
- headings should not be orphaned from content when avoidable
- pagination output contains no visual layout decisions

### 4. Reference Template

Build one plain reference renderer that proves the contract works:

- consumes `SlideUnit`
- renders generic blocks only
- does not require custom AI fields
- can output a simple serializable representation suitable for tests

This is not the visual design system. It is a correctness reference.

### 5. Tests

Add tests for:

- valid document validation
- invalid layout-specific fields rejected where applicable
- every initial block type validates
- paginator splits overflow deterministically
- reference template can render every initial block type

## Non-Goals

Do not build in this milestone:

- AI prompt integration
- PPTX export
- PDF export
- rich visual templates
- coordinates or layout systems
- school-specific or pitch-deck-specific slide types

## Expected Commit Sequence

1. `Add contract layer implementation plan`
2. `Add universal document and slide contracts`
3. `Add deterministic document paginator`
4. `Add reference template renderer`
5. `Add contract fixtures and tests`

## Acceptance Criteria

Milestone 1 is complete when:

- a developer can import the contract types
- a raw `DocumentIR` can be validated
- a valid document can be paginated into `SlideUnit[]`
- a reference template can render those slide units
- tests cover the contract and paginator behavior
- no implementation asks AI to choose templates, layouts, coordinates, or slide archetypes
