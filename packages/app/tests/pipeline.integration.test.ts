import { describe, it, expect } from 'vitest';
import { goldenBusinessReport } from '@nivara/contracts';
import { runPipelineAsync } from '../src/pipeline';

describe('runPipelineAsync integration', () => {
  it('exports with PDF format async', async () => {
    const result = await runPipelineAsync({
      document: goldenBusinessReport,
      templateId: 'reference',
      exportFormat: 'pdf',
    });
    expect(result.export).toBeDefined();
    expect(result.export!.format).toBe('pdf');
    expect(result.export!.data).toBeInstanceOf(Uint8Array);
  });
});
