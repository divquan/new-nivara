import { useState, useCallback } from 'react';
import type { DocumentIR, DocumentSection, Block } from '@nivara/contracts';

const BLOCK_TYPES: { value: Block['type']; label: string }[] = [
  { value: 'paragraph', label: 'Paragraph' },
  { value: 'bullets', label: 'Bullets' },
  { value: 'numbered_list', label: 'Numbered List' },
  { value: 'quote', label: 'Quote' },
  { value: 'image', label: 'Image' },
  { value: 'table', label: 'Table' },
  { value: 'chart', label: 'Chart' },
  { value: 'callout', label: 'Callout' },
  { value: 'divider', label: 'Divider' },
  { value: 'title', label: 'Title' },
  { value: 'heading', label: 'Heading' },
];

function createEmptyBlock(type: Block['type']): Block {
  switch (type) {
    case 'paragraph':  return { type, text: '' };
    case 'bullets':    return { type, items: [''] };
    case 'numbered_list': return { type, items: [''] };
    case 'quote':      return { type, text: '' };
    case 'image':      return { type, src: '', alt: '' };
    case 'table':      return { type, headers: [''], rows: [['']] };
    case 'chart':      return { type, labels: [''], datasets: [{ label: '', values: [0] }] };
    case 'callout':    return { type, text: '' };
    case 'divider':    return { type };
    case 'title':      return { type, text: '' };
    case 'heading':    return { type, text: '' };
  }
}

interface DocumentEditorProps {
  document: DocumentIR;
  onSave: (doc: DocumentIR) => void;
  validationError: string | null;
}

function emptySection(): DocumentSection {
  return { heading: '', blocks: [{ type: 'paragraph', text: '' }] };
}

function blockTypeLabel(type: string): string {
  return type.replace(/_/g, ' ');
}

export function DocumentEditor({ document: initial, onSave, validationError }: DocumentEditorProps) {
  const [doc, setDoc] = useState<DocumentIR>(() => structuredClone(initial));
  const [expandedSections, setExpandedSections] = useState<Record<number, boolean>>({});
  const [newBlockTypes, setNewBlockTypes] = useState<Record<number, Block['type']>>({});

  const toggleSection = useCallback((index: number) => {
    setExpandedSections((prev) => ({ ...prev, [index]: !prev[index] }));
  }, []);

  const updateTitle = useCallback((title: string) => {
    setDoc((prev) => ({ ...prev, title }));
  }, []);

  const updateSectionHeading = useCallback((index: number, heading: string) => {
    setDoc((prev) => {
      const sections = [...prev.sections];
      sections[index] = { ...sections[index], heading };
      return { ...prev, sections };
    });
  }, []);

  const addSection = useCallback(() => {
    let newIndex = 0;
    setDoc((prev) => {
      newIndex = prev.sections.length;
      return {
        ...prev,
        sections: [...prev.sections, emptySection()],
      };
    });
    setExpandedSections((prev) => ({
      ...prev,
      [newIndex]: true,
    }));
  }, []);

  const removeSection = useCallback((index: number) => {
    setDoc((prev) => ({
      ...prev,
      sections: prev.sections.filter((_, i) => i !== index),
    }));
  }, []);

  const moveSection = useCallback((index: number, direction: -1 | 1) => {
    setDoc((prev) => {
      const sections = [...prev.sections];
      const target = index + direction;
      if (target < 0 || target >= sections.length) return prev;
      [sections[index], sections[target]] = [sections[target], sections[index]];
      return { ...prev, sections };
    });
  }, []);

  const updateBlock = useCallback((sectionIndex: number, blockIndex: number, updates: Partial<Record<string, unknown>>) => {
    setDoc((prev) => {
      const sections = [...prev.sections];
      const blocks = [...sections[sectionIndex].blocks];
      blocks[blockIndex] = { ...blocks[blockIndex], ...updates } as Block;
      sections[sectionIndex] = { ...sections[sectionIndex], blocks };
      return { ...prev, sections };
    });
  }, []);

  const addBlock = useCallback((sectionIndex: number, type: Block['type'] = 'paragraph') => {
    setDoc((prev) => {
      const sections = [...prev.sections];
      const blocks = [...sections[sectionIndex].blocks, createEmptyBlock(type)];
      sections[sectionIndex] = { ...sections[sectionIndex], blocks };
      return { ...prev, sections };
    });
  }, []);

  const removeBlock = useCallback((sectionIndex: number, blockIndex: number) => {
    setDoc((prev) => {
      const sections = [...prev.sections];
      const blocks = sections[sectionIndex].blocks.filter((_, i) => i !== blockIndex);
      sections[sectionIndex] = { ...sections[sectionIndex], blocks };
      return { ...prev, sections };
    });
  }, []);

  return (
    <div className="document-editor">
      <div className="editor-section">
        <label>Title</label>
        <input
          type="text"
          className="editor-input"
          value={doc.title}
          onChange={(e) => updateTitle(e.target.value)}
        />
      </div>

      {doc.sections.map((section, si) => (
        <div key={si} className="editor-section">
          <div className="editor-section-header">
            <button
              className="editor-collapse-btn"
              onClick={() => toggleSection(si)}
              title={expandedSections[si] ? 'Collapse' : 'Expand'}
            >
              {expandedSections[si] ? '\u25BC' : '\u25B6'}
            </button>
            <input
              type="text"
              className="editor-input"
              value={section.heading}
              onChange={(e) => updateSectionHeading(si, e.target.value)}
              placeholder="Section heading"
            />
            <button
              className="editor-move-btn"
              onClick={() => moveSection(si, -1)}
              disabled={si === 0}
              title="Move up"
            >
              \u2191
            </button>
            <button
              className="editor-move-btn"
              onClick={() => moveSection(si, 1)}
              disabled={si === doc.sections.length - 1}
              title="Move down"
            >
              \u2193
            </button>
            <button
              className="editor-remove-btn"
              onClick={() => removeSection(si)}
              title="Remove section"
            >
              \u2715
            </button>
          </div>

          {expandedSections[si] !== false && (
            <div className="editor-blocks">
              {section.blocks.map((block, bi) => (
                <BlockEditor
                  key={bi}
                  block={block}
                  onChange={(updates) => updateBlock(si, bi, updates)}
                  onRemove={() => removeBlock(si, bi)}
                />
              ))}
              <div className="editor-add-block-row">
                <select
                  className="editor-type-select"
                  value={newBlockTypes[si] ?? 'paragraph'}
                  onChange={(e) => setNewBlockTypes((prev) => ({ ...prev, [si]: e.target.value as Block['type'] }))}
                >
                  {BLOCK_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
                <button className="editor-add-block-btn" onClick={() => addBlock(si, newBlockTypes[si] ?? 'paragraph')}>
                  + Add block
                </button>
              </div>
            </div>
          )}
        </div>
      ))}

      <button className="editor-add-section-btn" onClick={addSection}>
        + Add section
      </button>

      {validationError && (
        <div className="editor-validation-error">
          Validation error: {validationError}
        </div>
      )}

      <div className="editor-actions">
        <button className="generate-btn" onClick={() => onSave(doc)}>
          Save & Preview
        </button>
      </div>
    </div>
  );
}

interface BlockEditorProps {
  block: Block;
  onChange: (updates: Partial<Record<string, unknown>>) => void;
  onRemove: () => void;
}

function BlockEditor({ block, onChange, onRemove }: BlockEditorProps) {
  switch (block.type) {
    case 'title':
    case 'heading':
    case 'paragraph':
    case 'callout':
      return (
        <div className="editor-block">
          <span className="editor-block-label">{blockTypeLabel(block.type)}</span>
          <textarea
            className="editor-block-text"
            rows={2}
            value={block.text}
            onChange={(e) => onChange({ text: e.target.value })}
          />
          <button className="editor-remove-btn" onClick={onRemove} title="Remove block">{'\u2715'}</button>
        </div>
      );

    case 'bullets':
    case 'numbered_list':
      return (
        <div className="editor-block">
          <span className="editor-block-label">{blockTypeLabel(block.type)}</span>
          <div className="editor-list-items">
            {block.items.map((item, i) => (
              <div key={i} className="editor-list-item-row">
                <span className="editor-list-marker">{block.type === 'numbered_list' ? `${i + 1}.` : '\u2022'}</span>
                <input
                  type="text"
                  className="editor-input"
                  value={item}
                  onChange={(e) => {
                    const items = [...block.items];
                    items[i] = e.target.value;
                    onChange({ items });
                  }}
                />
                <button
                  className="editor-remove-btn-small"
                  onClick={() => {
                    const items = block.items.filter((_, j) => j !== i);
                    onChange({ items });
                  }}
                  title="Remove item"
                >
                  {'\u2715'}
                </button>
              </div>
            ))}
            <button
              className="editor-add-item-btn"
              onClick={() => onChange({ items: [...block.items, ''] })}
            >
              + Add item
            </button>
          </div>
          <button className="editor-remove-btn" onClick={onRemove} title="Remove block">{'\u2715'}</button>
        </div>
      );

    case 'quote':
      return (
        <div className="editor-block">
          <span className="editor-block-label">Quote</span>
          <textarea
            className="editor-block-text"
            rows={2}
            value={block.text}
            onChange={(e) => onChange({ text: e.target.value })}
          />
          <input
            type="text"
            className="editor-input"
            placeholder="Attribution (optional)"
            value={block.attribution ?? ''}
            onChange={(e) => onChange({ attribution: e.target.value || undefined })}
          />
          <button className="editor-remove-btn" onClick={onRemove} title="Remove block">{'\u2715'}</button>
        </div>
      );

    case 'image':
      return (
        <div className="editor-block">
          <span className="editor-block-label">Image</span>
          <input
            type="text"
            className="editor-input"
            placeholder="Image URL"
            value={block.src}
            onChange={(e) => onChange({ src: e.target.value })}
          />
          <input
            type="text"
            className="editor-input"
            placeholder="Alt text"
            value={block.alt}
            onChange={(e) => onChange({ alt: e.target.value })}
          />
          <button className="editor-remove-btn" onClick={onRemove} title="Remove block">{'\u2715'}</button>
        </div>
      );

    case 'table':
      return (
        <div className="editor-block">
          <span className="editor-block-label">Table</span>
          <div className="editor-table-cols">
            <span className="editor-field-hint">Headers</span>
            {block.headers.map((h, i) => (
              <div key={i} className="editor-list-item-row">
                <input
                  type="text"
                  className="editor-input"
                  value={h}
                  onChange={(e) => {
                    const headers = [...block.headers];
                    headers[i] = e.target.value;
                    onChange({ headers });
                  }}
                />
              </div>
            ))}
            <button
              className="editor-add-item-btn"
              onClick={() => onChange({ headers: [...block.headers, ''] })}
            >
              + Add header
            </button>
          </div>
          <div className="editor-table-rows">
            <span className="editor-field-hint">Rows</span>
            {block.rows.map((row, ri) => (
              <div key={ri} className="editor-table-row">
                {row.map((cell, ci) => (
                  <input
                    key={ci}
                    type="text"
                    className="editor-input editor-table-cell"
                    value={cell}
                    onChange={(e) => {
                      const rows = block.rows.map((r) => [...r]);
                      rows[ri][ci] = e.target.value;
                      onChange({ rows });
                    }}
                  />
                ))}
                <button
                  className="editor-remove-btn-small"
                  onClick={() => onChange({ rows: block.rows.filter((_, j) => j !== ri) })}
                  title="Remove row"
                >
                  {'\u2715'}
                </button>
              </div>
            ))}
            <button
              className="editor-add-item-btn"
              onClick={() => onChange({ rows: [...block.rows, block.headers.map(() => '')] })}
            >
              + Add row
            </button>
          </div>
          <button className="editor-remove-btn" onClick={onRemove} title="Remove block">{'\u2715'}</button>
        </div>
      );

    case 'chart':
      return (
        <div className="editor-block">
          <span className="editor-block-label">Chart</span>
          <input
            type="text"
            className="editor-input"
            placeholder="Chart title (optional)"
            value={block.title ?? ''}
            onChange={(e) => onChange({ title: e.target.value || undefined })}
          />
          <div className="editor-chart-labels">
            <span className="editor-field-hint">Labels</span>
            {block.labels.map((l, i) => (
              <div key={i} className="editor-list-item-row">
                <input
                  type="text"
                  className="editor-input"
                  value={l}
                  onChange={(e) => {
                    const labels = [...block.labels];
                    labels[i] = e.target.value;
                    onChange({ labels });
                  }}
                />
              </div>
            ))}
            <button className="editor-add-item-btn" onClick={() => onChange({ labels: [...block.labels, ''] })}>
              + Add label
            </button>
          </div>
          <div className="editor-chart-datasets">
            <span className="editor-field-hint">Datasets</span>
            {block.datasets.map((ds, di) => (
              <div key={di} className="editor-dataset">
                <div className="editor-list-item-row">
                  <input
                    type="text"
                    className="editor-input"
                    placeholder="Dataset label"
                    value={ds.label}
                    onChange={(e) => {
                      const datasets = block.datasets.map((d) => ({ ...d }));
                      datasets[di] = { ...datasets[di], label: e.target.value };
                      onChange({ datasets });
                    }}
                  />
                  <button
                    className="editor-remove-btn-small"
                    onClick={() => onChange({ datasets: block.datasets.filter((_, j) => j !== di) })}
                    title="Remove dataset"
                  >
                    {'\u2715'}
                  </button>
                </div>
                <div className="editor-dataset-values">
                  {ds.values.map((v, vi) => (
                    <input
                      key={vi}
                      type="number"
                      className="editor-input editor-number-input"
                      value={v}
                      onChange={(e) => {
                        const datasets = block.datasets.map((d) => ({ ...d, values: [...d.values] }));
                        datasets[di].values[vi] = Number(e.target.value);
                        onChange({ datasets });
                      }}
                    />
                  ))}
                  <button
                    className="editor-add-item-btn"
                    onClick={() => {
                      const datasets = block.datasets.map((d) => ({ ...d, values: [...d.values, 0] }));
                      onChange({ datasets });
                    }}
                  >
                    + Value
                  </button>
                </div>
              </div>
            ))}
            <button
              className="editor-add-item-btn"
              onClick={() => onChange({ datasets: [...block.datasets, { label: '', values: block.labels.map(() => 0) }] })}
            >
              + Add dataset
            </button>
          </div>
          <button className="editor-remove-btn" onClick={onRemove} title="Remove block">{'\u2715'}</button>
        </div>
      );

    case 'divider':
      return (
        <div className="editor-block">
          <span className="editor-block-label">Divider</span>
          <span className="editor-block-hint">A horizontal divider -- no content to edit.</span>
          <button className="editor-remove-btn" onClick={onRemove} title="Remove block">{'\u2715'}</button>
        </div>
      );

    default:
      return (
        <div className="editor-block">
          <span className="editor-block-label">Unknown block type</span>
          <button className="editor-remove-btn" onClick={onRemove} title="Remove block">{'\u2715'}</button>
        </div>
      );
  }
}
