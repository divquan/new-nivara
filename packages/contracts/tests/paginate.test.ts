import { describe, it, expect } from 'vitest';
import { paginateDocument } from '../src/paginate';
import {
  simpleDocument,
  longOverflowingDocument,
  mixedContentDocument,
} from '../src/fixtures';

describe('paginateDocument', () => {
  describe('simple document', () => {
    const result = paginateDocument(simpleDocument);

    it('creates a title slide as the first slide', () => {
      expect(result.slides[0].blocks).toHaveLength(1);
      expect(result.slides[0].blocks[0].type).toBe('title');
      expect(result.slides[0].blocks[0]).toHaveProperty('text', 'Climate Change in Ghana');
    });

    it('creates slides for each section', () => {
      const contentSlides = result.slides.slice(1);
      expect(contentSlides.length).toBeGreaterThanOrEqual(1);
    });

    it('starts each content slide with a heading', () => {
      const contentSlides = result.slides.slice(1);
      for (const slide of contentSlides) {
        expect(slide.blocks[0].type).toBe('heading');
      }
    });

    it('reports correct total slide count', () => {
      expect(result.totalSlides).toBe(result.slides.length);
    });
  });

  describe('long overflowing document', () => {
    const result = paginateDocument(longOverflowingDocument);

    it('splits into multiple slides per section', () => {
      expect(result.slides.length).toBeGreaterThan(4);
    });

    it('does not orphan headings', () => {
      for (let i = 1; i < result.slides.length; i++) {
        const slide = result.slides[i];
        if (slide.blocks[0]?.type === 'heading') {
          expect(slide.blocks.length).toBeGreaterThan(1);
        }
      }
    });

    it('preserves block order within each section', () => {
      const allBlocks = result.slides
        .slice(1)
        .flatMap((s) => s.blocks)
        .filter((b) => b.type !== 'heading');

      const expectedTypes = longOverflowingDocument.sections.flatMap((sec) =>
        sec.blocks.map((b) => b.type)
      );
      const actualTypes = allBlocks.map((b) => b.type);
      expect(actualTypes).toEqual(expectedTypes);
    });
  });

  describe('mixed content document', () => {
    const result = paginateDocument(mixedContentDocument);

    it('paginates a document with diverse block types', () => {
      expect(result.slides.length).toBeGreaterThanOrEqual(4);
    });

    it('includes all block types in output', () => {
      const seenTypes = new Set(
        result.slides.flatMap((s) => s.blocks.map((b) => b.type))
      );
      expect(seenTypes.has('title')).toBe(true);
      expect(seenTypes.has('heading')).toBe(true);
      expect(seenTypes.has('paragraph')).toBe(true);
      expect(seenTypes.has('bullets')).toBe(true);
      expect(seenTypes.has('numbered_list')).toBe(true);
      expect(seenTypes.has('quote')).toBe(true);
      expect(seenTypes.has('callout')).toBe(true);
      expect(seenTypes.has('divider')).toBe(true);
    });
  });

  describe('block splitting', () => {
    it('splits a long paragraph across slides', () => {
      const doc = {
        title: 'Test',
        sections: [{
          heading: 'Long Content',
          blocks: [{ type: 'paragraph' as const, text: 'A. '.repeat(500) }],
        }],
      };
      const result = paginateDocument(doc, { slideCapacity: 3 });
      const contentSlides = result.slides.slice(1);
      expect(contentSlides.length).toBeGreaterThan(1);
      const paraCount = result.slides
        .slice(1)
        .flatMap((s) => s.blocks)
        .filter((b) => b.type === 'paragraph').length;
      expect(paraCount).toBeGreaterThan(1);
    });

    it('splits a large bullet list across slides', () => {
      const doc = {
        title: 'Test',
        sections: [{
          heading: 'Long List',
          blocks: [{
            type: 'bullets' as const,
            items: Array.from({ length: 30 }, (_, i) => `Item ${i + 1}`),
          }],
        }],
      };
      const result = paginateDocument(doc, { slideCapacity: 3 });
      const contentSlides = result.slides.slice(1);
      expect(contentSlides.length).toBeGreaterThan(1);
    });

    it('splits a large numbered list across slides', () => {
      const doc = {
        title: 'Test',
        sections: [{
          heading: 'Long List',
          blocks: [{
            type: 'numbered_list' as const,
            items: Array.from({ length: 30 }, (_, i) => `Step ${i + 1}`),
          }],
        }],
      };
      const result = paginateDocument(doc, { slideCapacity: 3 });
      const contentSlides = result.slides.slice(1);
      expect(contentSlides.length).toBeGreaterThan(1);
    });

    it('splits a large table across slides', () => {
      const doc = {
        title: 'Test',
        sections: [{
          heading: 'Big Table',
          blocks: [{
            type: 'table' as const,
            headers: ['A', 'B'],
            rows: Array.from({ length: 20 }, (_, i) => [`x${i}`, `${i}`]),
          }],
        }],
      };
      const result = paginateDocument(doc, { slideCapacity: 3 });
      const contentSlides = result.slides.slice(1);
      expect(contentSlides.length).toBeGreaterThan(1);
    });

    it('splits a long quote across slides', () => {
      const doc = {
        title: 'Test',
        sections: [{
          heading: 'Long Quote',
          blocks: [{ type: 'quote' as const, text: 'Word. '.repeat(600), attribution: 'Author' }],
        }],
      };
      const result = paginateDocument(doc, { slideCapacity: 3 });
      const quoteCount = result.slides
        .slice(1)
        .flatMap((s) => s.blocks)
        .filter((b) => b.type === 'quote').length;
      expect(quoteCount).toBeGreaterThan(1);
    });

    it('splits a long callout across slides', () => {
      const doc = {
        title: 'Test',
        sections: [{
          heading: 'Long Callout',
          blocks: [{ type: 'callout' as const, text: 'Note. '.repeat(600) }],
        }],
      };
      const result = paginateDocument(doc, { slideCapacity: 3 });
      const calloutCount = result.slides
        .slice(1)
        .flatMap((s) => s.blocks)
        .filter((b) => b.type === 'callout').length;
      expect(calloutCount).toBeGreaterThan(1);
    });
  });

  describe('capacity validation', () => {
    it('uses default capacity when options are omitted', () => {
      const result = paginateDocument(simpleDocument);
      expect(result.totalSlides).toBeGreaterThan(0);
    });

    it('rejects capacity of 0', () => {
      expect(() =>
        paginateDocument(simpleDocument, { slideCapacity: 0 })
      ).toThrow(RangeError);
    });

    it('rejects negative capacity', () => {
      expect(() =>
        paginateDocument(simpleDocument, { slideCapacity: -1 })
      ).toThrow(RangeError);
    });

    it('rejects NaN capacity', () => {
      expect(() =>
        paginateDocument(simpleDocument, { slideCapacity: NaN })
      ).toThrow(RangeError);
    });

    it('rejects Infinity capacity', () => {
      expect(() =>
        paginateDocument(simpleDocument, { slideCapacity: Infinity })
      ).toThrow(RangeError);
    });

    it('rejects non-numeric capacity', () => {
      expect(() =>
        paginateDocument(simpleDocument, { slideCapacity: 'five' as any })
      ).toThrow(RangeError);
    });
  });

  describe('custom capacity', () => {
    it('produces more slides with smaller capacity', () => {
      const large = paginateDocument(simpleDocument, { slideCapacity: 10 });
      const small = paginateDocument(simpleDocument, { slideCapacity: 2 });
      expect(small.totalSlides).toBeGreaterThanOrEqual(large.totalSlides);
    });

    it('produces one slide per section with large capacity', () => {
      const result = paginateDocument(simpleDocument, { slideCapacity: 100 });
      const contentSlides = result.slides.slice(1);
      expect(contentSlides.length).toBe(simpleDocument.sections.length);
    });
  });
});
