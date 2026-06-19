import { describe, it, expect } from 'vitest';
import { MockAiProvider } from '../src/provider';
import { parseAIDocumentIR } from '../src/adapter';
import { validateDocumentIR } from '../src/validate';
import { paginateDocument } from '../src/paginate';
import { goldenPromptFixtures } from '../src/fixtures/prompts/golden-set';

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
