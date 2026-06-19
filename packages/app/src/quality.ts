import type { DocumentIR, SlideUnit } from '@nivara/contracts';

export interface QualityIssue {
  severity: 'error' | 'warn';
  message: string;
  location?: string;
}

export interface QualityResult {
  ok: boolean;
  issues: QualityIssue[];
}

const MAX_TEXT_LENGTH = 600;
const MAX_BULLET_ITEMS = 15;
const MAX_SECTIONS = 20;
const MAX_BLOCKS_PER_SECTION = 15;
const MAX_TABLE_ROWS = 20;
const MIN_TITLE_LENGTH = 2;

export function checkPresentationQuality(doc: DocumentIR): QualityResult {
  const issues: QualityIssue[] = [];

  if (!doc.title || doc.title.trim().length === 0) {
    issues.push({ severity: 'error', message: 'Title is empty', location: 'title' });
  } else if (doc.title.trim().length < MIN_TITLE_LENGTH) {
    issues.push({ severity: 'warn', message: `Title is too short (${doc.title.length} char(s))`, location: 'title' });
  }

  if (!doc.sections || doc.sections.length === 0) {
    issues.push({ severity: 'error', message: 'Document has no sections', location: 'sections' });
    return { ok: false, issues };
  }

  if (doc.sections.length > MAX_SECTIONS) {
    issues.push({
      severity: 'warn',
      message: `Document has ${doc.sections.length} sections (max recommended: ${MAX_SECTIONS})`,
      location: 'sections',
    });
  }

  for (let i = 0; i < doc.sections.length; i++) {
    const section = doc.sections[i];

    if (!section.heading || section.heading.trim().length === 0) {
      issues.push({ severity: 'error', message: `Section ${i} has empty heading`, location: `sections[${i}]` });
    }

    if (!section.blocks || section.blocks.length === 0) {
      issues.push({ severity: 'error', message: `Section ${i} has no blocks`, location: `sections[${i}]` });
      continue;
    }

    if (section.blocks.length > MAX_BLOCKS_PER_SECTION) {
      issues.push({
        severity: 'warn',
        message: `Section ${i} has ${section.blocks.length} blocks (max recommended: ${MAX_BLOCKS_PER_SECTION})`,
        location: `sections[${i}]`,
      });
    }

    for (let j = 0; j < section.blocks.length; j++) {
      checkBlockQuality(section.blocks[j], i, j, issues);
    }
  }

  return {
    ok: !issues.some((issue) => issue.severity === 'error'),
    issues,
  };
}

function checkBlockQuality(block: Record<string, unknown>, sectionIdx: number, blockIdx: number, issues: QualityIssue[]): void {
  const loc = `sections[${sectionIdx}].blocks[${blockIdx}]`;

  if ('text' in block && typeof block.text === 'string') {
    if (block.text.trim().length === 0) {
      issues.push({ severity: 'error', message: 'Block text is empty', location: loc });
    } else if (block.text.length > MAX_TEXT_LENGTH) {
      issues.push({
        severity: 'warn',
        message: `Block text too long (${block.text.length} chars, max ${MAX_TEXT_LENGTH})`,
        location: loc,
      });
    }
  }

  if ('items' in block && Array.isArray(block.items)) {
    if (block.items.length > MAX_BULLET_ITEMS) {
      issues.push({
        severity: 'warn',
        message: `List has ${block.items.length} items (max recommended: ${MAX_BULLET_ITEMS})`,
        location: loc,
      });
    }
    for (const item of block.items) {
      if (typeof item === 'string' && item.length > MAX_TEXT_LENGTH) {
        issues.push({
          severity: 'warn',
          message: `List item too long (${item.length} chars, max ${MAX_TEXT_LENGTH})`,
          location: loc,
        });
      }
    }
  }

  if ('rows' in block && Array.isArray(block.rows)) {
    if (block.rows.length > MAX_TABLE_ROWS) {
      issues.push({
        severity: 'warn',
        message: `Table has ${block.rows.length} rows (max recommended: ${MAX_TABLE_ROWS})`,
        location: loc,
      });
    }
  }
}

export function checkRepeatedSlides(slides: SlideUnit[]): QualityIssue[] {
  const issues: QualityIssue[] = [];

  for (let i = 0; i < slides.length; i++) {
    for (let j = i + 1; j < slides.length; j++) {
      if (slidesEqual(slides[i], slides[j])) {
        issues.push({
          severity: 'warn',
          message: `Slide ${i} and slide ${j} are identical`,
          location: `slides[${i}], slides[${j}]`,
        });
      }
    }
  }

  return issues;
}

function slidesEqual(a: SlideUnit, b: SlideUnit): boolean {
  if (a.blocks.length !== b.blocks.length) return false;
  return a.blocks.every((block, i) => JSON.stringify(block) === JSON.stringify(b.blocks[i]));
}
