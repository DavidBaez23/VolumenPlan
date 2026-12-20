import { useState } from 'react';
import type { Muscle } from '../data/muscles';
import { useI18n } from '../i18n/I18n';
import type { Target } from '../lib/types';

interface Props {
  muscle: Muscle;
  onChange: (target: Target) => void;
}

const parse = (s: string): number | null | undefined => {
  const t = s.trim().replace(',', '.');
  if (t === '') return null;
  const n = Number(t);
  return Number.isFinite(n) && n >= 0 && n <= 60 ? Math.round(n * 2) / 2 : undefined;
};

/** Sesiones por semana: entero de 0 a 7; vacío = sin meta de frecuencia. */
const parseFreq = (s: string): number | null | undefined => {
  const t = s.trim();
  if (t === '') return null;
  const n = Number(t);
  return Number.isInteger(n) && n >= 0 && n <= 7 ? n : undefined;
};

/**
 * Mínimo y máximo semanal de un grupo, y su frecuencia. Mínimo vacío = sin meta; máximo vacío = sin techo.
 * Solo se guarda una combinación válida; mientras no lo sea, el campo se marca y la meta anterior sigue vigente.
 */
export function TargetEditor({ muscle, onChange }: Props) {
  const { t, muscle: muscleLabel } = useI18n();
  const label = muscleLabel(muscle.id);
  const [min, setMin] = useState(muscle.min == null ? '' : String(muscle.min));
  const [max, setMax] = useState(muscle.max == null ? '' : String(muscle.max));
  const [freq, setFreq] = useState(muscle.freq == null ? '' : String(muscle.freq));

  const pMin = parse(min);
  const pMax = parse(max);
  const minBad = pMin === undefined;
  const maxBad = pMax === undefined || (pMin != null && pMax != null && pMax < pMin);
  const freqBad = parseFreq(freq) === undefined;

  const commit = (nextMin: string, nextMax: string, nextFreq: string) => {
    const a = parse(nextMin);
    const b = parse(nextMax);
    const f = parseFreq(nextFreq);
    if (a === undefined || b === undefined || f === undefined) return;
    if (a != null && b != null && b < a) return;
    onChange({ min: a, max: a == null ? null : b, freq: f });
  };

  return (
    <span className="tedit">
      <label className="tedit__f">
        <span>{t.min}</span>
        <input
          inputMode="decimal"
          value={min}
          placeholder="—"
          aria-label={t.minOf(label)}
          aria-invalid={minBad}
          onChange={(e) => {
            setMin(e.target.value);
            commit(e.target.value, max, freq);
          }}
        />
      </label>
      <label className="tedit__f">
        <span>{t.max}</span>
        <input
          inputMode="decimal"
          value={max}
          placeholder="—"
          disabled={pMin == null}
          aria-label={t.maxOf(label)}
          aria-invalid={maxBad}
          onChange={(e) => {
            setMax(e.target.value);
            commit(min, e.target.value, freq);
          }}
        />
      </label>
      <label className="tedit__f">
        <span>{t.freq}</span>
        <input
          inputMode="numeric"
          value={freq}
          placeholder="—"
          aria-label={t.freqOf(label)}
          aria-invalid={freqBad}
          onChange={(e) => {
            setFreq(e.target.value);
            commit(min, max, e.target.value);
          }}
        />
      </label>
    </span>
  );
}
