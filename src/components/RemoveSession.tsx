import { useEffect, useRef, useState, type Dispatch } from 'react';
import { useI18n } from '../i18n/I18n';
import { sessionColor } from '../lib/colors';
import { sessionCode, type PlanAction } from '../lib/plan';
import type { Plan } from '../lib/types';
import { sessionSets } from '../lib/volume';
import { Trash } from './Icons';

/**
 * Eliminar sesiones. Una sesión vacía se quita sin preguntar: no se pierde nada.
 * Si tiene ejercicios, primero una ventana modal con lo que se pierde; "Cancelar" tiene el foco.
 */
export function useRemoveSession(plan: Plan, dispatch: Dispatch<PlanAction>, onRemoved?: (removedIndex: number) => void) {
  const [pending, setPending] = useState<string | null>(null);
  const canRemove = plan.sessions.length > 1;

  const remove = (sessionId: string) => {
    const index = plan.sessions.findIndex((s) => s.id === sessionId);
    dispatch({ type: 'removeSession', sessionId });
    onRemoved?.(index);
  };

  const ask = (sessionId: string) => {
    if (!canRemove) return;
    const s = plan.sessions.find((x) => x.id === sessionId);
    if (!s) return;
    if (s.items.length === 0) remove(sessionId);
    else setPending(sessionId);
  };

  const dialog = pending ? (
    <ConfirmRemove
      plan={plan}
      sessionId={pending}
      onCancel={() => setPending(null)}
      onConfirm={() => {
        remove(pending);
        setPending(null);
      }}
    />
  ) : null;

  return { ask, dialog, canRemove };
}

function ConfirmRemove({ plan, sessionId, onCancel, onConfirm }: { plan: Plan; sessionId: string; onCancel: () => void; onConfirm: () => void }) {
  const { t } = useI18n();
  const ref = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const index = plan.sessions.findIndex((s) => s.id === sessionId);
  const s = plan.sessions[index];

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (!d.open) d.showModal();
    cancelRef.current?.focus();
    return () => {
      if (d.open) d.close();
    };
  }, []);

  if (!s) return null;
  const code = sessionCode(index);
  const color = sessionColor(index);
  const isLast = index === plan.sessions.length - 1;

  return (
    <dialog
      ref={ref}
      className="confirm"
      aria-labelledby="confirm-title"
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      onClick={(e) => {
        // Un clic en el fondo oscuro (fuera de la caja) cancela.
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="confirm__box">
        <div className="confirm__icon" aria-hidden="true">
          <Trash size={18} />
        </div>
        <h2 id="confirm-title">
          <span className="chip" style={{ background: color.fill, color: color.ink }}>{code}</span>
          {t.deleteTitle(code, s.name)}
        </h2>
        <p>{t.deleteBody(s.items.length, sessionSets(s))}</p>
        {!isLast && <p>{t.deleteRenumber}</p>}
        <div className="confirm__actions">
          <button ref={cancelRef} type="button" className="ghost-btn" onClick={onCancel}>
            {t.cancel}
          </button>
          <button type="button" className="danger-btn" onClick={onConfirm}>
            <Trash size={14} /> {t.deleteConfirm}
          </button>
        </div>
      </div>
    </dialog>
  );
}
