import type { Block } from '@nivara/contracts';

interface BlockRendererProps {
  block: Block;
}

export function BlockRenderer({ block }: BlockRendererProps) {
  switch (block.type) {
    case 'title':
      return <div className="block-title">{block.text}</div>;

    case 'heading':
      return <div className="block-heading">{block.text}</div>;

    case 'paragraph':
      return <p className="block-paragraph">{block.text}</p>;

    case 'bullets':
      return (
        <ul className="block-bullets">
          {block.items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      );

    case 'numbered_list':
      return (
        <ol className="block-numbered">
          {block.items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ol>
      );

    case 'quote':
      return (
        <div className="block-quote">
          <p>{block.text}</p>
          {block.attribution && (
            <div className="attribution">&mdash; {block.attribution}</div>
          )}
        </div>
      );

    case 'image':
      return (
        <div className="block-image-placeholder">
          <div>[IMAGE]</div>
          <div>{block.alt}</div>
          <div style={{ fontSize: 11, marginTop: 4 }}>{block.src}</div>
        </div>
      );

    case 'table':
      return (
        <div className="block-table-wrapper">
          <table>
            <thead>
              <tr>
                {block.headers.map((h, i) => (
                  <th key={i}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, ri) => (
                <tr key={ri}>
                  {row.map((cell, ci) => (
                    <td key={ci}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    case 'chart':
      return (
        <div className="block-chart-placeholder">
          {block.title && <div className="chart-title">{block.title}</div>}
          <div>[CHART] {block.labels.length} labels, {block.datasets.length} datasets</div>
          <div style={{ fontSize: 11, marginTop: 4 }}>
            {block.datasets.map((ds) => `${ds.label}: [${ds.values.join(', ')}]`).join(' | ')}
          </div>
        </div>
      );

    case 'callout':
      return <div className="block-callout">{block.text}</div>;

    case 'divider':
      return <hr className="block-divider" />;
  }
}
