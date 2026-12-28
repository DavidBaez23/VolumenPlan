import { EXERCISE_BY_ID } from '../data/exercises';
import type { MuscleGroup, MuscleId } from '../data/muscles';
import { exerciseName, groupName, muscleName } from '../i18n/names';
import type { Lang } from '../i18n/strings';
import { musclesFor, type CoreMode } from './core';
import type { CustomCredits } from './credits';
import { addDays, dayIndex, dayShort, todayIso, weekRangeLong, weekWhen } from './dates';
import type { Plan, Session } from './types';
import { computeVolume } from './volume';
import { doneOf, isMarked, missingOf } from './week';
import { mapFills, mapRows, type MapFills } from './weekMap';

/** Lo que muestra el informe de una semana: todo calculado sobre lo hecho, no sobre lo programado. */

export type ReportState = 'on' | 'part' | 'off';
export type ReportStatus = 'zona' | 'falta' | 'pasa' | 'sin';

export interface ReportSession {
  index: number;
  name: string;
  /** "Lun 28" si su día es un día de la semana. */
  date: string | null;
  state: ReportState;
  /** Sin hacer, pero su día aún no llega (semana en curso). */
  upcoming: boolean;
  done: number;
  planned: number;
  /** `marked`: cuenta como hecho (sesión hecha o el ejercicio marcado); lo demás sigue por hacer. */
  items: { name: string; planned: number; done: number; extra: boolean; marked: boolean }[];
}

export interface ReportMuscle {
  id: MuscleId;
  name: string;
  group: MuscleGroup;
  groupName: string;
  done: number;
  /** Lo que sigue programado en sesiones sin hacer (solo en una semana en curso). */
  pending: number;
  min: number | null;
  max: number | null;
  status: ReportStatus;
  gap: number;
}

export interface Report {
  weekStart: string;
  name: string;
  range: string;
  /** La semana no ha terminado y quedan sesiones sin hacer. */
  inProgress: boolean;
  kpi: { sessions: [number, number]; sets: [number, number]; targets: [number, number]; freq: [number, number] };
  days: { label: string; sessions: ReportSession[] }[];
  undated: ReportSession[];
  sessions: ReportSession[];
  muscles: ReportMuscle[];
  scale: number;
  fills: MapFills;
  short: ReportMuscle[];
  missed: { index: number; name: string; done: number; planned: number }[];
  notDone: ReportSession[];
}

const EPS = 0.05;

function sessionState(s: Session): ReportState {
  // Una sesión sin marcar con algún ejercicio marcado va "en parte", como en la Semana.
  if (!s.done) return s.items.some((i) => i.done != null) ? 'part' : 'off';
  return s.items.some((i) => !i.extra && (i.done ?? i.sets) < i.sets) ? 'part' : 'on';
}

export interface ReportInput {
  weekStart: string;
  sessions: Session[];
  targets: Plan['targets'];
  mode: CoreMode;
  custom: CustomCredits;
  /** Metas recomendadas de la persona (si pasó por la bienvenida). */
  recommended?: Plan['recommended'];
  /** Nombre de la persona, para el título ("La semana de David"). */
  name?: string;
}

export function buildReport({ weekStart, sessions, targets, mode, custom, recommended, name }: ReportInput, lang: Lang, now = new Date()): Report {
  const volume = computeVolume(sessions, targets, mode, custom, recommended);
  const visible = musclesFor(mode);
  const ids = visible.map((m) => m.id);

  const past = weekWhen(weekStart, now) === 'past';
  const today = todayIso(now);
  const rs: ReportSession[] = sessions.map((s, index) => {
    const k = dayIndex(s.day);
    const iso = k == null ? null : addDays(weekStart, k);
    return {
      index,
      name: s.name,
      date: iso == null ? null : dayShort(iso, lang),
      state: sessionState(s),
      upcoming: !s.done && !past && (iso == null || iso >= today),
      done: s.items.reduce((a, i) => a + doneOf(s, i), 0),
      planned: s.items.reduce((a, i) => a + (i.extra ? 0 : i.sets), 0),
      items: s.items.map((i) => ({
        name: EXERCISE_BY_ID[i.exerciseId] ? exerciseName(EXERCISE_BY_ID[i.exerciseId], lang) : i.exerciseId,
        planned: i.extra ? 0 : i.sets,
        done: doneOf(s, i),
        extra: !!i.extra,
        marked: isMarked(s, i),
      })),
    };
  });

  const days = Array.from({ length: 7 }, (_, k) => ({
    label: dayShort(addDays(weekStart, k), lang),
    sessions: rs.filter((r) => dayIndex(sessions[r.index].day) === k),
  }));

  const muscles: ReportMuscle[] = visible.map((m0) => {
    const mv = volume[m0.id];
    const m = mv.muscle;
    let status: ReportStatus = 'sin';
    let gap = 0;
    if (m.min != null) {
      if (m.max != null && mv.done > m.max + EPS) status = 'pasa';
      else if (mv.done >= m.min - EPS) status = 'zona';
      else {
        status = 'falta';
        gap = m.min - mv.done;
      }
    }
    // En una semana que ya pasó, lo que quedó programado no se hizo: no se dibuja como pendiente.
    return { id: m.id, name: muscleName(m.id, lang), group: m.group, groupName: groupName(m.group, lang), done: mv.done, pending: past ? 0 : mv.pending, min: m.min, max: m.max, status, gap };
  });

  const withMin = muscles.filter((m) => m.min != null);
  const withFreq = visible.filter((m) => volume[m.id].muscle.freq != null);
  // El mapa del informe cuenta lo hecho, igual que la pestaña Mapa en su modo por defecto.
  const doneRows = mapRows(volume, ids, null, 'hecho');

  const scale = Math.max(12, ...muscles.map((m) => m.done + m.pending + 1), ...muscles.map((m) => (m.max ?? m.min ?? 0) + 1));

  return {
    weekStart,
    name: name ?? '',
    range: weekRangeLong(weekStart, lang),
    inProgress: !past && sessions.some((s) => !s.done),
    kpi: {
      sessions: [sessions.filter((s) => s.done).length, sessions.length],
      sets: [rs.reduce((a, r) => a + r.done, 0), rs.reduce((a, r) => a + r.planned, 0)],
      targets: [withMin.filter((m) => m.status === 'zona' || m.status === 'pasa').length, withMin.length],
      freq: [withFreq.filter((m) => volume[m.id].freq.countDone >= (volume[m.id].muscle.freq ?? 0)).length, withFreq.length],
    },
    days,
    undated: rs.filter((r) => dayIndex(sessions[r.index].day) == null),
    sessions: rs,
    muscles,
    scale,
    fills: mapFills(doneRows, ids),
    short: muscles.filter((m) => m.status === 'falta').sort((a, b) => b.gap - a.gap),
    missed: sessions.flatMap((s, index) =>
      s.items
        .filter((i) => missingOf(s, i) > 0)
        .map((i) => ({ index, name: EXERCISE_BY_ID[i.exerciseId] ? exerciseName(EXERCISE_BY_ID[i.exerciseId], lang) : i.exerciseId, done: doneOf(s, i), planned: i.sets })),
    ),
    notDone: rs.filter((r) => r.state === 'off'),
  };
}
