import type { Plan, PlanItem, Session } from './types';

/**
 * Lo hecho y lo programado.
 * Una sesión se marca entera como hecha, o cada ejercicio por separado mientras se entrena. En una sesión
 * hecha, un ejercicio sin `done` se hizo completo y uno con `done` es una excepción (2 de 4, o 0 = no se hizo).
 * En una sesión sin marcar, un ejercicio con `done` ya se marcó (con esas series) y uno sin `done` sigue en plan.
 * Lo que faltó en un ejercicio marcado no cuenta en ningún lado hasta que se pasa a otra sesión.
 */

export const MAX_DONE = 20;

/** El ejercicio cuenta como hecho: su sesión está hecha o se marcó él solo. */
export const isMarked = (s: Session, i: PlanItem): boolean => !!s.done || i.done != null;

/** Series hechas de un ejercicio (0 si no está marcado). */
export const doneOf = (s: Session, i: PlanItem): number => (isMarked(s, i) ? i.done ?? i.sets : 0);

/** Lo que cuenta para el volumen: lo hecho si está marcado, lo programado si no. */
export const effectiveSets = (s: Session, i: PlanItem): number => (isMarked(s, i) ? i.done ?? i.sets : i.sets);

/** Series programadas que no se hicieron en un ejercicio marcado. */
export const missingOf = (s: Session, i: PlanItem): number => (isMarked(s, i) && !i.extra ? Math.max(0, i.sets - (i.done ?? i.sets)) : 0);

/** Sesión sin marcar en la que ya se marcó algún ejercicio: se está haciendo. */
export const inProgress = (s: Session): boolean => !s.done && s.items.some((i) => i.done != null);

export interface WeekProgress {
  /** Series hechas. */
  done: number;
  /** Lo que suma la semana: lo hecho más lo que sigue programado. */
  total: number;
  sessionsDone: number;
  sessions: number;
}

export function weekProgress(sessions: Session[]): WeekProgress {
  let done = 0;
  let total = 0;
  for (const s of sessions) {
    for (const i of s.items) {
      done += doneOf(s, i);
      total += effectiveSets(s, i);
    }
  }
  return { done, total, sessionsDone: sessions.filter((s) => s.done).length, sessions: sessions.length };
}

/** Qué pasa con cada ejercicio al registrar una sesión con lo que se hizo (p. ej. desde Lyfta). */
export type RegisterKind = 'completo' | 'parcial' | 'mas' | 'nada' | 'extra';
export interface RegisterRow {
  exerciseId: string;
  planned: number;
  done: number;
  kind: RegisterKind;
}

/**
 * Cruza lo programado de una sesión con lo hecho. Cada ejercicio hecho cubre el primero programado igual;
 * lo que no estaba programado entra como extra y lo programado que no aparece queda en 0.
 * Los extra de un registro anterior se descartan: el registro nuevo manda.
 */
export function registerRows(items: PlanItem[], doneList: { exerciseId: string; sets: number }[]): RegisterRow[] {
  const pool = new Map<string, number>();
  for (const d of doneList) if (d.sets > 0) pool.set(d.exerciseId, (pool.get(d.exerciseId) ?? 0) + d.sets);
  const rows: RegisterRow[] = [];
  for (const i of items) {
    if (i.extra) continue;
    const n = pool.get(i.exerciseId) ?? 0;
    pool.delete(i.exerciseId);
    const kind: RegisterKind = n === 0 ? 'nada' : n < i.sets ? 'parcial' : n > i.sets ? 'mas' : 'completo';
    rows.push({ exerciseId: i.exerciseId, planned: i.sets, done: n, kind });
  }
  for (const [exerciseId, n] of pool) rows.push({ exerciseId, planned: 0, done: n, kind: 'extra' });
  return rows;
}

/** La semana tipo: las sesiones como se planean, sin nada hecho. */
export interface WeekTemplate {
  version: 1;
  sessions: Session[];
}

/** Una sesión como se programa: sin lo hecho y sin los extra (se hicieron una vez, no son parte del plan). */
const planned = (s: Session): Session => ({
  id: s.id,
  name: s.name,
  day: s.day,
  items: s.items.filter((i) => !i.extra).map((i) => ({ uid: i.uid, exerciseId: i.exerciseId, sets: i.sets })),
});

export const toTemplate = (sessions: Session[]): WeekTemplate => ({ version: 1, sessions: sessions.map(planned) });

/** ¿Esta semana está organizada como la semana tipo? (mismas sesiones, ejercicios y series programadas; los extra no cuentan). */
export function sameAsTemplate(sessions: Session[], tpl: WeekTemplate): boolean {
  if (sessions.length !== tpl.sessions.length) return false;
  return sessions.every((s, k) => {
    const o = tpl.sessions[k];
    const items = s.items.filter((i) => !i.extra);
    if (s.name !== o.name || s.day !== o.day || items.length !== o.items.length) return false;
    return items.every((i, j) => i.exerciseId === o.items[j].exerciseId && i.sets === o.items[j].sets);
  });
}

/** Semana nueva: la semana tipo sin nada hecho, en las fechas dadas; las metas se quedan. */
export const startFromTemplate = (plan: Plan, tpl: WeekTemplate, weekStart = plan.weekStart): Plan => ({
  ...plan,
  weekStart,
  sessions: tpl.sessions.map(planned),
});

/** Una semana ya cerrada, tal como quedó: para el historial y su informe. */
export interface HistoryWeek {
  weekStart: string;
  sessions: Session[];
  targets: Plan['targets'];
  /** Las metas recomendadas que regían esa semana (si venía de la bienvenida). */
  recommended?: Plan['recommended'];
  summary: WeekSummary;
}

/** Semanas con todo el detalle (sesiones y ejercicios); las más viejas se quedan solo con su resumen. */
export const DETAILED_WEEKS = 52;
/** Semanas que se guardan en total (unos diez años): ninguna se borra antes. */
export const MAX_WEEKS = 520;

/**
 * Ordena el historial (la más reciente primero) y lo compacta: pasadas las 52 semanas, cada una conserva su
 * resumen (series y metas) pero ya no sus sesiones, que son lo que ocupa espacio. Así nunca se pierde una semana.
 */
export function compactHistory(history: HistoryWeek[]): HistoryWeek[] {
  return [...history]
    .sort((a, b) => (a.weekStart < b.weekStart ? 1 : -1))
    .slice(0, MAX_WEEKS)
    .map((h, i) => (i < DETAILED_WEEKS || h.sessions.length === 0 ? h : { weekStart: h.weekStart, sessions: [], targets: {}, summary: h.summary }));
}

/** Agrega una semana al historial (reemplaza la de la misma fecha), la más reciente primero. */
export function addToHistory(history: HistoryWeek[], week: HistoryWeek): HistoryWeek[] {
  return compactHistory([week, ...history.filter((h) => h.weekStart !== week.weekStart)]);
}

/**
 * Junta dos historiales (el de este navegador y el de una copia cargada) sin perder semanas. Si los dos tienen
 * la misma semana, se queda la versión con más series hechas; a igualdad, la que trae detalle.
 */
export function mergeHistory(mine: HistoryWeek[], other: HistoryWeek[]): HistoryWeek[] {
  const byWeek = new Map<string, HistoryWeek>();
  for (const h of [...mine, ...other]) {
    const prev = byWeek.get(h.weekStart);
    const better =
      !prev || h.summary.done > prev.summary.done || (h.summary.done === prev.summary.done && h.sessions.length > prev.sessions.length);
    if (better) byWeek.set(h.weekStart, h);
  }
  return compactHistory([...byWeek.values()]);
}

/** Resumen de una línea de la semana que termina. */
export interface WeekSummary {
  /** Metas mínimas cumplidas con lo hecho, de cuántas había. */
  met: number;
  targets: number;
  /** Series hechas y programadas en la semana. */
  done: number;
  planned: number;
}

export function plannedTotal(sessions: Session[]): number {
  return sessions.reduce((a, s) => a + s.items.reduce((b, i) => b + (i.extra ? 0 : i.sets), 0), 0);
}
