import { describe, it, expect } from 'vitest';
import { paginateDocument } from '@nivara/contracts';
import {
  goldenSchoolTopic,
  goldenBusinessReport,
  goldenPitchContent,
  goldenResearchSummary,
  goldenMixedMedia,
} from '@nivara/contracts';
import { JsonExporter, HtmlExporter, PrintHtmlExporter } from '../src';
import type { ExportInput } from '../src/types';

const FIXTURES = [
  goldenSchoolTopic,
  goldenBusinessReport,
  goldenPitchContent,
  goldenResearchSummary,
  goldenMixedMedia,
];

function paginateAll(): ExportInput[] {
  return FIXTURES.map((doc) => {
    const result = paginateDocument(doc);
    return {
      slides: result.slides,
      metadata: { title: doc.title, generator: 'Nivara Test' },
    };
  });
}

describe('JsonExporter', () => {
  it('produces valid JSON with expected envelope', () => {
    const exporter = new JsonExporter();
    const input = paginateAll()[0];
    const result = exporter.export(input);
    const data = result.data as string;

    expect(result.format).toBe('json');
    expect(result.mimeType).toBe('application/json');

    const parsed = JSON.parse(data);
    expect(parsed.format).toBe('nivara-presentation');
    expect(parsed.version).toBe(1);
    expect(parsed.metadata.title).toBe(input.metadata!.title);
    expect(parsed.metadata.slideCount).toBe(input.slides.length);
    expect(Array.isArray(parsed.slides)).toBe(true);
  });

  it('preserves slide count through the pipeline', () => {
    const exporter = new JsonExporter();
    for (const input of paginateAll()) {
      const result = exporter.export(input);
      const data = result.data as string;
      const parsed = JSON.parse(data);
      expect(parsed.metadata.slideCount).toBe(input.slides.length);
      expect(parsed.slides.length).toBe(input.slides.length);
    }
  });

  it('preserves block order within each slide', () => {
    const exporter = new JsonExporter();
    const input = paginateAll()[0];
    const result = exporter.export(input);
    const data = result.data as string;
    const parsed = JSON.parse(data);

    for (let i = 0; i < parsed.slides.length; i++) {
      expect(parsed.slides[i].blocks.length).toBe(input.slides[i].blocks.length);
      for (let j = 0; j < parsed.slides[i].blocks.length; j++) {
        expect(parsed.slides[i].blocks[j].type).toBe(input.slides[i].blocks[j].type);
      }
    }
  });

  it('generates timestamp when none provided', () => {
    const exporter = new JsonExporter();
    const result = exporter.export({ slides: [] });
    const data = result.data as string;
    const parsed = JSON.parse(data);
    expect(typeof parsed.metadata.generatedAt).toBe('string');
    expect(parsed.metadata.generatedAt.length).toBeGreaterThan(0);
  });

  it('handles empty slides array', () => {
    const exporter = new JsonExporter();
    const result = exporter.export({ slides: [] });
    const data = result.data as string;
    const parsed = JSON.parse(data);
    expect(parsed.metadata.slideCount).toBe(0);
    expect(parsed.slides).toEqual([]);
  });
});

describe('HtmlExporter', () => {
  it('produces valid HTML document', () => {
    const exporter = new HtmlExporter();
    const input = paginateAll()[0];
    const result = exporter.export(input);
    const data = result.data as string;

    expect(result.format).toBe('html');
    expect(result.mimeType).toBe('text/html');
    expect(data).toContain('<!DOCTYPE html>');
    expect(data).toContain('</html>');
  });

  it('includes slide content for every fixture', () => {
    const exporter = new HtmlExporter();
    for (const input of paginateAll()) {
      const result = exporter.export(input);
      const data = result.data as string;
      expect(data).toContain('Slide 1');
      expect(data).toContain(`slide${input.slides.length !== 1 ? 's' : ''}`);
    }
  });

  it('renders all 11 block types in mixed-media fixture', () => {
    const doc = goldenMixedMedia;
    const result = paginateDocument(doc);
    const input: ExportInput = { slides: result.slides };
    const exporter = new HtmlExporter();
    const html = exporter.export(input).data as string;

    expect(html).toContain('class="block-title"');
    expect(html).toContain('class="block-heading"');
    expect(html).toContain('class="block-paragraph"');
    expect(html).toContain('class="block-bullets"');
    expect(html).toContain('class="block-numbered"');
    expect(html).toContain('class="block-quote"');
    expect(html).toContain('class="block-image"');
    expect(html).toContain('class="block-table"');
    expect(html).toContain('class="block-chart"');
    expect(html).toContain('class="block-callout"');
    expect(html).toContain('class="block-divider"');
  });

  it('escapes HTML in block text', () => {
    const exporter = new HtmlExporter();
    const input: ExportInput = {
      slides: [
        {
          blocks: [
            { type: 'title', text: 'Foo <script>alert("xss")</script>' },
            { type: 'paragraph', text: 'Bar & Baz' },
          ],
        },
      ],
    };
    const html = exporter.export(input).data as string;
    expect(html).toContain('&lt;script&gt;');
    expect(html).not.toContain('<script>');
    expect(html).toContain('&amp;');
  });

  it('handles empty slides array', () => {
    const exporter = new HtmlExporter();
    const result = exporter.export({ slides: [] });
    expect(result.data as string).toContain('0 slides');
  });

  it('includes CSS styles in a style tag', () => {
    const exporter = new HtmlExporter();
    const result = exporter.export(paginateAll()[0]);
    const data = result.data as string;
    expect(data).toContain('<style>');
    expect(data).toContain('.block-title');
  });
});

describe('PrintHtmlExporter', () => {
  it('produces print-ready HTML document', () => {
    const exporter = new PrintHtmlExporter();
    const input = paginateAll()[0];
    const result = exporter.export(input);
    const data = result.data as string;

    expect(result.format).toBe('print-html');
    expect(result.mimeType).toBe('text/html');
    expect(data).toContain('<!DOCTYPE html>');
    expect(data).toContain('</html>');
  });

  it('includes @page CSS rules for A4', () => {
    const exporter = new PrintHtmlExporter();
    const result = exporter.export(paginateAll()[0]);
    const data = result.data as string;
    expect(data).toContain('@page');
    expect(data).toContain('A4');
  });

  it('includes page-break-after on each slide', () => {
    const exporter = new PrintHtmlExporter();
    const result = exporter.export(paginateAll()[0]);
    const data = result.data as string;
    expect(data).toContain('page-break-after');
    expect(data).toContain('<article');
  });

  it('renders all 11 block types', () => {
    const doc = goldenMixedMedia;
    const result = paginateDocument(doc);
    const input: ExportInput = { slides: result.slides };
    const exporter = new PrintHtmlExporter();
    const html = exporter.export(input).data as string;

    expect(html).toContain('class="block-title"');
    expect(html).toContain('class="block-heading"');
    expect(html).toContain('class="block-paragraph"');
    expect(html).toContain('class="block-bullets"');
    expect(html).toContain('class="block-numbered"');
    expect(html).toContain('class="block-quote"');
    expect(html).toContain('class="block-image"');
    expect(html).toContain('class="block-table"');
    expect(html).toContain('class="block-chart"');
    expect(html).toContain('class="block-callout"');
    expect(html).toContain('class="block-divider"');
  });

  it('preserves slide order', () => {
    const exporter = new PrintHtmlExporter();
    const result = paginateDocument(goldenSchoolTopic);
    const input: ExportInput = { slides: result.slides };
    const html = exporter.export(input).data as string;

    const slideMatches = html.match(/<article class="slide">/g);
    expect(slideMatches).not.toBeNull();
    expect(slideMatches!.length).toBe(result.slides.length);
  });

  it('consumes SlideUnit[] after pagination, not raw DocumentIR', () => {
    const exporter = new PrintHtmlExporter();
    const result = paginateDocument(goldenSchoolTopic);
    const input: ExportInput = { slides: result.slides };
    const exported = exporter.export(input);
    expect(exported.data as string).toContain('class="slide"');
  });

  it('handles empty slides array', () => {
    const exporter = new PrintHtmlExporter();
    const result = exporter.export({ slides: [] });
    expect(result.data as string).not.toContain('<article');
  });

  it('uses <article> not <div> for slides (print semantics)', () => {
    const exporter = new PrintHtmlExporter();
    const result = exporter.export(paginateAll()[0]);
    const data = result.data as string;
    expect(data).toContain('<article');
    expect(data).not.toContain('<div class="slide"');
  });
});

describe('Export Pipeline Integrity', () => {
  it('consumes SlideUnit[] shape after pagination, not raw DocumentIR', () => {
    const exporter = new JsonExporter();
    const result = paginateDocument(goldenSchoolTopic);
    const input: ExportInput = { slides: result.slides };
    const exported = exporter.export(input);
    const data = exported.data as string;
    const parsed = JSON.parse(data);
    for (const slide of parsed.slides) {
      expect(slide).toHaveProperty('blocks');
      expect(slide).not.toHaveProperty('title');
      expect(slide).not.toHaveProperty('sections');
    }
  });

  it('preserves exact block counts through JSON round-trip', () => {
    const exporter = new JsonExporter();
    for (const input of paginateAll()) {
      const result = exporter.export(input);
      const data = result.data as string;
      const parsed = JSON.parse(data);
      let originalCount = 0;
      let roundtripCount = 0;
      for (const slide of input.slides) {
        originalCount += slide.blocks.length;
      }
      for (const slide of parsed.slides) {
        roundtripCount += slide.blocks.length;
      }
      expect(roundtripCount).toBe(originalCount);
    }
  });

  it('HTML output preserves slide order', () => {
    const exporter = new HtmlExporter();
    const result = paginateDocument(goldenSchoolTopic);
    const input: ExportInput = { slides: result.slides };
    const html = exporter.export(input).data as string;

    const slideMatches = html.match(/Slide \d+/g);
    expect(slideMatches).not.toBeNull();
    for (let i = 0; i < (slideMatches?.length ?? 0); i++) {
      expect(slideMatches![i]).toBe(`Slide ${i + 1}`);
    }
  });
});
