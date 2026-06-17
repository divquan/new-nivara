import type { SlideUnit } from '@nivara/contracts';
import { BlockRenderer } from '../BlockRenderer';

interface ReferenceTemplateProps {
  slides: SlideUnit[];
}

export function ReferenceTemplate({ slides }: ReferenceTemplateProps) {
  if (slides.length === 0) {
    return (
      <div className="state-empty">
        <div className="state-title">No Slides</div>
        <div className="state-message">No slides to display.</div>
      </div>
    );
  }

  return (
    <>
      <div className="slide-list">
        {slides.map((slide, i) => (
          <div key={i} className="slide-card">
            <div className="slide-label">Slide {i + 1}</div>
            {slide.blocks.map((block, bi) => (
              <BlockRenderer key={bi} block={block} />
            ))}
          </div>
        ))}
      </div>
      <div className="slide-count">
        {slides.length} slide{slides.length !== 1 ? 's' : ''}
      </div>
    </>
  );
}
