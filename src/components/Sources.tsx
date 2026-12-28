import type { MuscleId } from '../data/muscles';
import { useI18n } from '../i18n/I18n';
import { sessionColor } from '../lib/colors';
import { sessionCode } from '../lib/plan';
import { fmt, type Contribution } from '../lib/volume';
import { Clock } from './Icons';

/** De dónde sale el volumen de un grupo: sesión, ejercicio, cuenta y aporte. */
export function Sources({ muscle: id, parts, empty, onOpen, markPlan = false }: {
  muscle: MuscleId;
  parts: Contribution[];
  /** Marca lo que sigue en plan (sesiones sin hacer): chip rayado y reloj, como en la barra. */
  markPlan?: boolean;
  /** Texto cuando no hay aportes (por defecto, que ningún ejercicio de la semana suma). */
  empty?: string;
  /** Con esto, el nombre del ejercicio abre su ficha. */
  onOpen?: (exerciseId: string) => void;
}) {
  const { t, ex, muscle, lang } = useI18n();
  if (parts.length === 0) {
    return <div className="sources"><p>{empty ?? t.noContrib(muscle(id))}</p></div>;
  }
  return (
    <div className="sources">
      {parts.map((p) => {
        const c = sessionColor(p.sessionIndex);
        const name = ex(p.exerciseId);
        const planned = markPlan && !p.done;
        return (
          <div key={`${p.uid}-${id}`} className={planned ? 'sources__row is-plan' : 'sources__row'}>
            <span className="chip" style={{ backgroundColor: c.fill, color: c.ink }}>{sessionCode(p.sessionIndex)}</span>
            {onOpen ? (
              <button type="button" className="sources__name sources__open" lang={lang} onClick={() => onOpen(p.exerciseId)} aria-label={t.openExercise(name)}>
                {name}
              </button>
            ) : (
              <span className="sources__name" lang={lang}>{name}</span>
            )}
            <span className="sources__calc">{p.credit < 1 ? `${p.sets} × ${Math.round(p.credit * 100)}%` : t.nSets(p.sets)}</span>
            <span className="sources__val" title={planned ? t.legendPlan : undefined}>
              {planned && (
                <>
                  <Clock size={12} className="ico-plan" />
                  <span className="sr-only">{t.legendPlan}</span>
                </>
              )}
              +{fmt(p.value)}
            </span>
          </div>
        );
      })}
    </div>
  );
}
