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
import { SlideCard } from './SlideCard';

type FixtureKey = 'school' | 'business' | 'pitch' | 'research' | 'mixed-media';

const FIXTURES: Record<FixtureKey, DocumentIR> = {
  school: goldenSchoolTopic,
  business: goldenBusinessReport,
  pitch: goldenPitchContent,
  research: goldenResearchSummary,
  'mixed-media': goldenMixedMedia,
};

function PaginationResult({
  selected,
}: {
  selected: FixtureKey;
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

  if (rendered.result.totalSlides === 0) {
    return (
      <div className="state-empty">
        <div className="state-title">No Slides</div>
        <div className="state-message">
          The document paginated to zero slides. Try a different fixture.
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="slide-list">
        {rendered.result.slides.map((slide, i) => (
          <SlideCard key={i} slide={slide} index={i} />
        ))}
      </div>
      <div className="slide-count">
        {rendered.result.totalSlides} slide
        {rendered.result.totalSlides !== 1 ? 's' : ''}
      </div>
    </>
  );
}

export function PreviewApp() {
  const [selected, setSelected] = useState<FixtureKey>('school');

  return (
    <div className="app">
      <div className="app-header">
        <h1>Nivara Preview</h1>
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
      </div>

      <PaginationResult selected={selected} />
    </div>
  );
}
