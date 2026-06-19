import { describe, it, expect } from 'vitest';
import { paginateDocument } from '@nivara/contracts';
import { simpleDocument, longOverflowingDocument, mixedContentDocument } from '@nivara/contracts';
import {
  goldenSchoolTopic,
  goldenBusinessReport,
  goldenPitchContent,
  goldenResearchSummary,
  goldenMixedMedia,
} from '@nivara/contracts';
import { checkPresentationQuality, checkRepeatedSlides } from '../src/quality';
import type { DocumentIR, SlideUnit } from '@nivara/contracts';

describe('checkPresentationQuality', () => {
  describe('golden fixtures pass quality checks', () => {
    const goldenDocs = [
      { id: 'school', doc: goldenSchoolTopic },
      { id: 'business', doc: goldenBusinessReport },
      { id: 'pitch', doc: goldenPitchContent },
      { id: 'research', doc: goldenResearchSummary },
      { id: 'mixed-media', doc: goldenMixedMedia },
      { id: 'simple', doc: simpleDocument },
      { id: 'long-overflowing', doc: longOverflowingDocument },
      { id: 'mixed-content', doc: mixedContentDocument },
    ];

    for (const { id, doc } of goldenDocs) {
      it(`${id}: no errors`, () => {
        const result = checkPresentationQuality(doc);
        const errors = result.issues.filter((i) => i.severity === 'error');
        expect(errors).toHaveLength(0);
      });
    }
  });

  it('reports error for empty title', () => {
    const doc: DocumentIR = { title: '', sections: [{ heading: 'S', blocks: [{ type: 'divider' }] }] };
    const result = checkPresentationQuality(doc);
    expect(result.ok).toBe(false);
    expect(result.issues.some((i) => i.message.includes('Title is empty'))).toBe(true);
  });

  it('reports error for empty sections', () => {
    const doc: DocumentIR = { title: 'T', sections: [] };
    const result = checkPresentationQuality(doc);
    expect(result.ok).toBe(false);
    expect(result.issues.some((i) => i.message.includes('no sections'))).toBe(true);
  });

  it('reports error for section with empty heading', () => {
    const doc: DocumentIR = {
      title: 'T',
      sections: [{ heading: '', blocks: [{ type: 'divider' }] }],
    };
    const result = checkPresentationQuality(doc);
    expect(result.ok).toBe(false);
    expect(result.issues.some((i) => i.message.includes('empty heading'))).toBe(true);
  });

  it('reports error for section with no blocks', () => {
    const doc: DocumentIR = {
      title: 'T',
      sections: [{ heading: 'S', blocks: [] }],
    };
    const result = checkPresentationQuality(doc);
    expect(result.ok).toBe(false);
    expect(result.issues.some((i) => i.message.includes('no blocks'))).toBe(true);
  });

  it('reports warning for overly long block text', () => {
    const doc: DocumentIR = {
      title: 'T',
      sections: [{
        heading: 'S',
        blocks: [{ type: 'paragraph', text: 'x'.repeat(700) }],
      }],
    };
    const result = checkPresentationQuality(doc);
    expect(result.issues.some((i) => i.severity === 'warn' && i.message.includes('too long'))).toBe(true);
  });

  it('reports error for empty block text', () => {
    const doc: DocumentIR = {
      title: 'T',
      sections: [{
        heading: 'S',
        blocks: [{ type: 'paragraph', text: '   ' }],
      }],
    };
    const result = checkPresentationQuality(doc);
    expect(result.ok).toBe(false);
    expect(result.issues.some((i) => i.message.includes('empty'))).toBe(true);
  });

  it('reports warning for list with too many items', () => {
    const doc: DocumentIR = {
      title: 'T',
      sections: [{
        heading: 'S',
        blocks: [{
          type: 'bullets',
          items: Array.from({ length: 20 }, (_, i) => `Item ${i + 1}`),
        }],
      }],
    };
    const result = checkPresentationQuality(doc);
    expect(result.issues.some((i) => i.severity === 'warn' && i.message.includes('List has'))).toBe(true);
  });

  it('reports warning for table with too many rows', () => {
    const doc: DocumentIR = {
      title: 'T',
      sections: [{
        heading: 'S',
        blocks: [{
          type: 'table',
          headers: ['Col'],
          rows: Array.from({ length: 25 }, (_, i) => [`Row ${i + 1}`]),
        }],
      }],
    };
    const result = checkPresentationQuality(doc);
    expect(result.issues.some((i) => i.severity === 'warn' && i.message.includes('Table has'))).toBe(true);
  });

  it('reports warning for too many sections', () => {
    const doc: DocumentIR = {
      title: 'T',
      sections: Array.from({ length: 25 }, (_, i) => ({
        heading: `Section ${i + 1}`,
        blocks: [{ type: 'divider' }],
      })),
    };
    const result = checkPresentationQuality(doc);
    expect(result.issues.some((i) => i.severity === 'warn' && i.message.includes('sections'))).toBe(true);
  });

  it('reports warning for section with too many blocks', () => {
    const doc: DocumentIR = {
      title: 'T',
      sections: [{
        heading: 'S',
        blocks: Array.from({ length: 20 }, () => ({
          type: 'divider' as const,
        })),
      }],
    };
    const result = checkPresentationQuality(doc);
    expect(result.issues.some((i) => i.severity === 'warn' && i.message.includes('blocks'))).toBe(true);
  });

  it('warning-only document returns ok: true', () => {
    const doc: DocumentIR = {
      title: 'T',
      sections: [{
        heading: 'S',
        blocks: [{ type: 'paragraph', text: 'x'.repeat(650) }],
      }],
    };
    const result = checkPresentationQuality(doc);
    expect(result.ok).toBe(true);
    expect(result.issues.every((i) => i.severity === 'warn')).toBe(true);
  });

  it('error documents return ok: false', () => {
    const doc: DocumentIR = { title: '', sections: [] };
    const result = checkPresentationQuality(doc);
    expect(result.ok).toBe(false);
    expect(result.issues.some((i) => i.severity === 'error')).toBe(true);
  });

  it('mixed warn+error returns ok: false', () => {
    const doc: DocumentIR = {
      title: '',
      sections: [{
        heading: 'S',
        blocks: [{ type: 'paragraph', text: 'x'.repeat(650) }],
      }],
    };
    const result = checkPresentationQuality(doc);
    expect(result.ok).toBe(false);
    expect(result.issues.some((i) => i.severity === 'error')).toBe(true);
    expect(result.issues.some((i) => i.severity === 'warn')).toBe(true);
  });
});

describe('checkRepeatedSlides', () => {
  it('detects identical slides', () => {
    const slides: SlideUnit[] = [
      { blocks: [{ type: 'paragraph', text: 'Hello' }] },
      { blocks: [{ type: 'paragraph', text: 'Hello' }] },
      { blocks: [{ type: 'divider' }] },
    ];
    const issues = checkRepeatedSlides(slides);
    expect(issues.some((i) => i.message.includes('Slide 0 and slide 1'))).toBe(true);
  });

  it('returns no issues for golden slides', () => {
    const goldenDocs = [goldenSchoolTopic, goldenBusinessReport, goldenPitchContent];
    for (const doc of goldenDocs) {
      const { slides } = paginateDocument(doc);
      const issues = checkRepeatedSlides(slides);
      expect(issues).toHaveLength(0);
    }
  });
});
