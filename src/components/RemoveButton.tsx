import { useI18n } from '../i18n/I18n';
import { Close } from './Icons';

/**
 * Botón para quitar un ejercicio. Va en la esquina izquierda de la tarjeta, lejos de las flechas de series; al
 * pasar el cursor el círculo se llena de rojo para que se note que ese botón borra.
 */
export function RemoveButton({ name, onRemove }: { name: string; onRemove: () => void }) {
  const { t } = useI18n();
  return (
    <button type="button" className="card__remove" onClick={onRemove} aria-label={t.removeName(name)} title={t.removeExercise}>
      <Close size={12} />
    </button>
  );
}
