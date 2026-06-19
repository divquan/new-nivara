import { describe, it, expect } from 'vitest';
import { MockAiProvider } from '../src/provider';
import { parseAIDocumentIR } from '../src/adapter';
import { validateDocumentIR } from '../src/validate';
import { paginateDocument } from '../src/paginate';
import { providerResponseFixtures } from '../src/fixtures/provider-responses/regression-set';

describe('provider response regression: replay raw responses through adapter/validation/pagination', () => {
  for (const fixture of providerResponseFixtures) {
    it(`${fixture.id}: ${fixture.description}`, async () => {
      const provider = new MockAiProvider(fixture.raw);
      const result = await provider.generate({ topic: 'test' });
      expect(result.ok).toBe(true);
      if (!result.ok) return;

      const parsed = parseAIDocumentIR(result.raw);
      expect(parsed.ok).toBe(fixture.expectOk);

      if (fixture.expectOk && parsed.ok) {
        expect(() => validateDocumentIR(parsed.document)).not.toThrow();

        const paginated = paginateDocument(parsed.document);
        expect(paginated.slides.length).toBeGreaterThan(0);
        expect(paginated.slides[0].blocks[0].text).toBe(fixture.expectedTitle);
      } else if (!fixture.expectOk && !parsed.ok) {
        if (fixture.errorHint) {
          expect(parsed.error.message.toLowerCase()).toContain(fixture.errorHint.toLowerCase());
        }
      }
    });
  }
});
