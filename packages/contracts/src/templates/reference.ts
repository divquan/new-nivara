import type { Block, SlideUnit } from '../types';

export function formatBlock(block: Block): string {
  switch (block.type) {
    case 'title':
      return `[TITLE] ${block.text}`;
    case 'heading':
      return `[HEADING] ${block.text}`;
    case 'paragraph':
      return `[PARAGRAPH] ${block.text}`;
    case 'bullets':
      return block.items.map((item) => `  - ${item}`).join('\n');
    case 'numbered_list':
      return block.items.map((item, i) => `  ${i + 1}. ${item}`).join('\n');
    case 'quote': {
      const attribution = block.attribution ? `  -- ${block.attribution}` : '';
      return `[QUOTE] ${block.text}${attribution}`;
    }
    case 'image':
      return `[IMAGE] ${block.alt} (${block.src})`;
    case 'table': {
      const header = block.headers.join(' | ');
      const separator = block.headers.map(() => '---').join(' | ');
      const rows = block.rows.map((row) => row.join(' | '));
      return `[TABLE]\n${header}\n${separator}\n${rows.join('\n')}`;
    }
    case 'chart':
      return `[CHART] ${block.title || 'Untitled'} (${block.labels.length} labels, ${block.datasets.length} datasets)`;
    case 'callout':
      return `[CALLOUT] ${block.text}`;
    case 'divider':
      return `[DIVIDER]`;
  }
}

export function renderSlide(slide: SlideUnit): string {
  return slide.blocks.map(formatBlock).join('\n');
}

export function renderAllSlides(slides: SlideUnit[]): string {
  return slides
    .map((slide, i) => {
      const rendered = renderSlide(slide);
      return `--- Slide ${i + 1} ---\n${rendered}`;
    })
    .join('\n\n');
}
