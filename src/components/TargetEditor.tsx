import { useRef, useState } from 'react';
import type { Muscle } from '../data/muscles';
import { useI18n } from '../i18n/I18n';
import type { Target } from '../lib/types';
import { stepMax, stepMin, TARGET_CAP } from '../lib/targetStep';
import { Minus, Plus } from './Icons';

interface Props {
  muscle: Muscle;
  onChange: (target: Target) => void;
  /** En computador: botones − y + a los lados de cada campo (en el teléfono se escribe con el teclado numérico). */
  stepper?: boolean;
}

const parse = (s: string): number | null | undefined => {
  const t = s.trim().replace(',', '.');
  if (t === '') return null;
  const n = Number(t);
  return Number.isFinite(n) && n >= 0 && n <= TARGET_CAP ? Math.round(n * 2) / 2 : undefined;
};

const show = (n: number | null) => (n == null ? '' : String(n));

/** El número entra desde abajo al subir y desde arriba al bajar. */
function roll(el: HTMLInputElement | null, dir: 1 | -1) {
  if (!el || typeof el.animate !== 'function') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  el.animate(
    [{ transform: `translateY(${dir * 8}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }],
    { duration: 170, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
  );
}

/**
 * Mínimo y máximo semanal de un grupo. Mínimo vacío (—) = sin meta; máximo vacío (∞) = sin techo.
 * Solo se guarda una combinación válida: los botones no dejan que el mínimo pase del máximo,
 * y lo que se escriba mal vuelve a la última meta válida al salir del campo.
 * La frecuencia no se edita: es la del sistema, y la semana la cumple según cómo se repartan los ejercicios.
 */
export function TargetEditor({ muscle, onChange, stepper = false }: Props) {
  const { t, muscle: muscleLabel } = useI18n();
  const label = muscleLabel(muscle.id);
  const [min, setMin] = useState(show(muscle.min));
  const [max, setMax] = useState(show(muscle.max));
  const minRef = useRef<HTMLInputElement>(null);
  const maxRef = useRef<HTMLInputElement>(null);

  const pMin = parse(min);
  const pMax = parse(max);
  const minBad = pMin === undefined || (pMin != null && pMax != null && pMax < pMin);
  const maxBad = pMax === undefined || (pMin != null && pMax != null && pMax < pMin);

  const commit = (nextMin: string, nextMax: string) => {
    const a = parse(nextMin);
    const b = parse(nextMax);
    if (a === undefined || b === undefined) return;
    if (a != null && b != null && b < a) return;
    onChange({ min: a, max: a == null ? null : b });
  };

  /** Al salir de un campo, lo que no se pudo guardar vuelve a la meta vigente. */
  const settle = () => {
    if (minBad || maxBad) {
      setMin(show(muscle.min));
      setMax(show(muscle.max));
    }
  };

  // Los botones parten de la meta vigente, no de lo que haya a medio escribir.
  const nextMin = (dir: 1 | -1) => stepMin(muscle.min, muscle.max, dir);
  const nextMax = (dir: 1 | -1) => stepMax(muscle.min, muscle.max, dir);
  const step = (kind: 'min' | 'max', dir: 1 | -1) => {
    const a = kind === 'min' ? nextMin(dir) : muscle.min;
    const b = kind === 'max' ? nextMax(dir) : a == null ? null : muscle.max;
    setMin(show(a));
    setMax(show(b));
    onChange({ min: a, max: b });
    roll(kind === 'min' ? minRef.current : maxRef.current, dir);
  };

  const field = (kind: 'min' | 'max') => {
    const isMin = kind === 'min';
    const value = isMin ? min : max;
    const disabled = !isMin && pMin == null;
    const input = (
      <input
        ref={isMin ? minRef : maxRef}
        inputMode="decimal"
        value={value}
        placeholder={isMin ? '—' : '∞'}
        disabled={disabled}
        aria-label={isMin ? t.minOf(label) : t.maxOf(label)}
        aria-invalid={isMin ? minBad : maxBad}
        onChange={(e) => {
          const v = e.target.value;
          if (isMin) setMin(v);
          else setMax(v);
          commit(isMin ? v : min, isMin ? max : v);
        }}
        onBlur={settle}
      />
    );
    if (!stepper) {
      return (
        <label className="tedit__f">
          <span>{isMin ? t.min : t.max}</span>
          {input}
        </label>
      );
    }
    const current = isMin ? muscle.min : muscle.max;
    const next = isMin ? nextMin : nextMax;
    return (
      <span className="tedit__f">
        <span aria-hidden="true">{isMin ? t.min : t.max}</span>
        <span className="tstep" data-disabled={disabled || undefined}>
          <button
            type="button"
            onClick={() => step(kind, -1)}
            disabled={disabled || next(-1) === current}
            aria-label={isMin ? t.minDown(label) : t.maxDown(label)}
          >
            <Minus size={12} strokeWidth={2.6} />
          </button>
          {input}
          <button
            type="button"
            onClick={() => step(kind, 1)}
            disabled={disabled || next(1) === current}
            aria-label={isMin ? t.minUp(label) : t.maxUp(label)}
          >
            <Plus size={12} strokeWidth={2.6} />
          </button>
        </span>
      </span>
    );
  };

  return (
    <span className={stepper ? 'tedit tedit--step' : 'tedit'}>
      {field('min')}
      {field('max')}
    </span>
  );
}
