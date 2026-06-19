import { describe, it, expect } from 'vitest';
import { MockAiProvider } from '../src/provider';
import { parseAIDocumentIR } from '../src/adapter';
import { validateDocumentIR } from '../src/validate';
import { paginateDocument } from '../src/paginate';
import { goldenPromptFixtures } from '../src/fixtures/prompts/golden-set';
import {
  goldenSchoolTopic,
  goldenBusinessReport,
  goldenPitchContent,
} from '../src/fixtures';

describe('golden prompts: provider -> adapter -> validation -> pagination', () => {
  for (const fixture of goldenPromptFixtures) {
    it(`${fixture.id}: mock provider output passes the full pipeline`, async () => {
      const provider = new MockAiProvider(JSON.stringify(fixture.response));
      const raw = await provider.generate({ topic: fixture.prompt });
      expect(raw.ok).toBe(true);
      if (!raw.ok) return;

      const parsed = parseAIDocumentIR(raw.raw);
      expect(parsed.ok).toBe(true);
      if (!parsed.ok) return;

      expect(() => validateDocumentIR(parsed.document)).not.toThrow();

      const { slides } = paginateDocument(parsed.document);
      expect(slides.length).toBeGreaterThanOrEqual(fixture.response.sections.length);
      expect(slides[0].blocks[0].text).toBe(fixture.response.title);
    });
  }
});

describe('architecture invariants: AI output must not encode coordinates, layout, template, or slide archetypes', () => {
  const fixtures = [goldenSchoolTopic, goldenBusinessReport, goldenPitchContent];

  describe('coordinates rejected at block level', () => {
    for (const coord of ['x', 'y', 'width', 'height'] as const) {
      it(`rejects "${coord}" on a paragraph block`, () => {
        for (const fixture of fixtures) {
          const doc = structuredClone(fixture);
          const block = doc.sections[0].blocks[0] as Record<string, unknown>;
          block[coord] = coord === 'width' || coord === 'height' ? 400 : 100;
          const result = parseAIDocumentIR(doc);
          expect(result.ok).toBe(false);
        }
      });
    }
  });

  describe('layout and template rejected at section level', () => {
    for (const key of ['layout', 'template'] as const) {
      it(`rejects "${key}" on a section`, () => {
        for (const fixture of fixtures) {
          const doc = structuredClone(fixture);
          (doc.sections[0] as Record<string, unknown>)[key] = 'some-value';
          const result = parseAIDocumentIR(doc);
          expect(result.ok).toBe(false);
        }
      });
    }
  });

  describe('layout and template rejected at document root', () => {
    for (const key of ['layout', 'template'] as const) {
      it(`rejects "${key}" on document root`, () => {
        for (const fixture of fixtures) {
          const doc = structuredClone(fixture) as Record<string, unknown>;
          doc[key] = key === 'template' ? 'modern' : 'title_bullets';
          const result = parseAIDocumentIR(doc);
          expect(result.ok).toBe(false);
        }
      });
    }
  });

  describe('slide archetypes rejected at block level', () => {
    for (const archetype of ['problem', 'solution', 'comparison', 'pitch', 'overview'] as const) {
      it(`rejects slideType "${archetype}"`, () => {
        for (const fixture of fixtures) {
          const doc = structuredClone(fixture);
          (doc.sections[0].blocks[0] as Record<string, unknown>).slideType = archetype;
          const result = parseAIDocumentIR(doc);
          expect(result.ok).toBe(false);
        }
      });
    }
  });
});
