import type { MouseEventHandler, ReactNode } from 'react';
import { sessionColor } from '../lib/colors';
import { sessionCode } from '../lib/plan';
import { fmt, isCustomTarget, statusOf, targetLabel, type MuscleVolume } from '../lib/volume';
import { useI18n } from '../i18n/I18n';
import { Alert, ArrowUp, Check } from './Icons';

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
  const { muscle: m, total, parts } = mv;
  const status = statusOf(m, total, lang);
  const Tag = as;
  const statusClass = highlight.note ? 'is-note' : status.kind === 'falta' ? 'is-falta' : '';
  const className = ['mrow', highlight.active && 'is-active', highlight.dim && 'is-dim', as === 'button' && 'mrow--button']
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
      <span className="mrow__bar">
        {m.min != null && m.max != null && (
          <span className="mrow__band" style={{ left: pct(m.min, scale), width: pct(m.max - m.min, scale) }} />
        )}
        <span className="mrow__fill">
          {parts.map((p) => (
            <span
              key={`${p.uid}-${m.id}`}
              className="seg"
              title={`${sessionCode(p.sessionIndex)} · ${ex(p.exerciseId)}: ${fmt(p.value)} (${p.sets} × ${Math.round(p.credit * 100)}%)`}
              style={{
                width: pct(p.value, scale),
                background: sessionColor(p.sessionIndex).fill,
                opacity: highlight.focusUid ? (p.uid === highlight.focusUid ? 1 : 0.25) : 1,
              }}
              onMouseEnter={partEnter(p.uid)}
              onMouseLeave={onPartLeave}
            />
          ))}
        </span>
        {m.min != null && <span className="mrow__min" style={{ left: pct(m.min, scale) }} />}
      </span>
      {editor ?? (
      <span className="mrow__val">
        <span className="mrow__num">
          {fmt(total)}
          {m.min != null && (
            <span className={isCustomTarget(m) ? 'mrow__target is-custom' : 'mrow__target'} title={isCustomTarget(m) ? t.customTarget : undefined}>
              {' '}{targetLabel(m)}
            </span>
          )}
        </span>
        <span className="mrow__status">
          {!highlight.note && status.kind === 'falta' && <Alert size={12} className="ico-falta" />}
          {!highlight.note && status.kind === 'zona' && <Check size={12} className="ico-zona" />}
          {!highlight.note && status.kind === 'pasa' && <ArrowUp size={12} className="ico-pasa" />}
          <span className={statusClass}>{highlight.note ?? status.label}</span>
        </span>
      </span>
      )}
    </Tag>
  );
}
