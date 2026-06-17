import type { SlideUnit } from '@nivara/contracts';
import { BlockRenderer } from './BlockRenderer';

interface SlideCardProps {
  slide: SlideUnit;
  index: number;
}

export function SlideCard({ slide, index }: SlideCardProps) {
  return (
    <div className="slide-card">
      <div className="slide-label">Slide {index + 1}</div>
      {slide.blocks.map((block, i) => (
        <BlockRenderer key={i} block={block} />
      ))}
    </div>
  );
}
