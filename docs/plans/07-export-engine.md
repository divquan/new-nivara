# Plan 07: Export Engine

## Status

Planned

## Purpose

Export rendered presentations to durable formats.

## Scope

- [ ] Define export interfaces.
- [ ] Add PDF export.
- [ ] Add PPTX export.
- [ ] Add web/share export if needed.
- [ ] Add export tests using fixtures.

## Non-Goals

- Do not export directly from raw AI output.
- Do not bypass validation or pagination.
- Do not make export own meaning or template selection.

## Acceptance Criteria

- [ ] Exporters consume rendered slides or generic slide units.
- [ ] Export output preserves semantic order.
- [ ] Export does not require template-specific AI fields.

## Target Commit

`Add presentation export engine`
