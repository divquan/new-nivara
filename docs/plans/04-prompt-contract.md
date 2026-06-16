# Plan 04: Prompt Contract And Golden Examples

## Status

Planned

## Purpose

Define the exact AI output contract and examples that keep model output aligned with the Document IR.

## Scope

- [ ] Write the system/developer prompt for generating Document IR.
- [ ] Include explicit banned fields and concepts.
- [ ] Include valid JSON examples.
- [ ] Include invalid examples for tests or documentation.
- [ ] Add golden examples for different content domains.
- [ ] Add regression tests that run golden JSON through the AI adapter.

## Golden Example Set

- [ ] School topic presentation.
- [ ] Business report.
- [ ] Pitch-style content without pitch-specific slide types.
- [ ] Research summary.
- [ ] Mixed-media presentation with image/table/chart placeholders.

## Non-Goals

- Do not tune visual design here.
- Do not choose templates here.
- Do not add slide layouts to the prompt.

## Acceptance Criteria

- [ ] The prompt only asks for Document IR.
- [ ] Golden outputs validate through the contract package.
- [ ] Bad examples with layout/template/slide-type fields fail validation.

## Target Commit

`Add AI prompt contract examples`
