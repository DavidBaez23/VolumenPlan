import { useI18n } from '../i18n/I18n';
import { sessionColor } from '../lib/colors';
import { sessionCode } from '../lib/plan';
import type { Plan, PlanItem } from '../lib/types';

/** "También en S3": el mismo ejercicio está en otras sesiones de la semana (por ejemplo, tras duplicarlo). */
export function AlsoIn({ plan, item }: { plan: Plan; item: PlanItem }) {
  const { t } = useI18n();
  const others = plan.sessions
    .map((s, i) => ({ s, i }))
    .filter(({ s }) => !s.items.some((x) => x.uid === item.uid) && s.items.some((x) => x.exerciseId === item.exerciseId));
  if (others.length === 0) return null;
  return (
    <span className="also">
      {t.alsoIn}
      {others.map(({ s, i }) => (
        <span key={s.id} className="also__chip" style={{ background: sessionColor(i).fill, color: sessionColor(i).ink }} title={`${sessionCode(i)} ${s.name}`}>
          {sessionCode(i)}
        </span>
      ))}
    </span>
  );
}
