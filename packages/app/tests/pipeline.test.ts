import { describe, it, expect } from 'vitest';
import { goldenBusinessReport } from '@nivara/contracts';
import { runPipeline, runPipelineAsync } from '../src/pipeline';
import type { PipelineError } from '../src/pipeline';

// The native templates 'reference' and 'compact' are registered at module import
// time by packages/preview/src/templates/index.ts, which is imported as a
// transitive dependency. Tests verify they are available.

describe('runPipeline', () => {
  it('paginates document into SlideUnit[]', () => {
    const result = runPipeline({ document: goldenBusinessReport, templateId: 'reference' });
    expect(result.slides.length).toBeGreaterThan(0);
    expect(result.slides[0].blocks).toBeDefined();
    // First slide is the title slide
    expect(result.slides[0].blocks[0].type).toBe('title');
  });

  it('resolves template by templateId', () => {
    const result = runPipeline({ document: goldenBusinessReport, templateId: 'reference' });
    expect(result.template).toBeDefined();
    expect(result.template.id).toBe('reference');
    expect(result.template.name).toBe('Reference');
  });

  it('throws PipelineError for missing template', () => {
    try {
      runPipeline({ document: goldenBusinessReport, templateId: 'nonexistent' });
      expect.unreachable('should have thrown');
    } catch (e) {
      const err = e as PipelineError;
      expect(err.code).toBe('MISSING_TEMPLATE');
      expect(err.message).toContain('nonexistent');
    }
  });

  it('produces JSON export when exportFormat is json', () => {
    const result = runPipeline({
      document: goldenBusinessReport,
      templateId: 'reference',
      exportFormat: 'json',
    });
    expect(result.export).toBeDefined();
    expect(result.export!.format).toBe('json');
    expect(typeof result.export!.data).toBe('string');
    const parsed = JSON.parse(result.export!.data as string);
    expect(parsed.format).toBe('nivara-presentation');
    expect(parsed.slides.length).toBeGreaterThan(0);
  });

  it('produces HTML export when exportFormat is html', () => {
    const result = runPipeline({
      document: goldenBusinessReport,
      templateId: 'reference',
      exportFormat: 'html',
    });
    expect(result.export).toBeDefined();
    expect(result.export!.format).toBe('html');
    expect(typeof result.export!.data).toBe('string');
    expect(result.export!.data).toContain('<!DOCTYPE html>');
  });

  it('produces print-html export when exportFormat is print-html', () => {
    const result = runPipeline({
      document: goldenBusinessReport,
      templateId: 'reference',
      exportFormat: 'print-html',
    });
    expect(result.export).toBeDefined();
    expect(result.export!.format).toBe('print-html');
    expect(result.export!.data).toContain('@page');
  });

  it('throws on PDF export in sync pipeline', () => {
    expect(() =>
      runPipeline({
        document: goldenBusinessReport,
        templateId: 'reference',
        exportFormat: 'pdf',
      }),
    ).toThrow('requires async');
  });
});

describe('runPipelineAsync', () => {
  it('paginates and exports with JSON format', async () => {
    const result = await runPipelineAsync({
      document: goldenBusinessReport,
      templateId: 'compact',
      exportFormat: 'json',
    });
    expect(result.slides.length).toBeGreaterThan(0);
    expect(result.template.id).toBe('compact');
    expect(result.export).toBeDefined();
    expect(result.export!.format).toBe('json');
  });

  it('throws PipelineError for missing template', async () => {
    try {
      await runPipelineAsync({
        document: goldenBusinessReport,
        templateId: 'doesnotexist',
      });
      expect.unreachable('should have thrown');
    } catch (e) {
      const err = e as PipelineError;
      expect(err.code).toBe('MISSING_TEMPLATE');
    }
  });

  it('produces HTML export via async pipeline', async () => {
    const result = await runPipelineAsync({
      document: goldenBusinessReport,
      templateId: 'compact',
      exportFormat: 'html',
    });
    expect(result.export!.format).toBe('html');
    expect(result.export!.data).toContain('<!DOCTYPE html>');
  });
});
