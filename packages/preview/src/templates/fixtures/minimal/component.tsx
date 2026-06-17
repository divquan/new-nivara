import type { SlideUnit } from '@nivara/contracts';
import type { FC } from 'react';

export const MinimalTemplate: FC<{ slides: SlideUnit[] }> = ({ slides }) => (
  <div className="fixture-minimal">
    {slides.length === 0 ? (
      <p className="empty">No slides</p>
    ) : (
      <ul className="slide-titles">
        {slides.map((slide, i) => {
          const titleBlock = slide.blocks.find((b) => b.type === 'title');
          return (
            <li key={i} className="slide-item">
              {titleBlock && 'text' in titleBlock ? titleBlock.text : `Slide ${i + 1}`}
            </li>
          );
        })}
      </ul>
    )}
    <p className="count">{slides.length} slide(s)</p>
  </div>
);
