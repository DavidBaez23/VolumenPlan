import type { CSSProperties } from 'react';
import { DAYS } from '../data/defaultPlan';
import { useI18n } from '../i18n/I18n';
import { dayIndex } from '../lib/dates';
import { sessionCode } from '../lib/plan';
import type { Session } from '../lib/types';

/**
 * El día de una sesión, elegido de los siete de la semana (antes se escribía y podía quedar cualquier texto).
 * Los días que ya usa otra sesión dicen cuál ("Miércoles (S2)"). Cambiarlo reordena la semana: la sesión
 * pasa al lugar de su día.
 */
export function DaySelect({ session, index, sessions, className, onChange, readOnly = false }: {
  session: Session;
  index: number;
  sessions: Session[];
  className?: string;
  onChange: (day: string) => void;
  /** En una semana anterior: solo el nombre del día. */
  readOnly?: boolean;
}) {
  const { t, lang } = useI18n();
  const k = dayIndex(session.day);
  const names = DAYS[lang].slice(0, 7);
  const taken = new Map<number, string[]>();
  sessions.forEach((s, i) => {
    const d = s.id === session.id ? null : dayIndex(s.day);
    if (d != null) taken.set(d, [...(taken.get(d) ?? []), sessionCode(i)]);
  });
  const shown = k != null ? names[k] : session.day || t.newSessionDay;
  if (readOnly) return <span className={`${className ?? ''} is-static`}>{shown}</span>;
  return (
    <select
      className={className}
      value={k ?? 'none'}
      onChange={(e) => onChange(names[Number(e.target.value)])}
      aria-label={t.sessionDay(sessionCode(index))}
      // El ancho sigue al texto elegido (un select mide su opción más larga).
      style={{ '--day-ch': `${shown.length}` } as CSSProperties}
    >
      {k == null && (
        <option value="none" disabled>
          {shown}
        </option>
      )}
      {names.map((n, d) => (
        <option key={n} value={d}>
          {d !== k && taken.has(d) ? t.dayTaken(n, taken.get(d)!.join(', ')) : n}
        </option>
      ))}
    </select>
  );
}
