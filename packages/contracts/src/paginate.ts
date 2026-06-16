import type {
  DocumentIR,
  DocumentSection,
  Block,
  SlideUnit,
  PaginationOptions,
  PaginationResult,
} from './types';

const DEFAULT_SLIDE_CAPACITY = 5;

export function estimateWeight(block: Block): number {
  switch (block.type) {
    case 'title':
      return 1;
    case 'heading':
      return 1;
    case 'paragraph':
      return Math.max(1, Math.ceil(block.text.length / 200));
    case 'bullets':
      return Math.max(1, Math.ceil(block.items.length / 3));
    case 'numbered_list':
      return Math.max(1, Math.ceil(block.items.length / 3));
    case 'quote':
      return Math.max(1, Math.ceil(block.text.length / 200));
    case 'image':
      return 2;
    case 'table':
      return Math.max(1, Math.ceil(block.rows.length / 3));
    case 'chart':
      return 2;
    case 'callout':
      return Math.max(1, Math.ceil(block.text.length / 200));
    case 'divider':
      return 0.5;
  }
}

function paginateSection(section: DocumentSection, capacity: number): SlideUnit[] {
  const slides: SlideUnit[] = [];

  const headingBlock: Block = { type: 'heading', text: section.heading };
  let currentBlocks: Block[] = [headingBlock];
  let currentWeight = estimateWeight(headingBlock);

  for (const block of section.blocks) {
    const bw = estimateWeight(block);
    const isOnlyHeading =
      currentBlocks.length === 1 && currentBlocks[0].type === 'heading';

    // Always add to an orphaned heading to avoid orphan
    if (!isOnlyHeading && currentWeight + bw > capacity) {
      slides.push({ blocks: currentBlocks });
      currentBlocks = [block];
      currentWeight = bw;
    } else {
      currentBlocks.push(block);
      currentWeight += bw;
    }
  }

  if (currentBlocks.length > 0) {
    slides.push({ blocks: currentBlocks });
  }

  return slides;
}

export function paginateDocument(
  document: DocumentIR,
  options?: PaginationOptions
): PaginationResult {
  const capacity = options?.slideCapacity ?? DEFAULT_SLIDE_CAPACITY;
  const slides: SlideUnit[] = [];

  // Title becomes a title slide
  slides.push({ blocks: [{ type: 'title', text: document.title }] });

  // Each section becomes one or more content slides
  for (const section of document.sections) {
    slides.push(...paginateSection(section, capacity));
  }

  return { slides, totalSlides: slides.length };
}
