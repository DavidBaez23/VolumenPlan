import type { MouseEventHandler, ReactNode } from 'react';
import { sessionColor } from '../lib/colors';
import { useCore } from '../lib/CoreContext';
import { sessionCode } from '../lib/plan';
import { fmt, freqLow, isCustomTarget, targetLabel, weekStatus, type MuscleVolume } from '../lib/volume';
import { useI18n } from '../i18n/I18n';
import { Alert, ArrowUp, Check, Clock } from './Icons';

export interface RowHighlight {
  /** Atenúa la fila entera (el ejercicio señalado no le aporta). */
  dim?: boolean;
  /** Resalta solo la parte de este ejercicio y atenúa el resto de la barra. */
  focusUid?: string | null;
  /** Texto que reemplaza al estado, en negrita (p. ej. "+4 de este"). */
  note?: string;
  /** La fila es la señalada o la abierta. */
  active?: boolean;
}

interface Props {
  mv: MuscleVolume;
  scale: number;
  highlight?: RowHighlight;
  as?: 'div' | 'button';
  expanded?: boolean;
  onClick?: () => void;
  onEnter?: () => void;
  onLeave?: () => void;
  onPartEnter?: (uid: string) => void;
  onPartLeave?: () => void;
  /** Reemplaza el valor y el estado (p. ej. el editor de metas). */
  editor?: ReactNode;
}

const pct = (v: number, scale: number) => `${(v / scale) * 100}%`;

export function MuscleRow({ mv, scale, highlight = {}, as = 'div', expanded, onClick, onEnter, onLeave, onPartEnter, onPartLeave, editor }: Props) {
  const { lang, t, ex, muscle } = useI18n();
  const { mode } = useCore();
  const { muscle: m, done, parts } = mv;
  const status = weekStatus(mv, lang);
  // Lo hecho primero, sólido; lo que sigue en plan después, rayado: la barra se lee como un avance.
  const ordered = [...parts].sort((a, b) => Number(b.done) - Number(a.done) || a.sessionIndex - b.sessionIndex);
  const Tag = as;
  const statusClass = highlight.note ? 'is-note' : status.kind === 'falta' ? 'is-falta' : '';
  const className = ['mrow', highlight.active && 'is-active', highlight.dim && 'is-dim', as === 'button' && 'mrow--button', editor && 'is-editing']
    .filter(Boolean)
    .join(' ');

  const partEnter = (uid: string): MouseEventHandler => () => onPartEnter?.(uid);

  return (
    <Tag
      className={className}
      onClick={onClick}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      {...(as === 'button' ? { type: 'button' as const, 'aria-expanded': expanded } : {})}
    >
      <span className="mrow__name">{muscle(m.id)}</span>
      <span className="mrow__mid">
      <span className="mrow__bar">
        {m.min != null && m.max != null && (
          <span className="mrow__band" style={{ left: pct(m.min, scale), width: pct(m.max - m.min, scale) }} />
        )}
        <span className="mrow__fill">
          {ordered.map((p) => (
            <span
              key={`${p.uid}-${m.id}`}
              className={p.done ? 'seg' : 'seg seg--plan'}
              title={`${sessionCode(p.sessionIndex)} ${ex(p.exerciseId)}: ${fmt(p.value)} (${p.sets} × ${Math.round(p.credit * 100)}%), ${(p.done ? t.legendDone : t.legendPlan).toLowerCase()}`}
              style={{
                width: pct(p.value, scale),
                // backgroundColor, no background: el rayado de lo que sigue en plan va en background-image.
                backgroundColor: sessionColor(p.sessionIndex).fill,
                opacity: highlight.focusUid ? (p.uid === highlight.focusUid ? 1 : 0.25) : 1,
              }}
              onMouseEnter={partEnter(p.uid)}
              onMouseLeave={onPartLeave}
            />
          ))}
        </span>
        {m.min != null && <span className="mrow__min" style={{ left: pct(m.min, scale) }} />}
      </span>
      {!editor && <FreqLine mv={mv} />}
      </span>
      {editor ?? (
      <span className="mrow__val">
        <span className="mrow__num">
          {fmt(done)}
          {m.min != null && (
            <span className={isCustomTarget(m, mode) ? 'mrow__target is-custom' : 'mrow__target'} title={isCustomTarget(m, mode) ? t.customTarget : undefined}>
              {' '}{targetLabel(m)}
            </span>
          )}
        </span>
        <span className="mrow__status">
          {!highlight.note && status.kind === 'falta' && <Alert size={12} className="ico-falta" />}
          {!highlight.note && status.kind === 'zona' && <Check size={12} className="ico-zona" />}
          {!highlight.note && status.kind === 'pasa' && <ArrowUp size={12} className="ico-pasa" />}
          {!highlight.note && status.kind === 'plan' && <Clock size={12} className="ico-plan" />}
          <span className={statusClass}>{highlight.note ?? status.label}</span>
        </span>
      </span>
      )}
    </Tag>
  );
}

/**
 * Un punto por sesión: lleno si la sesión cuenta para la frecuencia, aro si aporta sin llegar, gris si no aporta.
 * Al lado, cuántas sesiones cuentan y la meta; por debajo de la meta lleva icono, no solo color.
 */
function FreqLine({ mv }: { mv: MuscleVolume }) {
  const { t } = useI18n();
  const { freq, muscle: m } = mv;
  const low = freqLow(mv);
  const codes = freq.sessions.filter((s) => s.state === 'cuenta' && s.done).map((s) => sessionCode(s.index)).join(', ');
  const more = freq.count - freq.countDone;
  const summary = t.freqSummary(freq.countDone, m.freq, codes) + (more > 0 ? t.freqPlanned(more) : '');
  return (
    <span className={`mrow__freq${low ? ' is-low' : ''}`} role="img" aria-label={summary} title={summary}>
      <span className="fdots" aria-hidden="true">
        {freq.sessions.map((s) => {
          const color = sessionColor(s.index).fill;
          const code = sessionCode(s.index);
          const base = s.state === 'cuenta' ? t.dotCounts(code, fmt(s.counted)) : s.state === 'aporta' ? t.dotAdds(code, fmt(s.total)) : t.dotNone(code);
          const title = s.done || s.state === 'nada' ? base : t.dotPlan(base);
          return (
            <span
              key={s.index}
              className={`fdot fdot--${s.state}${s.done || s.state === 'nada' ? '' : ' is-plan'}`}
              style={s.state === 'cuenta' ? { background: color } : s.state === 'aporta' ? { borderColor: color } : undefined}
              title={title}
            />
          );
        })}
      </span>
      <span className="mrow__freqn" aria-hidden="true">
        {low && <Alert size={11} className="ico-falta" />}
        {freq.countDone}×{m.freq != null && <span className="mrow__freqt"> / {m.freq}</span>}
      </span>
    </span>
  );
}
