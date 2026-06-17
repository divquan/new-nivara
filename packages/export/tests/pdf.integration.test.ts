import { describe, it, expect, afterAll } from 'vitest';
import { paginateDocument } from '@nivara/contracts';
import {
  goldenSchoolTopic,
  goldenMixedMedia,
} from '@nivara/contracts';
import { PdfExporter, closeBrowser } from '../src';
import type { ExportInput } from '../src/types';

describe('PdfExporter (integration)', () => {
  const exporter = new PdfExporter();

  afterAll(async () => {
    await closeBrowser();
  });

  const LONG_TIMEOUT = 30000;

  it('produces PDF bytes from SlideUnit[]', async () => {
    const result = paginateDocument(goldenSchoolTopic);
    const input: ExportInput = { slides: result.slides };
    const pdf = await exporter.export(input);

    expect(pdf.format).toBe('pdf');
    expect(pdf.mimeType).toBe('application/pdf');
    expect(pdf.data).toBeInstanceOf(Uint8Array);
    expect((pdf.data as Uint8Array).length).toBeGreaterThan(100);
  }, LONG_TIMEOUT);

  it('output starts with %PDF magic bytes', async () => {
    const result = paginateDocument(goldenSchoolTopic);
    const input: ExportInput = { slides: result.slides };
    const pdf = await exporter.export(input);
    const bytes = pdf.data as Uint8Array;
    const header = new TextDecoder().decode(bytes.slice(0, 5));
    expect(header).toBe('%PDF-');
  }, LONG_TIMEOUT);

  it('includes /Pages entry with correct count', async () => {
    const result = paginateDocument(goldenSchoolTopic);
    const input: ExportInput = { slides: result.slides };
    const pdf = await exporter.export(input);
    const bytes = pdf.data as Uint8Array;
    const content = new TextDecoder().decode(bytes);
    const pageCountMatch = content.match(/\/Type\s*\/Pages[^]*?\/Count\s+(\d+)/);
    expect(pageCountMatch).not.toBeNull();
    expect(Number(pageCountMatch![1])).toBe(result.slides.length);
  }, LONG_TIMEOUT);

  it('consumes SlideUnit[] after pagination, not raw DocumentIR', async () => {
    const result = paginateDocument(goldenMixedMedia);
    const input: ExportInput = { slides: result.slides };
    const pdf = await exporter.export(input);
    const bytes = pdf.data as Uint8Array;
    expect(bytes.length).toBeGreaterThan(500);
    expect(bytes[0]).toBe(0x25);
    expect(bytes[1]).toBe(0x50);
    expect(bytes[2]).toBe(0x44);
    expect(bytes[3]).toBe(0x46);
  }, LONG_TIMEOUT);

  it('handles single slide', async () => {
    const result = paginateDocument(goldenSchoolTopic);
    const input: ExportInput = { slides: [result.slides[0]] };
    const pdf = await exporter.export(input);
    const bytes = pdf.data as Uint8Array;
    expect(bytes.length).toBeGreaterThan(50);
  }, LONG_TIMEOUT);
});
