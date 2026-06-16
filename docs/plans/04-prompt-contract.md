# Plan 04: Prompt Contract And Golden Examples

## Status

Done

## Purpose

Define the exact AI output contract and examples that keep model output aligned with the Document IR.

## Scope

- [x] Write the system/developer prompt for generating Document IR.
- [x] Include explicit banned fields and concepts.
- [x] Include valid JSON examples.
- [x] Include invalid examples for tests or documentation.
- [x] Add golden examples for different content domains.
- [x] Add regression tests that run golden JSON through the AI adapter.

## Golden Example Set

- [x] School topic presentation.
- [x] Business report.
- [x] Pitch-style content without pitch-specific slide types.
- [x] Research summary.
- [x] Mixed-media presentation with image/table/chart placeholders.

## Non-Goals

- Do not tune visual design here.
- Do not choose templates here.
- Do not add slide layouts to the prompt.

## Acceptance Criteria

- [x] The prompt only asks for Document IR.
- [x] Golden outputs validate through the contract package.
- [x] Bad examples with layout/template/slide-type fields fail validation.

## Target Commit

`Add AI prompt contract examples`
