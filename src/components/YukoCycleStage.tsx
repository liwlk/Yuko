import { useState } from 'react';
import type { SprintStage } from '../data/home';

export interface YukoCycleStageProps {
  stages: SprintStage[];
}

export default function YukoCycleStage({ stages }: YukoCycleStageProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = stages[activeIndex] ?? stages[0];

  if (!current) return null;

  return (
    <div className="cycle-stage-card" aria-label="Ciclo interativo de uma sprint Yuko Work">
      <div className="cycle-stage-tabs" role="tablist" aria-label="Passos da sprint">
        {stages.map((stage, idx) => {
          const isSelected = idx === activeIndex;
          return (
            <button
              key={stage.step}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`sprint-panel-${stage.step}`}
              id={`sprint-tab-${stage.step}`}
              className={isSelected ? 'cycle-tab is-active' : 'cycle-tab'}
              onClick={() => setActiveIndex(idx)}
            >
              <span className="cycle-tab-step">{stage.step}</span>
              <span className="cycle-tab-title">{stage.title}</span>
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`sprint-panel-${current.step}`}
        aria-labelledby={`sprint-tab-${current.step}`}
        className="cycle-stage-panel"
        aria-live="polite"
      >
        <div>
          <div className="section-kicker" style={{ marginBottom: 6 }}>
            Passo {current.step} · {current.kicker}
          </div>
          <h3 className="cycle-panel-title">{current.title}</h3>
          <p className="cycle-panel-summary">{current.summary}</p>
          <p className="cycle-panel-detail">{current.detail}</p>
        </div>
        <div className="cycle-panel-output">
          <span className="card-code">Saída esperada</span>
          <strong>{current.outputLabel}</strong>
          <div className="cycle-panel-nav">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={activeIndex === 0}
              onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
            >
              ← Anterior
            </button>
            <button
              type="button"
              className="btn btn-tonal btn-sm"
              disabled={activeIndex === stages.length - 1}
              onClick={() => setActiveIndex((prev) => Math.min(stages.length - 1, prev + 1))}
            >
              Próximo →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
