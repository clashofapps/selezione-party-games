import { ArrowRight, Check, Plus } from 'lucide-react';
import { GEN_ZERO_TARGET, MANDATORY_GEN_ZERO_MEANINGS } from '../constants';
import { WordEntry } from '../types';
import { normalizeText } from '../utils';

interface GenZeroBannerProps {
  words: WordEntry[];
  onQuickAddMeaning: (meaning: string) => void;
  onAdvanceGeneration: () => void;
  actionLabel?: string;
  alwaysShowAction?: boolean;
  hideAction?: boolean;
}

export function GenZeroBanner({
  words,
  onQuickAddMeaning,
  onAdvanceGeneration,
  actionLabel = 'Passa a Gen 1',
  alwaysShowAction = false,
  hideAction = false,
}: GenZeroBannerProps) {
  const genZeroCount = words.filter((w) => w.generation === 0).length;
  const pct = Math.min(100, Math.round((genZeroCount / GEN_ZERO_TARGET) * 100));
  const allMandatoryDone = MANDATORY_GEN_ZERO_MEANINGS.every((m) =>
    words.some((w) => normalizeText(w.meaning) === normalizeText(m))
  );
  const reachedTarget = genZeroCount >= GEN_ZERO_TARGET;

  return (
    <section className="genzero-banner" aria-label="Setup Generazione 0">
      <div className="genzero-top">
        <div className="genzero-heading">
          <span className="genzero-eyebrow">Generazione 0 · Fondamenta</span>
          <h2 className="genzero-title">
            {reachedTarget
              ? 'Vocabolario di base pronto!'
              : 'Inventate le 18 parole iniziali'}
          </h2>
          <p className="genzero-subtitle">
            {reachedTarget
              ? 'Potete passare alla Generazione 1 o continuare ad aggiungere parole di base.'
              : 'Partite dalle 4 parole obbligatorie toccando i riquadri qui sotto, poi aggiungete le carte rupestri.'}
          </p>
        </div>

        {!hideAction && (alwaysShowAction || allMandatoryDone || reachedTarget) && (
          <button
            type="button"
            className="btn btn-sage btn-sm"
            onClick={onAdvanceGeneration}
          >
            {actionLabel}
            <ArrowRight size={15} />
          </button>
        )}
      </div>

      <div className="genzero-progress">
        <div className="genzero-progress-meta">
          <span>Parole di base (Gen 0)</span>
          <span style={{ fontFamily: 'var(--font-mono)' }}>
            {genZeroCount} / {GEN_ZERO_TARGET}
          </span>
        </div>
        <div className="progress-track">
          <div
            className={`progress-fill ${reachedTarget ? 'complete' : ''}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <div className="mandatory-chips">
        {MANDATORY_GEN_ZERO_MEANINGS.map((meaning) => {
          const match = words.find(
            (w) => normalizeText(w.meaning) === normalizeText(meaning)
          );
          if (match) {
            return (
              <span
                key={meaning}
                className="mandatory-chip done"
                title={`${meaning} → ${match.pronunciation}`}
              >
                <Check size={14} strokeWidth={2.5} />
                <span>{meaning}:</span>
                <span className="mandatory-chip-word">{match.pronunciation}</span>
              </span>
            );
          }
          return (
            <button
              key={meaning}
              type="button"
              className="mandatory-chip"
              onClick={() => onQuickAddMeaning(meaning)}
            >
              <Plus size={14} />
              <span>{meaning}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
