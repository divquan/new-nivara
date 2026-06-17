import type { SlideUnit, Block } from '@nivara/contracts';

interface CompactTemplateProps {
  slides: SlideUnit[];
}

const COMPACT_BLOCK_STYLES: Record<string, React.CSSProperties> = {
  title: { fontSize: 18, fontWeight: 700, lineHeight: 1.2 },
  heading: { fontSize: 15, fontWeight: 600, lineHeight: 1.3 },
  paragraph: { fontSize: 12, lineHeight: 1.5, margin: 0 },
  bullets: { fontSize: 12, lineHeight: 1.4, paddingLeft: 16, margin: 0 },
  numbered: { fontSize: 12, lineHeight: 1.4, paddingLeft: 16, margin: 0 },
  quote: { fontSize: 12, fontStyle: 'italic', margin: 0 },
  callout: { fontSize: 12, margin: 0 },
  divider: { margin: '2px 0', border: 'none', borderTop: '1px solid #ddd' },
  table: { fontSize: 11 },
};

function CompactBlockRenderer({ block }: { block: Block }) {
  switch (block.type) {
    case 'title':
    case 'heading':
    case 'paragraph':
      return <div style={COMPACT_BLOCK_STYLES[block.type]}>{block.text}</div>;
    case 'bullets':
      return (
        <ul style={COMPACT_BLOCK_STYLES.bullets}>
          {block.items.map((item, i) => <li key={i}>{item}</li>)}
        </ul>
      );
    case 'numbered_list':
      return (
        <ol style={COMPACT_BLOCK_STYLES.numbered}>
          {block.items.map((item, i) => <li key={i}>{item}</li>)}
        </ol>
      );
    case 'quote':
      return (
        <div style={{ borderLeft: '2px solid #888', paddingLeft: 8 }}>
          <p style={COMPACT_BLOCK_STYLES.quote}>{block.text}</p>
          {block.attribution && (
            <div style={{ fontSize: 10, color: '#888', marginTop: 2 }}>
              &mdash; {block.attribution}
            </div>
          )}
        </div>
      );
    case 'image':
      return (
        <div style={{ border: '1px dashed #ccc', borderRadius: 4, padding: 8, textAlign: 'center', fontSize: 11, color: '#888' }}>
          <div>[IMAGE] {block.alt}</div>
        </div>
      );
    case 'table':
      return (
        <div style={COMPACT_BLOCK_STYLES.table}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {block.headers.map((h, i) => (
                  <th key={i} style={{ border: '1px solid #ddd', padding: '4px 6px', background: '#f5f7fa', fontSize: 11 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, ri) => (
                <tr key={ri}>
                  {row.map((cell, ci) => (
                    <td key={ci} style={{ border: '1px solid #ddd', padding: '4px 6px', fontSize: 11 }}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'chart':
      return (
        <div style={{ border: '1px dashed #ccc', borderRadius: 4, padding: 8, textAlign: 'center', fontSize: 11, color: '#888' }}>
          {block.title && <div style={{ fontWeight: 600 }}>{block.title}</div>}
          <div>[CHART]</div>
        </div>
      );
    case 'callout':
      return (
        <div style={{ background: '#fffbe6', border: '1px solid #ffe58f', borderRadius: 4, padding: '6px 10px', ...COMPACT_BLOCK_STYLES.callout }}>
          {block.text}
        </div>
      );
    case 'divider':
      return <hr style={COMPACT_BLOCK_STYLES.divider} />;
  }
}

export function CompactTemplate({ slides }: CompactTemplateProps) {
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
      <div className="compact-slide-list">
        {slides.map((slide, i) => (
          <div key={i} className="compact-slide-card">
            <div className="compact-slide-label">#{i + 1}</div>
            {slide.blocks.map((block, bi) => (
              <CompactBlockRenderer key={bi} block={block} />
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
