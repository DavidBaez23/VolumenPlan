import { useEffect, useRef, useState, type Dispatch } from 'react';
import { DAYS } from '../data/defaultPlan';
import { useI18n } from '../i18n/I18n';
import { sessionColor } from '../lib/colors';
import { dayIndex, sessionDate, shortDate } from '../lib/dates';
import { sessionCode, type PlanAction } from '../lib/plan';
import type { Plan } from '../lib/types';
import { useSortable } from '../lib/useSortable';
import { sessionSets } from '../lib/volume';
import { Grip, Lock } from './Icons';

/** Botón y ventana para reordenar; cada vista pone el botón donde le queda bien. */
export function useReorder(plan: Plan, dispatch: Dispatch<PlanAction>, variant: 'desktop' | 'phone') {
  const [open, setOpen] = useState(false);
  const pending = plan.sessions.filter((s) => !s.done).length;
  const dialog = open ? <ReorderDialog plan={plan} dispatch={dispatch} variant={variant} onClose={() => setOpen(false)} /> : null;
  return { open: () => setOpen(true), can: pending >= 2, dialog };
}

/**
 * Reordenar la semana sin tocar los días de entrenamiento: a la izquierda, los días fijos; a la derecha, las
 * sesiones pendientes, que se arrastran (o se mueven con las flechas desde el asa). Al aplicar, cada sesión toma
 * el día de su fila. Las hechas quedan donde están: su día es el día en que se hicieron.
 */
function ReorderDialog({ plan, dispatch, variant, onClose }: { plan: Plan; dispatch: Dispatch<PlanAction>; variant: 'desktop' | 'phone'; onClose: () => void }) {
  const { t, lang } = useI18n();
  const ref = useRef<HTMLDialogElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const pending = plan.sessions.filter((s) => !s.done);
  const done = plan.sessions.map((s, i) => ({ s, i })).filter((x) => x.s.done);
  const [order, setOrder] = useState(() => pending.map((s) => s.id));
  const slots = pending.map((s) => s.day);
  const changed = order.some((id, k) => id !== pending[k]?.id);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    return () => {
      if (d?.open) d.close();
    };
  }, []);

  const sortable = useSortable(listRef, order, (uid, beforeUid) =>
    setOrder((o) => {
      const rest = o.filter((x) => x !== uid);
      const at = beforeUid ? rest.indexOf(beforeUid) : rest.length;
      rest.splice(at < 0 ? rest.length : at, 0, uid);
      return rest;
    }),
  );

  const dayName = (day: string) => {
    const k = dayIndex(day);
    return k != null ? DAYS[lang][k] : day || t.newSessionDay;
  };
  const dayWithDate = (day: string) => {
    const date = plan.weekStart ? sessionDate(plan.weekStart, day) : null;
    return { name: dayName(day), date: date ? shortDate(date, lang) : '' };
  };

  return (
    <dialog
      ref={ref}
      className={`confirm reorder reorder--${variant}`}
      aria-labelledby="reorder-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="confirm__box">
        <h2 id="reorder-title">{t.reorderSessions}</h2>
        <p>{pending.length >= 2 ? t.reorderLead : t.reorderNeedTwo}</p>

        <div className="reorder__grid">
          <ol className="reorder__days" aria-hidden="true">
            {slots.map((day, k) => {
              const d = dayWithDate(day);
              return (
                <li key={k}>
                  <strong>{d.name}</strong>
                  {d.date && <span>{d.date}</span>}
                </li>
              );
            })}
          </ol>
          <ol className="reorder__list" ref={listRef}>
            {order.map((id, k) => {
              const s = plan.sessions.find((x) => x.id === id)!;
              const i = plan.sessions.indexOf(s);
              const c = sessionColor(i);
              const moved = s.day !== slots[k];
              const code = sessionCode(i);
              return (
                <li
                  key={id}
                  data-uid={id}
                  className={`reorder__item${sortable.draggingUid === id ? ' is-dragging' : ''}${moved ? ' is-moved' : ''}`}
                  style={sortable.itemStyle(id)}
                >
                  <button
                    type="button"
                    className="reorder__grip"
                    data-grip={id}
                    aria-label={t.reorderGrip(code, s.name, dayName(slots[k]))}
                    title={t.reorder}
                    {...sortable.handleProps(id)}
                  >
                    <Grip size={18} />
                  </button>
                  <span className="chip" style={{ background: c.fill, color: c.ink }}>{code}</span>
                  <span className="reorder__text">
                    <strong>{s.name}</strong>
                    <span>
                      {t.nSets(sessionSets(s))}
                      {moved && <>, {t.reorderBefore(dayName(s.day))}</>}
                    </span>
                  </span>
                </li>
              );
            })}
          </ol>
        </div>

        {done.length > 0 && (
          <p className="reorder__done">
            <Lock size={13} />
            {t.reorderDone(done.map(({ s, i }) => `${sessionCode(i)} ${s.name} (${dayName(s.day).toLowerCase()})`).join(', '))}
          </p>
        )}

        <div className="confirm__actions">
          <button type="button" className="ghost-btn" onClick={onClose}>
            {t.cancel}
          </button>
          <button
            type="button"
            className="primary-btn"
            disabled={!changed}
            onClick={() => {
              dispatch({ type: 'reorderSessions', order });
              onClose();
            }}
          >
            {t.reorderApply}
          </button>
        </div>
      </div>
    </dialog>
  );
}
