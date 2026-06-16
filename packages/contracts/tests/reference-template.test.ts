import { describe, it, expect } from 'vitest';
import { formatBlock, renderSlide, renderAllSlides, referenceTemplate } from '../src/templates/reference';
import { paginateDocument } from '../src/paginate';
import { simpleDocument, mixedContentDocument } from '../src/fixtures';
import type { Block } from '../src/types';

describe('Reference Template', () => {
  describe('TemplateContract', () => {
    it('exports a TemplateContract with id, name, and renderSlide', () => {
      expect(referenceTemplate.id).toBe('reference');
      expect(referenceTemplate.name).toBe('Reference Template');
      expect(typeof referenceTemplate.renderSlide).toBe('function');
    });

    it('has capabilities listing all initial block types', () => {
      expect(referenceTemplate.capabilities).toBeDefined();
      expect(referenceTemplate.capabilities!.supportedBlockTypes).toContain('title');
      expect(referenceTemplate.capabilities!.supportedBlockTypes).toContain('heading');
      expect(referenceTemplate.capabilities!.supportedBlockTypes).toContain('paragraph');
      expect(referenceTemplate.capabilities!.supportedBlockTypes).toContain('bullets');
      expect(referenceTemplate.capabilities!.supportedBlockTypes).toContain('numbered_list');
      expect(referenceTemplate.capabilities!.supportedBlockTypes).toContain('quote');
      expect(referenceTemplate.capabilities!.supportedBlockTypes).toContain('image');
      expect(referenceTemplate.capabilities!.supportedBlockTypes).toContain('table');
      expect(referenceTemplate.capabilities!.supportedBlockTypes).toContain('chart');
      expect(referenceTemplate.capabilities!.supportedBlockTypes).toContain('callout');
      expect(referenceTemplate.capabilities!.supportedBlockTypes).toContain('divider');
    });

    it('renderSlide returns a serializable object with theme, blocks, and rendered', () => {
      const result = referenceTemplate.renderSlide({
        blocks: [{ type: 'heading', text: 'Hello' }],
      });
      expect(result).toHaveProperty('theme', 'reference');
      expect(result).toHaveProperty('rendered');
      expect(result.rendered).toContain('[HEADING] Hello');
    });
  });
  describe('formatBlock', () => {
    it('formats a title block', () => {
      const result = formatBlock({ type: 'title', text: 'Hello' });
      expect(result).toBe('[TITLE] Hello');
    });

    it('formats a heading block', () => {
      const result = formatBlock({ type: 'heading', text: 'Section' });
      expect(result).toBe('[HEADING] Section');
    });

    it('formats a paragraph block', () => {
      const result = formatBlock({ type: 'paragraph', text: 'Some text.' });
      expect(result).toBe('[PARAGRAPH] Some text.');
    });

    it('formats a bullets block', () => {
      const result = formatBlock({ type: 'bullets', items: ['A', 'B', 'C'] });
      expect(result).toBe('  - A\n  - B\n  - C');
    });

    it('formats a numbered_list block', () => {
      const result = formatBlock({ type: 'numbered_list', items: ['First', 'Second'] });
      expect(result).toBe('  1. First\n  2. Second');
    });

    it('formats a quote block with attribution', () => {
      const result = formatBlock({
        type: 'quote',
        text: 'Hello world',
        attribution: 'Author',
      });
      expect(result).toBe('[QUOTE] Hello world  -- Author');
    });

    it('formats a quote block without attribution', () => {
      const result = formatBlock({ type: 'quote', text: 'Alone' });
      expect(result).toBe('[QUOTE] Alone');
    });

    it('formats an image block', () => {
      const result = formatBlock({ type: 'image', src: 'cat.png', alt: 'A cat' });
      expect(result).toBe('[IMAGE] A cat (cat.png)');
    });

    it('formats a table block', () => {
      const result = formatBlock({
        type: 'table',
        headers: ['Name', 'Age'],
        rows: [['Alice', '30'], ['Bob', '25']],
      });
      expect(result).toBe('[TABLE]\nName | Age\n--- | ---\nAlice | 30\nBob | 25');
    });

    it('formats a chart block', () => {
      const result = formatBlock({
        type: 'chart',
        title: 'Growth',
        labels: ['Q1', 'Q2'],
        datasets: [{ label: 'Sales', values: [100, 200] }],
      });
      expect(result).toBe('[CHART] Growth (2 labels, 1 datasets)');
    });

    it('formats a chart block without title', () => {
      const result = formatBlock({
        type: 'chart',
        labels: ['A'],
        datasets: [{ label: 'S', values: [1] }],
      });
      expect(result).toBe('[CHART] Untitled (1 labels, 1 datasets)');
    });

    it('formats a callout block', () => {
      const result = formatBlock({ type: 'callout', text: 'Important!' });
      expect(result).toBe('[CALLOUT] Important!');
    });

    it('formats a divider block', () => {
      const result = formatBlock({ type: 'divider' });
      expect(result).toBe('[DIVIDER]');
    });
  });

  describe('renderSlide', () => {
    it('renders all blocks in a slide separated by newlines', () => {
      const result = renderSlide({
        blocks: [
          { type: 'heading', text: 'Test' },
          { type: 'paragraph', text: 'Content' },
        ],
      });
      expect(result).toBe('[HEADING] Test\n[PARAGRAPH] Content');
    });
  });

  describe('renderAllSlides', () => {
    it('renders multiple slides with separators', () => {
      const result = renderAllSlides([
        { blocks: [{ type: 'title', text: 'Doc' }] },
        { blocks: [{ type: 'paragraph', text: 'Slide 2' }] },
      ]);
      expect(result).toContain('--- Slide 1 ---');
      expect(result).toContain('--- Slide 2 ---');
      expect(result).toContain('[TITLE] Doc');
      expect(result).toContain('[PARAGRAPH] Slide 2');
    });
  });

  describe('round trip: paginate then render', () => {
    it('renders every block type from a real document', () => {
      const paginated = paginateDocument(mixedContentDocument);
      const output = renderAllSlides(paginated.slides);

      expect(output).toContain('[TITLE]');
      expect(output).toContain('[HEADING]');
      expect(output).toContain('[PARAGRAPH]');
      expect(output).toContain('  - ');
      expect(output).toContain('  1. ');
      expect(output).toContain('[QUOTE]');
      expect(output).toContain('[CALLOUT]');
      expect(output).toContain('[DIVIDER]');
    });
  });
});
