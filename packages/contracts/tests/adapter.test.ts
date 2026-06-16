import { describe, it, expect } from 'vitest';
import { parseAIDocumentIR } from '../src/adapter';
import {
  directValidResponse,
  envelopeValidResponse,
  jsonStringValidResponse,
  nullResponse,
  undefinedResponse,
  nonObjectResponse,
  invalidJsonStringResponse,
  emptyJsonStringResponse,
  missingTitleResponse,
  layoutPollutionResponse,
  templatePollutionResponse,
  positionPollutionResponse,
  unknownBlockTypeResponse,
  slideTypePollutionResponse,
  envelopeWithExtraKeysResponse,
} from '../src/fixtures/ai-responses';

describe('parseAIDocumentIR', () => {
  describe('valid inputs', () => {
    it('accepts a direct valid DocumentIR', () => {
      const result = parseAIDocumentIR(directValidResponse);
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.document.title).toBe('Renewable Energy Trends');
        expect(result.document.sections).toHaveLength(2);
      }
    });

    it('accepts a document wrapped in { document: ... } envelope', () => {
      const result = parseAIDocumentIR(envelopeValidResponse);
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.document.title).toBe('AI Safety Research Priorities');
        expect(result.document.sections).toHaveLength(1);
      }
    });

    it('accepts a valid JSON string', () => {
      const result = parseAIDocumentIR(jsonStringValidResponse);
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.document.title).toBe('Quantum Computing Overview');
      }
    });
  });

  describe('invalid inputs', () => {
    it('rejects null', () => {
      const result = parseAIDocumentIR(nullResponse);
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error.message).toContain('must be a valid JSON object');
      }
    });

    it('rejects undefined', () => {
      const result = parseAIDocumentIR(undefinedResponse);
      expect(result.ok).toBe(false);
    });

    it('rejects non-object values', () => {
      const result = parseAIDocumentIR(nonObjectResponse);
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error.message).toContain('must be a valid JSON object');
      }
    });

    it('rejects invalid JSON string', () => {
      const result = parseAIDocumentIR(invalidJsonStringResponse);
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error.message).toContain('must be a valid JSON object');
      }
    });

    it('rejects empty JSON string', () => {
      const result = parseAIDocumentIR(emptyJsonStringResponse);
      expect(result.ok).toBe(false);
    });

    it('rejects empty title', () => {
      const result = parseAIDocumentIR(missingTitleResponse);
      expect(result.ok).toBe(false);
    });

    it('rejects layout pollution at block level', () => {
      const result = parseAIDocumentIR(layoutPollutionResponse);
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error.message).toContain('layout');
      }
    });

    it('rejects template key at document root', () => {
      const result = parseAIDocumentIR(templatePollutionResponse);
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error.message).toContain('template');
      }
    });

    it('rejects position coordinates at block level', () => {
      const result = parseAIDocumentIR(positionPollutionResponse);
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error.message).toContain('x');
        expect(result.error.message).toContain('y');
      }
    });

    it('rejects unknown block types', () => {
      const result = parseAIDocumentIR(unknownBlockTypeResponse);
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error.message).toContain('unknown block type');
      }
    });

    it('rejects slideType pollution at block level', () => {
      const result = parseAIDocumentIR(slideTypePollutionResponse);
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error.message).toContain('slideType');
      }
    });

    it('rejects envelope with extra keys at the AI boundary', () => {
      const result = parseAIDocumentIR(envelopeWithExtraKeysResponse);
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error.message).toContain('unexpected keys');
        expect(result.error.message).toContain('template');
        expect(result.error.message).toContain('slideType');
      }
    });
  });
});
