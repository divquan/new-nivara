import { describe, it, expect } from 'vitest';
import { validateDocumentIR, ValidationError } from '../src/validate';
import {
  simpleDocument,
  longOverflowingDocument,
  mixedContentDocument,
} from '../src/fixtures';

describe('validateDocumentIR', () => {
  describe('valid documents', () => {
    it('accepts a simple document', () => {
      const result = validateDocumentIR(simpleDocument);
      expect(result.title).toBe('Climate Change in Ghana');
      expect(result.sections).toHaveLength(2);
    });

    it('accepts a long overflowing document', () => {
      const result = validateDocumentIR(longOverflowingDocument);
      expect(result.title).toBe('Annual Engineering Report');
      expect(result.sections).toHaveLength(3);
    });

    it('accepts a mixed-content document', () => {
      const result = validateDocumentIR(mixedContentDocument);
      expect(result.title).toBe('The Future of Urban Mobility');
      expect(result.sections).toHaveLength(3);
    });

    it('accepts every initial block type', () => {
      const doc = {
        title: 'All Blocks',
        sections: [
          {
            heading: 'Block Types',
            blocks: [
              { type: 'title', text: 'All Blocks' },
              { type: 'heading', text: 'Section Title' },
              { type: 'paragraph', text: 'A paragraph.' },
              { type: 'bullets', items: ['one', 'two'] },
              { type: 'numbered_list', items: ['first', 'second'] },
              { type: 'quote', text: 'A quote', attribution: 'Author' },
              { type: 'image', src: 'img.png', alt: 'An image' },
              {
                type: 'table',
                headers: ['A', 'B'],
                rows: [['1', '2']],
              },
              {
                type: 'chart',
                labels: ['X', 'Y'],
                datasets: [{ label: 'Series', values: [1, 2] }],
              },
              { type: 'callout', text: 'Important!' },
              { type: 'divider' },
            ],
          },
        ],
      };
      const result = validateDocumentIR(doc);
      expect(result.sections[0].blocks).toHaveLength(11);
    });
  });

  describe('invalid documents', () => {
    it('rejects null', () => {
      expect(() => validateDocumentIR(null)).toThrow(ValidationError);
    });

    it('rejects undefined', () => {
      expect(() => validateDocumentIR(undefined)).toThrow(ValidationError);
    });

    it('rejects missing title', () => {
      expect(() =>
        validateDocumentIR({ sections: [] } as unknown as any)
      ).toThrow(ValidationError);
    });

    it('rejects empty title', () => {
      expect(() =>
        validateDocumentIR({ title: '', sections: [{ heading: 'A', blocks: [] }] })
      ).toThrow(ValidationError);
    });

    it('rejects missing sections', () => {
      expect(() =>
        validateDocumentIR({ title: 'Test' } as unknown as any)
      ).toThrow(ValidationError);
    });

    it('rejects empty sections', () => {
      expect(() =>
        validateDocumentIR({ title: 'Test', sections: [] })
      ).toThrow(ValidationError);
    });

    it('rejects unknown block types', () => {
      expect(() =>
        validateDocumentIR({
          title: 'Test',
          sections: [
            {
              heading: 'Bad',
              blocks: [{ type: 'custom_layout' }],
            },
          ],
        } as unknown as any)
      ).toThrow(/unknown block type/);
    });

    it('rejects block without type field', () => {
      expect(() =>
        validateDocumentIR({
          title: 'Test',
          sections: [
            {
              heading: 'Bad',
              blocks: [{ text: 'no type' }],
            },
          ],
        } as unknown as any)
      ).toThrow(/type/);
    });

    it('rejects paragraph block without text', () => {
      expect(() =>
        validateDocumentIR({
          title: 'Test',
          sections: [
            {
              heading: 'Bad',
              blocks: [{ type: 'paragraph' }],
            },
          ],
        } as unknown as any)
      ).toThrow(/text must be a string/);
    });

    it('rejects image block without src', () => {
      expect(() =>
        validateDocumentIR({
          title: 'Test',
          sections: [
            {
              heading: 'Bad',
              blocks: [{ type: 'image', alt: 'desc' }],
            },
          ],
        } as unknown as any)
      ).toThrow(/src must be a string/);
    });

    it('rejects bullets block with non-array items', () => {
      expect(() =>
        validateDocumentIR({
          title: 'Test',
          sections: [
            {
              heading: 'Bad',
              blocks: [{ type: 'bullets', items: 'not-an-array' }],
            },
          ],
        } as unknown as any)
      ).toThrow(/items must be an array/);
    });

    it('rejects chart block with invalid datasets', () => {
      expect(() =>
        validateDocumentIR({
          title: 'Test',
          sections: [
            {
              heading: 'Bad',
              blocks: [
                {
                  type: 'chart',
                  labels: ['A'],
                  datasets: [{ label: 'X', values: 'not-numbers' }],
                },
              ],
            },
          ],
        } as unknown as any)
      ).toThrow(/datasets/);
    });

    it('rejects section with empty heading', () => {
      expect(() =>
        validateDocumentIR({
          title: 'Test',
          sections: [{ heading: '', blocks: [{ type: 'divider' }] }],
        })
      ).toThrow(/heading must be a non-empty string/);
    });

    it('rejects paragraph block with layout key', () => {
      expect(() =>
        validateDocumentIR({
          title: 'Test',
          sections: [{
            heading: 'Bad',
            blocks: [{ type: 'paragraph', text: 'hi', layout: 'two_column' }],
          }],
        } as unknown as any)
      ).toThrow(/unexpected keys.*"layout"/);
    });

    it('rejects block with x coordinate', () => {
      expect(() =>
        validateDocumentIR({
          title: 'Test',
          sections: [{
            heading: 'Bad',
            blocks: [{ type: 'paragraph', text: 'hi', x: 10 }],
          }],
        } as unknown as any)
      ).toThrow(/unexpected keys.*"x"/);
    });

    it('rejects block with y coordinate', () => {
      expect(() =>
        validateDocumentIR({
          title: 'Test',
          sections: [{
            heading: 'Bad',
            blocks: [{ type: 'paragraph', text: 'hi', y: 20 }],
          }],
        } as unknown as any)
      ).toThrow(/unexpected keys.*"y"/);
    });

    it('rejects block with position key', () => {
      expect(() =>
        validateDocumentIR({
          title: 'Test',
          sections: [{
            heading: 'Bad',
            blocks: [{ type: 'paragraph', text: 'hi', position: 'top' }],
          }],
        } as unknown as any)
      ).toThrow(/unexpected keys.*"position"/);
    });

    it('rejects block with template key', () => {
      expect(() =>
        validateDocumentIR({
          title: 'Test',
          sections: [{
            heading: 'Bad',
            blocks: [{ type: 'paragraph', text: 'hi', template: 'modern' }],
          }],
        } as unknown as any)
      ).toThrow(/unexpected keys.*"template"/);
    });

    it('rejects block with slideType key', () => {
      expect(() =>
        validateDocumentIR({
          title: 'Test',
          sections: [{
            heading: 'Bad',
            blocks: [{ type: 'paragraph', text: 'hi', slideType: 'problem' }],
          }],
        } as unknown as any)
      ).toThrow(/unexpected keys.*"slideType"/);
    });

    it('rejects document with layout key at root', () => {
      expect(() =>
        validateDocumentIR({
          title: 'Test',
          sections: [{ heading: 'A', blocks: [{ type: 'divider' }] }],
          layout: 'two_column',
        } as unknown as any)
      ).toThrow(/unexpected keys.*"layout"/);
    });

    it('rejects document with template key at root', () => {
      expect(() =>
        validateDocumentIR({
          title: 'Test',
          sections: [{ heading: 'A', blocks: [{ type: 'divider' }] }],
          template: 'modern',
        } as unknown as any)
      ).toThrow(/unexpected keys.*"template"/);
    });

    it('rejects document with slideType at root', () => {
      expect(() =>
        validateDocumentIR({
          title: 'Test',
          sections: [{ heading: 'A', blocks: [{ type: 'divider' }] }],
          slideType: 'pitch',
        } as unknown as any)
      ).toThrow(/unexpected keys.*"slideType"/);
    });

    it('rejects section with layout key', () => {
      expect(() =>
        validateDocumentIR({
          title: 'Test',
          sections: [{
            heading: 'A',
            blocks: [{ type: 'divider' }],
            layout: 'two_column',
          }],
        } as unknown as any)
      ).toThrow(/unexpected keys.*"layout"/);
    });

    it('rejects section with template key', () => {
      expect(() =>
        validateDocumentIR({
          title: 'Test',
          sections: [{
            heading: 'A',
            blocks: [{ type: 'divider' }],
            template: 'modern',
          }],
        } as unknown as any)
      ).toThrow(/unexpected keys.*"template"/);
    });

    it('rejects chart dataset with extra color key', () => {
      expect(() =>
        validateDocumentIR({
          title: 'Test',
          sections: [{
            heading: 'Chart',
            blocks: [{
              type: 'chart',
              labels: ['A', 'B'],
              datasets: [{ label: 'S1', values: [1, 2], color: 'red' }],
            }],
          }],
        } as unknown as any)
      ).toThrow(/unexpected keys.*"color"/);
    });

    it('rejects chart dataset with extra layout key', () => {
      expect(() =>
        validateDocumentIR({
          title: 'Test',
          sections: [{
            heading: 'Chart',
            blocks: [{
              type: 'chart',
              labels: ['A', 'B'],
              datasets: [{ label: 'S1', values: [1, 2], layout: 'stacked' }],
            }],
          }],
        } as unknown as any)
      ).toThrow(/unexpected keys.*"layout"/);
    });
  });
});
