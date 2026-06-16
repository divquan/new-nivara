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

function splitBlock(block: Block, capacity: number): Block[] {
  const weight = estimateWeight(block);
  if (weight <= capacity) return [block];

  const parts = Math.ceil(weight / capacity);

  switch (block.type) {
    case 'paragraph':
    case 'callout': {
      const chunkLen = Math.ceil(block.text.length / parts);
      const chunks: string[] = [];
      for (let i = 0; i < parts; i++) {
        const start = i * chunkLen;
        chunks.push(block.text.slice(start, start + chunkLen));
      }
      return chunks.map((text) => ({
        type: block.type as 'paragraph' | 'callout',
        text,
      }));
    }

    case 'quote': {
      const chunkLen = Math.ceil(block.text.length / parts);
      const chunks: string[] = [];
      for (let i = 0; i < parts; i++) {
        const start = i * chunkLen;
        chunks.push(block.text.slice(start, start + chunkLen));
      }
      return chunks.map((text, i) => ({
        type: 'quote' as const,
        text,
        ...(i === 0 && block.attribution ? { attribution: block.attribution } : {}),
      }));
    }

    case 'bullets': {
      const chunkSize = Math.ceil(block.items.length / parts);
      const chunks: string[][] = [];
      for (let i = 0; i < parts; i++) {
        chunks.push(block.items.slice(i * chunkSize, (i + 1) * chunkSize));
      }
      return chunks.map((items) => ({ type: 'bullets', items }));
    }

    case 'numbered_list': {
      const chunkSize = Math.ceil(block.items.length / parts);
      const chunks: string[][] = [];
      for (let i = 0; i < parts; i++) {
        chunks.push(block.items.slice(i * chunkSize, (i + 1) * chunkSize));
      }
      return chunks.map((items) => ({ type: 'numbered_list', items }));
    }

    case 'table': {
      const chunkSize = Math.ceil(block.rows.length / parts);
      const chunks: string[][][] = [];
      for (let i = 0; i < parts; i++) {
        chunks.push(block.rows.slice(i * chunkSize, (i + 1) * chunkSize));
      }
      return chunks.map((rows) => ({ type: 'table', headers: block.headers, rows }));
    }

    default:
      return [block];
  }
}

function paginateSection(section: DocumentSection, capacity: number): SlideUnit[] {
  const slides: SlideUnit[] = [];

  // Split any oversized blocks before packing into slides
  const blocks = section.blocks.flatMap((b) => splitBlock(b, capacity));

  const headingBlock: Block = { type: 'heading', text: section.heading };
  let currentBlocks: Block[] = [headingBlock];
  let currentWeight = estimateWeight(headingBlock);

  for (const block of blocks) {
    const bw = estimateWeight(block);
    const isOnlyHeading =
      currentBlocks.length === 1 && currentBlocks[0].type === 'heading';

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
  if (typeof capacity !== 'number' || !Number.isFinite(capacity) || capacity < 1) {
    throw new RangeError(
      `slideCapacity must be a finite number >= 1, got ${String(capacity)}`
    );
  }
  const slides: SlideUnit[] = [];

  slides.push({ blocks: [{ type: 'title', text: document.title }] });

  for (const section of document.sections) {
    slides.push(...paginateSection(section, capacity));
  }

  return { slides, totalSlides: slides.length };
}
