import { useEffect, useId, useRef, type ReactNode } from 'react';
import { EXERCISE_BY_ID } from '../data/exercises';
import { IMAGES } from '../data/images';
import { useI18n } from '../i18n/I18n';
import { fichaHref } from '../lib/view';
import { ExerciseImage } from './ExerciseImage';
import { FichaBody, FichaTitle } from './FichaParts';
import { Close } from './Icons';

interface Props {
  exerciseId: string;
  onClose: () => void;
  onAdd?: () => void;
  /** Contenido propio de quien abre la ficha (en la biblioteca: el ejercicio en tu semana). */
  extra?: ReactNode;
  /**
   * Versión breve (Semana, buscador, Mapa): solo la animación y un botón a la ficha completa en Ejercicios.
   * Si el ejercicio no tiene animación, muestra la ficha completa.
   */
  brief?: boolean;
}

/** Ficha de un ejercicio: qué trabaja, con qué equipo y cómo se hace. Se abre como diálogo modal. */
export default function ExerciseFicha({ exerciseId, onClose, onAdd, extra, brief }: Props) {
  const { t, ex: exLabel } = useI18n();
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
  const short = brief && !!IMAGES[exerciseId];
  const openFull = () => {
    close();
    window.location.hash = fichaHref(exerciseId);
  };

  return (
    <dialog
      ref={ref}
      className={`ficha${short ? ' ficha--brief' : ''}`}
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

      {short ? (
        <div className="ficha__brief">
          <ExerciseImage key={exerciseId} exerciseId={exerciseId} name={exLabel(ex)} />
        </div>
      ) : (
        <FichaBody exerciseId={exerciseId} extra={extra} />
      )}

      {(onAdd || short) && (
        <div className="ficha__foot">
          {short ? (
            <button type="button" className="ghost-btn" onClick={openFull}>{t.fichaFull}</button>
          ) : (
            <button type="button" className="ghost-btn" onClick={close}>{t.close}</button>
          )}
          {onAdd && (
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
          )}
        </div>
      )}
    </dialog>
  );
}
