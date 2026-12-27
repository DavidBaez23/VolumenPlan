import { useEffect, useId, useRef, type ReactNode } from 'react';
import { EXERCISE_BY_ID } from '../data/exercises';
import { useI18n } from '../i18n/I18n';
import { FichaBody, FichaTitle } from './FichaParts';
import { Close } from './Icons';

interface Props {
  exerciseId: string;
  onClose: () => void;
  onAdd?: () => void;
  /** Contenido propio de quien abre la ficha (en la biblioteca: el ejercicio en tu semana). */
  extra?: ReactNode;
}

/** Ficha de un ejercicio: qué trabaja, con qué equipo y cómo se hace. Se abre como diálogo modal. */
export default function ExerciseFicha({ exerciseId, onClose, onAdd, extra }: Props) {
  const { t } = useI18n();
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const ex = EXERCISE_BY_ID[exerciseId];

  // Al desmontarse, el diálogo sale del DOM y con eso deja de ser modal: no hace falta cerrarlo a mano.
  // Cerrarlo en la limpieza dispararía onClose cuando React monta el efecto dos veces (modo estricto).
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);

  if (!ex) return null;
  const close = () => ref.current?.close();

  return (
    <dialog
      ref={ref}
      className="ficha"
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => {
        // Clic en el fondo (fuera de la caja): cierra.
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="ficha__head">
        <FichaTitle ex={ex} titleId={titleId} />
        <button type="button" className="icon-btn" onClick={close} aria-label={t.close}>
          <Close size={18} />
        </button>
      </div>

      <FichaBody exerciseId={exerciseId} extra={extra} />

      {onAdd && (
        <div className="ficha__foot">
          <button type="button" className="ghost-btn" onClick={close}>{t.close}</button>
          <button
            type="button"
            className="primary-btn primary-btn--lg"
            onClick={() => {
              onAdd();
              close();
            }}
          >
            {t.fichaAdd}
          </button>
        </div>
      )}
    </dialog>
  );
}
