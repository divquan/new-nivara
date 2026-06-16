import type { DocumentIR, DocumentSection, BlockType, Block } from './types';

const VALID_BLOCK_TYPES: BlockType[] = [
  'title',
  'heading',
  'paragraph',
  'bullets',
  'numbered_list',
  'quote',
  'image',
  'table',
  'chart',
  'callout',
  'divider',
];

const DOCUMENT_ALLOWED_KEYS = new Set(['title', 'sections']);
const SECTION_ALLOWED_KEYS = new Set(['heading', 'blocks']);

const DATASET_ALLOWED_KEYS = new Set(['label', 'values']);

const ALLOWED_KEYS: Record<string, readonly string[]> = {
  title: ['type', 'text'],
  heading: ['type', 'text'],
  paragraph: ['type', 'text'],
  bullets: ['type', 'items'],
  numbered_list: ['type', 'items'],
  quote: ['type', 'text', 'attribution'],
  image: ['type', 'src', 'alt'],
  table: ['type', 'headers', 'rows'],
  chart: ['type', 'title', 'labels', 'datasets'],
  callout: ['type', 'text'],
  divider: ['type'],
};

function rejectExtraKeys(
  b: Record<string, unknown>,
  type: string,
  sectionIndex: number,
  blockIndex: number
): void {
  const allowed = new Set(ALLOWED_KEYS[type]);
  const extra = Object.keys(b).filter((k) => !allowed.has(k));
  if (extra.length > 0) {
    throw new ValidationError(
      `sections[${sectionIndex}].blocks[${blockIndex}]: unexpected keys ${extra.map((k) => `"${k}"`).join(', ')} for block type "${type}"`
    );
  }
}

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export function validateDocumentIR(doc: unknown): DocumentIR {
  if (!doc || typeof doc !== 'object') {
    throw new ValidationError('DocumentIR must be a non-null object');
  }

  const d = doc as Record<string, unknown>;

  if (typeof d.title !== 'string' || d.title.trim().length === 0) {
    throw new ValidationError('DocumentIR.title must be a non-empty string');
  }

  if (!Array.isArray(d.sections)) {
    throw new ValidationError('DocumentIR.sections must be an array');
  }

  if (d.sections.length === 0) {
    throw new ValidationError('DocumentIR.sections must contain at least one section');
  }

  const extraDocKeys = Object.keys(d).filter((k) => !DOCUMENT_ALLOWED_KEYS.has(k));
  if (extraDocKeys.length > 0) {
    throw new ValidationError(
      `document: unexpected keys ${extraDocKeys.map((k) => `"${k}"`).join(', ')}`
    );
  }

  const sections: DocumentSection[] = [];
  for (let i = 0; i < d.sections.length; i++) {
    sections.push(validateSection(d.sections[i], i));
  }

  return { title: d.title, sections };
}

function validateSection(raw: unknown, index: number): DocumentSection {
  if (!raw || typeof raw !== 'object') {
    throw new ValidationError(`sections[${index}] must be a non-null object`);
  }

  const s = raw as Record<string, unknown>;

  if (typeof s.heading !== 'string' || s.heading.trim().length === 0) {
    throw new ValidationError(`sections[${index}].heading must be a non-empty string`);
  }

  if (!Array.isArray(s.blocks)) {
    throw new ValidationError(`sections[${index}].blocks must be an array`);
  }

  const extraSectionKeys = Object.keys(s).filter((k) => !SECTION_ALLOWED_KEYS.has(k));
  if (extraSectionKeys.length > 0) {
    throw new ValidationError(
      `sections[${index}]: unexpected keys ${extraSectionKeys.map((k) => `"${k}"`).join(', ')}`
    );
  }

  const blocks = s.blocks.map((block: unknown, bi: number) =>
    validateBlock(block, index, bi)
  );

  return { heading: s.heading, blocks };
}

function validateBlock(raw: unknown, sectionIndex: number, blockIndex: number): Block {
  if (!raw || typeof raw !== 'object') {
    throw new ValidationError(
      `sections[${sectionIndex}].blocks[${blockIndex}] must be a non-null object`
    );
  }

  const b = raw as Record<string, unknown>;

  if (typeof b.type !== 'string') {
    throw new ValidationError(
      `sections[${sectionIndex}].blocks[${blockIndex}].type must be a string`
    );
  }

  if (!VALID_BLOCK_TYPES.includes(b.type as BlockType)) {
    throw new ValidationError(
      `sections[${sectionIndex}].blocks[${blockIndex}]: unknown block type "${b.type}"`
    );
  }

  switch (b.type) {
    case 'title':
    case 'heading':
    case 'paragraph':
      if (typeof b.text !== 'string') {
        throw new ValidationError(
          `sections[${sectionIndex}].blocks[${blockIndex}].${b.type}.text must be a string`
        );
      }
      rejectExtraKeys(b, b.type, sectionIndex, blockIndex);
      break;

    case 'bullets':
    case 'numbered_list':
      if (!Array.isArray(b.items) || !b.items.every((item: unknown) => typeof item === 'string')) {
        throw new ValidationError(
          `sections[${sectionIndex}].blocks[${blockIndex}].${b.type}.items must be an array of strings`
        );
      }
      rejectExtraKeys(b, b.type, sectionIndex, blockIndex);
      break;

    case 'quote':
      if (typeof b.text !== 'string') {
        throw new ValidationError(
          `sections[${sectionIndex}].blocks[${blockIndex}].quote.text must be a string`
        );
      }
      rejectExtraKeys(b, 'quote', sectionIndex, blockIndex);
      break;

    case 'image':
      if (typeof b.src !== 'string') {
        throw new ValidationError(
          `sections[${sectionIndex}].blocks[${blockIndex}].image.src must be a string`
        );
      }
      if (typeof b.alt !== 'string') {
        throw new ValidationError(
          `sections[${sectionIndex}].blocks[${blockIndex}].image.alt must be a string`
        );
      }
      rejectExtraKeys(b, 'image', sectionIndex, blockIndex);
      break;

    case 'table':
      if (!Array.isArray(b.headers) || !b.headers.every((h: unknown) => typeof h === 'string')) {
        throw new ValidationError(
          `sections[${sectionIndex}].blocks[${blockIndex}].table.headers must be an array of strings`
        );
      }
      if (
        !Array.isArray(b.rows) ||
        !b.rows.every(
          (row: unknown) =>
            Array.isArray(row) && row.every((cell: unknown) => typeof cell === 'string')
        )
      ) {
        throw new ValidationError(
          `sections[${sectionIndex}].blocks[${blockIndex}].table.rows must be an array of string arrays`
        );
      }
      rejectExtraKeys(b, 'table', sectionIndex, blockIndex);
      break;

    case 'chart':
      if (!Array.isArray(b.labels) || !b.labels.every((l: unknown) => typeof l === 'string')) {
        throw new ValidationError(
          `sections[${sectionIndex}].blocks[${blockIndex}].chart.labels must be an array of strings`
        );
      }
      if (!Array.isArray(b.datasets)) {
        throw new ValidationError(
          `sections[${sectionIndex}].blocks[${blockIndex}].chart.datasets must be an array`
        );
      }
      for (let di = 0; di < b.datasets.length; di++) {
        const ds = b.datasets[di];
        if (typeof ds !== 'object' || ds === null) {
          throw new ValidationError(
            `sections[${sectionIndex}].blocks[${blockIndex}].chart.datasets[${di}] must be a non-null object`
          );
        }
        const dsObj = ds as Record<string, unknown>;
        if (typeof dsObj.label !== 'string') {
          throw new ValidationError(
            `sections[${sectionIndex}].blocks[${blockIndex}].chart.datasets[${di}].label must be a string`
          );
        }
        if (!Array.isArray(dsObj.values) || !dsObj.values.every((v: unknown) => typeof v === 'number')) {
          throw new ValidationError(
            `sections[${sectionIndex}].blocks[${blockIndex}].chart.datasets[${di}].values must be an array of numbers`
          );
        }
        const extraKeys = Object.keys(dsObj).filter((k) => !DATASET_ALLOWED_KEYS.has(k));
        if (extraKeys.length > 0) {
          throw new ValidationError(
            `sections[${sectionIndex}].blocks[${blockIndex}].chart.datasets[${di}]: unexpected keys ${extraKeys.map((k) => `"${k}"`).join(', ')}`
          );
        }
      }
      rejectExtraKeys(b, 'chart', sectionIndex, blockIndex);
      break;

    case 'callout':
      if (typeof b.text !== 'string') {
        throw new ValidationError(
          `sections[${sectionIndex}].blocks[${blockIndex}].callout.text must be a string`
        );
      }
      rejectExtraKeys(b, 'callout', sectionIndex, blockIndex);
      break;

    case 'divider':
      rejectExtraKeys(b, 'divider', sectionIndex, blockIndex);
      break;

    default:
      throw new ValidationError(
        `sections[${sectionIndex}].blocks[${blockIndex}]: unknown block type`
      );
  }

  return b as unknown as Block;
}
