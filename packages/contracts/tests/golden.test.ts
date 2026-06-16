import { describe, it, expect } from 'vitest';
import { parseAIDocumentIR } from '../src/adapter';
import {
  goldenSchoolTopic,
  goldenBusinessReport,
  goldenPitchContent,
  goldenResearchSummary,
  goldenMixedMedia,
} from '../src/fixtures/golden';

describe('golden examples pass through the AI adapter', () => {
  it('accepts school topic presentation', () => {
    const result = parseAIDocumentIR(goldenSchoolTopic);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.document.title).toBe('Photosynthesis: The Engine of Life');
      expect(result.document.sections).toHaveLength(3);
    }
  });

  it('accepts business report', () => {
    const result = parseAIDocumentIR(goldenBusinessReport);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.document.title).toBe('Q4 2025 Performance Review');
      expect(result.document.sections).toHaveLength(4);
    }
  });

  it('accepts pitch-style content without pitch slide types', () => {
    const result = parseAIDocumentIR(goldenPitchContent);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.document.title).toBe('NexusPay: Reimagining Cross-Border Payments');
      expect(result.document.sections).toHaveLength(5);
    }
  });

  it('accepts research summary', () => {
    const result = parseAIDocumentIR(goldenResearchSummary);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.document.title).toBe('Advances in CRISPR Gene Editing: 2025 Review');
      expect(result.document.sections).toHaveLength(4);
    }
  });

  it('accepts mixed-media presentation with image, table, chart', () => {
    const result = parseAIDocumentIR(goldenMixedMedia);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.document.title).toBe('Mars Colony: 2050 Mission Architecture');
      expect(result.document.sections).toHaveLength(4);
    }
  });

  it('rejects golden-style payload with layout at document root', () => {
    const result = parseAIDocumentIR({ ...goldenSchoolTopic, layout: 'title_bullets' });
    expect(result.ok).toBe(false);
  });

  it('rejects golden-style payload with template at document root', () => {
    const result = parseAIDocumentIR({ ...goldenBusinessReport, template: 'modern' });
    expect(result.ok).toBe(false);
  });

  it('rejects golden-style payload with slideType at block level', () => {
    const doc = structuredClone(goldenPitchContent);
    doc.sections[0].blocks[0].slideType = 'problem';
    const result = parseAIDocumentIR(doc);
    expect(result.ok).toBe(false);
  });
});
