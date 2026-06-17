import type { SlideUnit } from '@nivara/contracts';
import type { FC } from 'react';

export const ThemedTemplate: FC<{ slides: SlideUnit[] }> = ({ slides }) => (
  <div className="fixture-themed">
    {slides.map((slide, i) => (
      <section key={i} className="fixture-slide" style={{ marginBottom: 'var(--nivara-spacing-slide)' }}>
        {slide.blocks.map((block, bi) => {
          if (block.type === 'title' && 'text' in block) {
            return <h2 key={bi} style={{ fontFamily: 'var(--nivara-typography-heading)', fontSize: 'var(--nivara-typography-heading-size)', color: 'var(--nivara-colors-primary)' }}>{block.text}</h2>;
          }
          if (block.type === 'heading' && 'text' in block) {
            return <h3 key={bi} style={{ fontFamily: 'var(--nivara-typography-heading)', color: 'var(--nivara-colors-text)' }}>{block.text}</h3>;
          }
          if (block.type === 'paragraph' && 'text' in block) {
            return <p key={bi} style={{ fontFamily: 'var(--nivara-typography-body)', fontSize: 'var(--nivara-typography-body-size)', color: 'var(--nivara-colors-text)' }}>{block.text}</p>;
          }
          if (block.type === 'bullets' && 'items' in block) {
            return (
              <ul key={bi}>
                {(block.items as string[]).map((item, ii) => (
                  <li key={ii} style={{ color: 'var(--nivara-colors-text)' }}>{item}</li>
                ))}
              </ul>
            );
          }
          return <div key={bi} className="fixture-unknown">unsupported block type: {block.type}</div>;
        })}
      </section>
    ))}
  </div>
);
