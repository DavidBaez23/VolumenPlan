import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useI18n } from '../i18n/I18n';
import { Close } from './Icons';

/** Lo que hay que sostener el botón para quitar el ejercicio. */
export const HOLD_MS = 600;

/**
 * Quitar un ejercicio manteniendo presionada la X: mientras se sostiene, el círculo se llena de rojo y al
 * completarse se quita. Un clic corto no borra (solo recuerda que hay que mantenerlo), así no se pierde un
 * ejercicio por error al ir a subir las series. Con teclado: mantener Enter o Espacio. Un lector de pantalla que
 * activa el botón sin teclado ni puntero lo quita directamente.
 */
export function HoldRemove({ name, onRemove }: { name: string; onRemove: () => void }) {
  const { t } = useI18n();
  const [holding, setHolding] = useState(false);
  const [hint, setHint] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const hintTimer = useRef<number | undefined>(undefined);
  const viaKeyOrPointer = useRef(false);

  useEffect(() => () => {
    window.clearTimeout(timer.current);
    window.clearTimeout(hintTimer.current);
  }, []);

  const start = () => {
    viaKeyOrPointer.current = true;
    setHint(false);
    setHolding(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setHolding(false);
      onRemove();
    }, HOLD_MS);
  };
  const cancel = () => {
    if (!holding) return;
    window.clearTimeout(timer.current);
    setHolding(false);
    setHint(true);
    window.clearTimeout(hintTimer.current);
    hintTimer.current = window.setTimeout(() => setHint(false), 1600);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
      e.preventDefault();
      start();
    }
  };
  const onKeyUp = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') cancel();
  };

  return (
    <button
      type="button"
      className={`card__remove${holding ? ' is-holding' : ''}`}
      aria-label={`${t.removeName(name)}. ${t.holdToRemove}`}
      title={t.holdToRemove}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.stopPropagation();
        start();
      }}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onKeyDown={onKeyDown}
      onKeyUp={onKeyUp}
      onBlur={cancel}
      onDragStart={(e) => e.preventDefault()}
      onClick={() => {
        // Activación sin teclado ni puntero (lector de pantalla): quita directamente.
        if (!viaKeyOrPointer.current) onRemove();
        viaKeyOrPointer.current = false;
      }}
      style={{ ['--hold' as string]: `${HOLD_MS}ms` }}
    >
      <Close size={12} />
      {hint && <span className="card__holdhint" role="status">{t.holdToRemove}</span>}
    </button>
  );
}
