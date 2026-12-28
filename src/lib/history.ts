import { addDays, mondayOf, parseIso } from './dates';
import { sortByDay } from './plan';
import type { Session } from './types';
import { doneOf, type HistoryWeek } from './week';

/** Sesiones que puede tener una semana del historial: dos rutinas de hasta 7 si se cambió de rutina a mitad de semana. */
export const HISTORY_SESSIONS = 14;

/**
 * Si a mitad de semana se crea otra rutina, lo hecho con la anterior no se pierde: sus sesiones con algo hecho se
 * juntan con las de la rutina nueva, en el orden de la semana. Las que no se tocaron se dejan fuera.
 */
export function joinSessions(earlier: Session[], later: Session[]): Session[] {
  const taken = new Set(later.map((s) => s.id));
  const room = Math.max(0, HISTORY_SESSIONS - later.length);
  const kept = earlier
    .filter((s) => s.items.some((i) => doneOf(s, i) > 0))
    .slice(0, room)
    .map((s) => {
      let id = s.id;
      for (let n = 2; taken.has(id); n++) id = `${s.id}-${n}`;
      taken.add(id);
      return id === s.id ? s : { ...s, id };
    });
  return sortByDay([...kept, ...later]);
}

/** Semanas anteriores que se pueden abrir en el tablero (las que aún tienen sus sesiones), la más reciente primero. */
export function viewableWeeks(history: HistoryWeek[], current: string): HistoryWeek[] {
  return history.filter((h) => h.weekStart < current && h.sessions.length > 0);
}

export interface WeekSteps {
  /** Lunes de la semana anterior que se puede ver; null si no hay. */
  older: string | null;
  /** Lunes de la semana siguiente; null para volver a esta semana. */
  newer: string | null;
  /** Hay una semana siguiente (no se está ya en esta semana). */
  canNewer: boolean;
}

/** A dónde llevan las flechas desde la semana que se ve (null: esta semana). */
export function weekSteps(viewable: HistoryWeek[], viewing: string | null): WeekSteps {
  if (!viewing) return { older: viewable[0]?.weekStart ?? null, newer: null, canNewer: false };
  const i = viewable.findIndex((h) => h.weekStart === viewing);
  if (i < 0) return { older: viewable[0]?.weekStart ?? null, newer: null, canNewer: true };
  return { older: viewable[i + 1]?.weekStart ?? null, newer: i > 0 ? viewable[i - 1].weekStart : null, canNewer: true };
}

/** Cuántas semanas atrás queda la semana del lunes dado, contando desde la de hoy (1 = la pasada). */
export function weeksAgo(weekStart: string, now = new Date()): number {
  const ms = parseIso(mondayOf(now)).getTime() - parseIso(weekStart).getTime();
  return Math.max(0, Math.round(ms / (7 * 86_400_000)));
}

export interface ChartWeek {
  weekStart: string;
  /** Series hechas; null si esa semana no tiene registro. */
  done: number | null;
  planned: number | null;
  /** La semana en curso: aún puede crecer. */
  current: boolean;
}

/** Las últimas `count` semanas del calendario hasta esta, con lo hecho en cada una (las que faltan, vacías). */
export function chartWeeks(history: HistoryWeek[], current: { weekStart: string; done: number; planned: number }, count = 12): ChartWeek[] {
  const byWeek = new Map(history.map((h) => [h.weekStart, h]));
  const out: ChartWeek[] = [];
  for (let k = count - 1; k >= 0; k--) {
    const ws = addDays(current.weekStart, -7 * k);
    if (k === 0) {
      out.push({ weekStart: ws, done: current.done, planned: current.planned, current: true });
      continue;
    }
    const h = byWeek.get(ws);
    out.push({ weekStart: ws, done: h ? h.summary.done : null, planned: h ? h.summary.planned : null, current: false });
  }
  return out;
}

/** Hace cuánto se guardó la última copia, en días enteros; null si nunca. */
export function daysSince(iso: string | null, now = new Date()): number | null {
  if (!iso) return null;
  const then = new Date(iso);
  if (Number.isNaN(then.getTime())) return null;
  const a = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const b = Date.UTC(then.getFullYear(), then.getMonth(), then.getDate());
  return Math.max(0, Math.round((a - b) / 86_400_000));
}

/** La copia del plan ya es vieja (o no hay): pasaron más de 4 semanas. */
export const backupIsOld = (iso: string | null, now = new Date()) => {
  const d = daysSince(iso, now);
  return d == null || d > 28;
};

/** Lo que necesita la barra de la semana para moverse entre semanas. */
export interface WeekNav {
  /** Lunes de la semana anterior que se está viendo; null en esta semana. */
  viewing: string | null;
  steps: WeekSteps;
  /** Abre una semana anterior por su lunes; null vuelve a esta semana. */
  go: (weekStart: string | null) => void;
  /** Abre "Tus semanas". */
  openWeeks: () => void;
}
