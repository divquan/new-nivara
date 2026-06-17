// ============================================================
// Nivara Universal Contract Types
// Block names are semantic, not visual.
// No block encodes positions, coordinates, templates, layouts,
// or deck archetypes.
// ============================================================

// --- Blocks ---

export type BlockType =
  | 'title'
  | 'heading'
  | 'paragraph'
  | 'bullets'
  | 'numbered_list'
  | 'quote'
  | 'image'
  | 'table'
  | 'chart'
  | 'callout'
  | 'divider';

export type TitleBlock = { type: 'title'; text: string };
export type HeadingBlock = { type: 'heading'; text: string };
export type ParagraphBlock = { type: 'paragraph'; text: string };
export type BulletsBlock = { type: 'bullets'; items: string[] };
export type NumberedListBlock = { type: 'numbered_list'; items: string[] };
export type QuoteBlock = { type: 'quote'; text: string; attribution?: string };
export type ImageBlock = { type: 'image'; src: string; alt: string };
export type TableBlock = { type: 'table'; headers: string[]; rows: string[][] };
export type ChartBlock = {
  type: 'chart';
  title?: string;
  labels: string[];
  datasets: { label: string; values: number[] }[];
};
export type CalloutBlock = { type: 'callout'; text: string };
export type DividerBlock = { type: 'divider' };

export type Block =
  | TitleBlock
  | HeadingBlock
  | ParagraphBlock
  | BulletsBlock
  | NumberedListBlock
  | QuoteBlock
  | ImageBlock
  | TableBlock
  | ChartBlock
  | CalloutBlock
  | DividerBlock;

// --- Document ---

export interface DocumentSection {
  heading: string;
  blocks: Block[];
}

export interface DocumentIR {
  title: string;
  sections: DocumentSection[];
}

// --- Slide ---

export interface SlideUnit {
  blocks: Block[];
}

// --- Template & Theme ---

export type TemplateDensity = 'spacious' | 'compact' | 'dense';

export interface TemplateCapabilities {
  density?: TemplateDensity;
  maxBlocksPerSlide?: number;
  supportedBlockTypes?: BlockType[];
  slideCapacity?: number;
}

export interface TemplateContract {
  id: string;
  name: string;
  capabilities?: TemplateCapabilities;
  renderSlide(slide: SlideUnit, theme: ThemeContract): unknown;
}

export interface ThemeContract {
  id: string;
  name: string;
  colors?: Record<string, string>;
  fonts?: Record<string, string>;
}

// --- Pagination ---

export interface PaginationOptions {
  slideCapacity?: number;
}

export interface PaginationResult {
  slides: SlideUnit[];
  totalSlides: number;
}
