import { useI18n } from '../i18n/I18n';
import type { PlanItem } from '../lib/types';
import type { Session } from '../lib/types';
import { Alert, Check, Close, DoneMark, PartialMark, Plus } from './Icons';

/** Cómo quedó un ejercicio de una sesión hecha: icono y texto, nunca solo color. */
export function DoneState({ item, doneSets, missing }: { item: PlanItem; doneSets: number; missing: number }) {
  const { t } = useI18n();
  if (item.extra) {
    return (
      <span className="cstate cstate--extra">
        <Plus size={11} strokeWidth={2.8} /> {t.cardExtra}
      </span>
    );
  }
  if (doneSets === 0) {
    return (
      <span className="cstate cstate--none">
        <Close size={11} strokeWidth={2.8} /> {t.cardNotDone} ({t.cardDoneOf(0, item.sets)})
      </span>
    );
  }
  if (missing > 0) {
    return (
      <span className="cstate cstate--part">
        <Alert size={12} /> {t.cardDoneOf(doneSets, item.sets)}, {t.cardMissed(missing)}
      </span>
    );
  }
  return (
    <span className="cstate cstate--ok">
      <Check size={12} /> {doneSets === item.sets ? t.cardDoneFull : t.cardDoneOf(doneSets, item.sets)}
    </span>
  );
}

/**
 * Casilla de un ejercicio, en cualquier sesión: hecho (verde), en parte (ámbar) o vacía (no hecho en una sesión
 * hecha; todavía en plan en una sin marcar).
 */
export function ItemTick({ item, session, name, onToggle, className = '', readOnly = false }: { item: PlanItem; session: Session; name: string; onToggle: () => void; className?: string; readOnly?: boolean }) {
  const { t } = useI18n();
  if (item.extra) {
    return (
      <span className={`tick tick--extra ${className}`} title={t.cardExtra} aria-hidden="true">
        <DoneMark size={22} />
      </span>
    );
  }
  const done = session.done ? item.done ?? item.sets : item.done ?? 0;
  const state = done === 0 ? 'off' : done < item.sets ? 'part' : 'on';
  const label = state === 'on' ? t.tickOff(name) : t.tickOn(name);
  // En una semana anterior la casilla solo muestra cómo quedó.
  if (readOnly) {
    return (
      <span className={`tick tick--${state} tick--static ${className}`} aria-hidden="true">
        {state === 'part' ? <PartialMark size={22} /> : <DoneMark size={22} />}
      </span>
    );
  }
  return (
    <button
      type="button"
      className={`tick tick--${state} ${className}`}
      aria-pressed={state === 'on' ? true : state === 'part' ? 'mixed' : false}
      aria-label={label}
      title={label}
      onClick={onToggle}
    >
      {state === 'part' ? <PartialMark size={22} /> : <DoneMark size={22} />}
    </button>
  );
}

export type SessionMark = 'off' | 'on' | 'part';

/**
 * Estado de la casilla de una sesión: sin hacer, hecha o en parte (algo programado no se hizo, o una sesión
 * sin marcar con algún ejercicio ya marcado).
 */
export function sessionMark(s: Session): SessionMark {
  if (!s.done) return s.items.some((i) => i.done != null) ? 'part' : 'off';
  return s.items.some((i) => !i.extra && (i.done ?? i.sets) < i.sets) ? 'part' : 'on';
}
