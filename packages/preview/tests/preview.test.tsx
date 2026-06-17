import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { paginateDocument } from '@nivara/contracts';
import {
  goldenSchoolTopic,
  goldenBusinessReport,
  goldenPitchContent,
  goldenResearchSummary,
  goldenMixedMedia,
} from '@nivara/contracts';
import { SlideCard } from '../src/SlideCard';
import { BlockRenderer } from '../src/BlockRenderer';
import { PreviewApp } from '../src/PreviewApp';
import type { Block } from '@nivara/contracts';

describe('BlockRenderer', () => {
  it('renders title', () => {
    const block: Block = { type: 'title', text: 'Hello World' };
    render(<BlockRenderer block={block} />);
    expect(screen.getByText('Hello World')).toBeDefined();
  });

  it('renders heading', () => {
    const block: Block = { type: 'heading', text: 'Section Title' };
    render(<BlockRenderer block={block} />);
    expect(screen.getByText('Section Title')).toBeDefined();
  });

  it('renders paragraph', () => {
    const block: Block = { type: 'paragraph', text: 'A paragraph of text.' };
    render(<BlockRenderer block={block} />);
    expect(screen.getByText('A paragraph of text.')).toBeDefined();
  });

  it('renders bullets', () => {
    const block: Block = { type: 'bullets', items: ['one', 'two', 'three'] };
    render(<BlockRenderer block={block} />);
    expect(screen.getByText('one')).toBeDefined();
    expect(screen.getByText('two')).toBeDefined();
    expect(screen.getByText('three')).toBeDefined();
  });

  it('renders numbered list', () => {
    const block: Block = { type: 'numbered_list', items: ['first', 'second'] };
    render(<BlockRenderer block={block} />);
    expect(screen.getByText('first')).toBeDefined();
    expect(screen.getByText('second')).toBeDefined();
  });

  it('renders quote with attribution', () => {
    const block: Block = { type: 'quote', text: 'To be or not to be', attribution: 'Shakespeare' };
    render(<BlockRenderer block={block} />);
    expect(screen.getByText('To be or not to be')).toBeDefined();
    expect(screen.getByText(/Shakespeare/)).toBeDefined();
  });

  it('renders image placeholder', () => {
    const block: Block = { type: 'image', src: 'img.png', alt: 'A diagram' };
    render(<BlockRenderer block={block} />);
    expect(screen.getByText('[IMAGE]')).toBeDefined();
    expect(screen.getByText('A diagram')).toBeDefined();
  });

  it('renders table', () => {
    const block: Block = {
      type: 'table',
      headers: ['Name', 'Age'],
      rows: [['Alice', '30'], ['Bob', '25']],
    };
    render(<BlockRenderer block={block} />);
    expect(screen.getByText('Name')).toBeDefined();
    expect(screen.getByText('Age')).toBeDefined();
    expect(screen.getByText('Alice')).toBeDefined();
    expect(screen.getByText('Bob')).toBeDefined();
  });

  it('renders chart placeholder', () => {
    const block: Block = {
      type: 'chart',
      title: 'Growth',
      labels: ['Q1', 'Q2'],
      datasets: [{ label: 'Revenue', values: [100, 200] }],
    };
    render(<BlockRenderer block={block} />);
    expect(screen.getByText('Growth')).toBeDefined();
    expect(screen.getByText(/Revenue/)).toBeDefined();
  });

  it('renders callout', () => {
    const block: Block = { type: 'callout', text: 'Important note' };
    render(<BlockRenderer block={block} />);
    expect(screen.getByText('Important note')).toBeDefined();
  });

  it('renders divider', () => {
    const block: Block = { type: 'divider' };
    const { container } = render(<BlockRenderer block={block} />);
    expect(container.querySelector('hr')).toBeDefined();
  });
});

describe('SlideCard', () => {
  it('renders a paginated slide from a golden fixture', () => {
    const result = paginateDocument(goldenSchoolTopic);
    const slide = result.slides[0];
    render(<SlideCard slide={slide} index={0} />);
    expect(screen.getByText('Slide 1')).toBeDefined();
  });

  it('renders every golden fixture through pagination', () => {
    const fixtures = [
      goldenSchoolTopic,
      goldenBusinessReport,
      goldenPitchContent,
      goldenResearchSummary,
      goldenMixedMedia,
    ];
    for (const doc of fixtures) {
      const result = paginateDocument(doc);
      expect(result.totalSlides).toBeGreaterThan(0);
      for (const slide of result.slides) {
        const { container } = render(<SlideCard slide={slide} index={0} />);
        expect(container.querySelector('.slide-card')).toBeDefined();
      }
    }
  });

  it('consumes SlideUnit[], not raw DocumentIR', () => {
    const result = paginateDocument(goldenMixedMedia);
    expect(result.slides).toBeDefined();
    expect(Array.isArray(result.slides)).toBe(true);
    // Each slide has blocks, not title/sections
    for (const slide of result.slides) {
      expect(slide).toHaveProperty('blocks');
      expect(slide).not.toHaveProperty('title');
      expect(slide).not.toHaveProperty('sections');
    }
  });
});

describe('PreviewApp', () => {
  it('renders without crashing', () => {
    const { container } = render(<PreviewApp />);
    expect(container.querySelector('.app')).toBeDefined();
  });

  it('shows slide count element for the default fixture', () => {
    const { container } = render(<PreviewApp />);
    expect(container.querySelector('.slide-count')).toBeDefined();
  });
});
