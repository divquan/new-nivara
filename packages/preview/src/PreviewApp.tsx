import { useState, useMemo } from 'react';
import type { DocumentIR } from '@nivara/contracts';
import { paginateDocument } from '@nivara/contracts';
import {
  goldenSchoolTopic,
  goldenBusinessReport,
  goldenPitchContent,
  goldenResearchSummary,
  goldenMixedMedia,
} from '@nivara/contracts';
import { getTemplate, getTemplateNames } from './templates';

type FixtureKey = 'school' | 'business' | 'pitch' | 'research' | 'mixed-media';

const FIXTURES: Record<FixtureKey, DocumentIR> = {
  school: goldenSchoolTopic,
  business: goldenBusinessReport,
  pitch: goldenPitchContent,
  research: goldenResearchSummary,
  'mixed-media': goldenMixedMedia,
};

const TEMPLATES = getTemplateNames();

function PaginationResult({
  selected,
  templateId,
}: {
  selected: FixtureKey;
  templateId: string;
}) {
  const rendered = useMemo(() => {
    try {
      const result = paginateDocument(FIXTURES[selected]);
      return { ok: true as const, result };
    } catch (err) {
      return {
        ok: false as const,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }, [selected]);

  if (!rendered.ok) {
    return (
      <div className="state-error">
        <div className="state-title">Pagination Error</div>
        <div className="state-message">{rendered.error}</div>
      </div>
    );
  }

  const template = getTemplate(templateId);
  if (!template) {
    return (
      <div className="state-error">
        <div className="state-title">Template Error</div>
        <div className="state-message">Unknown template: {templateId}</div>
      </div>
    );
  }

  const TemplateComponent = template.component;
  return <TemplateComponent slides={rendered.result.slides} />;
}

export function PreviewApp() {
  const [selected, setSelected] = useState<FixtureKey>('school');
  const [templateId, setTemplateId] = useState('reference');

  return (
    <div className="app">
      <div className="app-header">
        <h1>Nivara Preview</h1>
        <div className="toolbar">
          <div className="selector">
            {(Object.keys(FIXTURES) as FixtureKey[]).map((key) => (
              <button
                key={key}
                className={selected === key ? 'active' : ''}
                onClick={() => setSelected(key)}
              >
                {key}
              </button>
            ))}
          </div>
          <div className="selector">
            {TEMPLATES.map((t) => (
              <button
                key={t.id}
                className={templateId === t.id ? 'active' : ''}
                onClick={() => setTemplateId(t.id)}
              >
                {t.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <PaginationResult selected={selected} templateId={templateId} />
    </div>
  );
}
