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

/**
 * Mínimo y máximo semanal de un grupo. Mínimo vacío = sin meta; máximo vacío = sin techo.
 * Solo se guarda una combinación válida; mientras no lo sea, el campo se marca y la meta anterior sigue vigente.
 * La frecuencia no se edita: es la del sistema, y la semana la cumple según cómo se repartan los ejercicios.
 */
export function TargetEditor({ muscle, onChange }: Props) {
  const { t, muscle: muscleLabel } = useI18n();
  const label = muscleLabel(muscle.id);
  const [min, setMin] = useState(muscle.min == null ? '' : String(muscle.min));
  const [max, setMax] = useState(muscle.max == null ? '' : String(muscle.max));

  const pMin = parse(min);
  const pMax = parse(max);
  const minBad = pMin === undefined;
  const maxBad = pMax === undefined || (pMin != null && pMax != null && pMax < pMin);

  const commit = (nextMin: string, nextMax: string) => {
    const a = parse(nextMin);
    const b = parse(nextMax);
    if (a === undefined || b === undefined) return;
    if (a != null && b != null && b < a) return;
    onChange({ min: a, max: a == null ? null : b });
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
            commit(e.target.value, max);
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
            commit(min, e.target.value);
          }}
        />
      </label>
    </span>
  );
}
