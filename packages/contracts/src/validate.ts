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
      break;

    case 'bullets':
    case 'numbered_list':
      if (!Array.isArray(b.items) || !b.items.every((item: unknown) => typeof item === 'string')) {
        throw new ValidationError(
          `sections[${sectionIndex}].blocks[${blockIndex}].${b.type}.items must be an array of strings`
        );
      }
      break;

    case 'quote':
      if (typeof b.text !== 'string') {
        throw new ValidationError(
          `sections[${sectionIndex}].blocks[${blockIndex}].quote.text must be a string`
        );
      }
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
      break;

    case 'chart':
      if (!Array.isArray(b.labels) || !b.labels.every((l: unknown) => typeof l === 'string')) {
        throw new ValidationError(
          `sections[${sectionIndex}].blocks[${blockIndex}].chart.labels must be an array of strings`
        );
      }
      if (
        !Array.isArray(b.datasets) ||
        !b.datasets.every(
          (ds: unknown) =>
            typeof ds === 'object' &&
            ds !== null &&
            typeof (ds as Record<string, unknown>).label === 'string' &&
            Array.isArray((ds as Record<string, unknown>).values) &&
            ((ds as Record<string, unknown>).values as unknown[]).every((v: unknown) => typeof v === 'number')
        )
      ) {
        throw new ValidationError(
          `sections[${sectionIndex}].blocks[${blockIndex}].chart.datasets must be an array of { label: string, values: number[] }`
        );
      }
      break;

    case 'callout':
      if (typeof b.text !== 'string') {
        throw new ValidationError(
          `sections[${sectionIndex}].blocks[${blockIndex}].callout.text must be a string`
        );
      }
      break;

    case 'divider':
      break;

    default:
      throw new ValidationError(
        `sections[${sectionIndex}].blocks[${blockIndex}]: unknown block type`
      );
  }

  return b as unknown as Block;
}
