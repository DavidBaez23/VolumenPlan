import { EXERCISE_BY_ID } from '../data/exercises';
import { MUSCLES, type Muscle, type MuscleId } from '../data/muscles';
import { muscleShort } from '../i18n/names';
import { STRINGS, type Lang } from '../i18n/strings';
import type { CustomCredits } from './credits';
import { baseMuscle, creditsOf, musclesFor, type CoreMode } from './core';
import type { Plan, Session } from './types';
import { doneOf, effectiveSets, isMarked } from './week';

/** Lo que un ejercicio concreto de una sesión aporta a un músculo. */
export interface Contribution {
  sessionIndex: number;
  sessionId: string;
  uid: string;
  exerciseId: string;
  exerciseName: string;
  /** Series que cuentan: las hechas si la sesión está hecha, las programadas si no. */
  sets: number;
  credit: number;
  value: number;
  /** Viene de una sesión ya hecha. */
  done: boolean;
}

/** Una sesión cuenta para la frecuencia de un grupo si le da al menos FREQ_MIN_SETS series efectivas
 * sumando solo los créditos de FREQ_MIN_CREDIT o más (el trabajo al 30 % no cuenta). */
export const FREQ_MIN_SETS = 2;
export const FREQ_MIN_CREDIT = 0.5;

export type SessionFreqState = 'cuenta' | 'aporta' | 'nada';

export interface SessionFreq {
  index: number;
  /** Series efectivas que cuentan para la frecuencia (créditos de 50 % o más). */
  counted: number;
  /** Todo lo que aporta la sesión al grupo, también el trabajo al 30 %. */
  total: number;
  state: SessionFreqState;
  /** La sesión ya se hizo. */
  done: boolean;
}

export interface Frequency {
  /** Sesiones que cuentan contando lo que sigue programado. */
  count: number;
  /** Sesiones hechas que ya cuentan. */
  countDone: number;
  sessions: SessionFreq[];
}

export interface MuscleVolume {
  muscle: Muscle;
  /** Lo hecho más lo que sigue programado: cómo queda la semana. */
  total: number;
  /** Lo ya hecho. */
  done: number;
  /** Lo que sigue programado en sesiones sin hacer. */
  pending: number;
  /** La meta es distinta de la recomendada (o de la del sistema). */
  customTarget: boolean;
  parts: Contribution[];
  freq: Frequency;
}

export type StatusKind = 'falta' | 'zona' | 'pasa' | 'sin';
/** Estado de la semana en curso: 'plan' = lo que falta ya está programado; 'falta' = ni con lo programado llega. */
export type WeekKind = 'falta' | 'plan' | 'zona' | 'pasa' | 'sin';

export interface Status {
  kind: StatusKind;
  label: string;
  /** Series que faltan (solo en 'falta'). */
  gap: number;
}

const EPS = 0.05;

export const round1 = (v: number) => Math.round(v * 10) / 10;
export const fmt = (v: number) => String(round1(v));

/** Grupos con la meta vigente: la del usuario si la cambió, si no la del sistema para este modo de core.
 * Devuelve los 20 grupos; los que el modo no muestra quedan en cero porque sus créditos pasan a otro grupo. */
export function effectiveMuscles(targets: Plan['targets'] | undefined, mode: CoreMode, recommended?: Plan['recommended']): Muscle[] {
  return MUSCLES.map(({ id }) => {
    const m = recommendedMuscle(id, mode, recommended);
    const t = targets?.[m.id];
    if (!t) return m;
    // La frecuencia es siempre la del sistema: depende de cómo se reparten los ejercicios en las sesiones,
    // no de una meta que se edite (una meta de frecuencia guardada antes se ignora).
    return { ...m, min: t.min, max: t.min == null ? null : t.max };
  });
}

/** La meta de partida de un grupo: la recomendada por la bienvenida (con su frecuencia) o, sin ella, la del sistema. */
export function recommendedMuscle(id: MuscleId, mode: CoreMode, recommended?: Plan['recommended']): Muscle {
  const m = baseMuscle(id, mode);
  const r = recommended?.[m.id];
  if (!r) return m;
  return { ...m, min: r.min, max: r.min == null ? null : r.max, freq: r.freq !== undefined ? r.freq : m.freq };
}

export function frequencyOf(parts: Contribution[], sessionCount: number, doneSessions: boolean[] = []): Frequency {
  const sessions: SessionFreq[] = Array.from({ length: sessionCount }, (_, index) => {
    let counted = 0;
    let countedDone = 0;
    let total = 0;
    for (const p of parts) {
      if (p.sessionIndex !== index) continue;
      total += p.value;
      if (p.credit >= FREQ_MIN_CREDIT - EPS) {
        counted += p.value;
        if (p.done) countedDone += p.value;
      }
    }
    const state: SessionFreqState = counted >= FREQ_MIN_SETS - EPS ? 'cuenta' : total > EPS ? 'aporta' : 'nada';
    // Una sesión a medio hacer cuenta como hecha para el grupo si lo marcado ya llega a las series que cuentan.
    return { index, counted, total, state, done: !!doneSessions[index] || countedDone >= FREQ_MIN_SETS - EPS };
  });
  const counts = sessions.filter((s) => s.state === 'cuenta');
  return { count: counts.length, countDone: counts.filter((s) => s.done).length, sessions };
}

/** Ni con lo programado llega la frecuencia del grupo a su meta. */
export const freqLow = (mv: MuscleVolume) => mv.muscle.freq != null && mv.freq.count < mv.muscle.freq;

export function computeVolume(
  sessions: Session[],
  targets: Plan['targets'] | undefined,
  mode: CoreMode,
  custom?: CustomCredits,
  recommended?: Plan['recommended'],
): Record<MuscleId, MuscleVolume> {
  const out = Object.fromEntries(
    effectiveMuscles(targets, mode, recommended).map((m) => [
      m.id,
      {
        muscle: m,
        total: 0,
        done: 0,
        pending: 0,
        customTarget: isCustomTarget(m, mode, recommended),
        parts: [] as Contribution[],
        freq: { count: 0, countDone: 0, sessions: [] as SessionFreq[] },
      },
    ]),
  ) as Record<MuscleId, MuscleVolume>;

  sessions.forEach((s, sessionIndex) => {
    for (const item of s.items) {
      const ex = EXERCISE_BY_ID[item.exerciseId];
      const sets = effectiveSets(s, item);
      if (!ex || sets <= 0) continue;
      const done = isMarked(s, item);
      for (const [id, credit] of Object.entries(creditsOf(ex, mode, custom)) as [MuscleId, number][]) {
        const value = sets * credit;
        out[id].total += value;
        if (done) out[id].done += value;
        else out[id].pending += value;
        out[id].parts.push({
          sessionIndex,
          sessionId: s.id,
          uid: item.uid,
          exerciseId: ex.id,
          exerciseName: ex.name,
          sets,
          credit,
          value,
          done,
        });
      }
    }
  });
  const doneSessions = sessions.map((s) => !!s.done);
  for (const mv of Object.values(out)) mv.freq = frequencyOf(mv.parts, sessions.length, doneSessions);
  return out;
}

export function statusOf(muscle: Muscle, total: number, lang: Lang = 'es'): Status {
  const t = STRINGS[lang];
  if (muscle.min == null) return { kind: 'sin', label: t.noTarget, gap: 0 };
  if (total < muscle.min - EPS) {
    const gap = muscle.min - total;
    return { kind: 'falta', label: t.gap(fmt(gap)), gap };
  }
  if (muscle.max != null && total > muscle.max + EPS) {
    return { kind: 'pasa', label: t.over(fmt(total - muscle.max)), gap: 0 };
  }
  return { kind: 'zona', label: t.inRange, gap: 0 };
}

export interface WeekStatus {
  kind: WeekKind;
  label: string;
  /** Series que faltan para la meta mínima: sin programar ('falta') o ya programadas ('plan'). */
  gap: number;
}

/**
 * Cómo va la semana para un grupo. El número que se ve es lo hecho; este estado dice si lo que falta
 * ya está programado ('plan') o si ni con lo programado se llega ('falta', con lo que queda sin programar).
 * El techo se mira con lo programado: avisa antes de pasarse.
 */
export function weekStatus(mv: MuscleVolume, lang: Lang = 'es'): WeekStatus {
  const t = STRINGS[lang];
  const m = mv.muscle;
  if (m.min == null) return { kind: 'sin', label: t.noTarget, gap: 0 };
  if (m.max != null && mv.total > m.max + EPS) return { kind: 'pasa', label: t.over(fmt(mv.total - m.max)), gap: 0 };
  if (mv.done >= m.min - EPS) return { kind: 'zona', label: t.inRange, gap: 0 };
  if (mv.total >= m.min - EPS) {
    const gap = m.min - mv.done;
    return { kind: 'plan', label: t.inPlan(fmt(gap)), gap };
  }
  const gap = m.min - mv.total;
  return { kind: 'falta', label: t.unplanned(fmt(gap)), gap };
}

/** Orden de "Lo que falta" en la semana: primero lo que ni con lo programado llega, luego excedidos, lo programado y lo cumplido. */
export function weekUrgency(st: WeekStatus): number {
  switch (st.kind) {
    case 'falta': return 1000 + st.gap;
    case 'pasa': return 500;
    case 'plan': return 200 + st.gap;
    case 'zona': return 100;
    default: return 0;
  }
}

/** Orden de "lo que falta": primero el mayor faltante, luego excedidos, en zona y sin meta. */
export function urgency(status: Status): number {
  switch (status.kind) {
    case 'falta': return 1000 + status.gap;
    case 'pasa': return 500;
    case 'zona': return 100;
    default: return 0;
  }
}

export function targetLabel(m: Muscle): string {
  if (m.min == null) return '';
  return m.max != null ? `/ ${m.min}–${m.max}` : `/ ${m.min}`;
}

/** "Pecho · H. ant. 50 · Tríceps 50": el motor principal sin número, el resto con su porcentaje. */
export function creditText(exerciseId: string, lang: Lang, mode: CoreMode, custom?: CustomCredits): string {
  const ex = EXERCISE_BY_ID[exerciseId];
  if (!ex) return '';
  return (Object.entries(creditsOf(ex, mode, custom)) as [MuscleId, number][])
    .sort((a, b) => b[1] - a[1])
    .map(([id, c]) => (c >= 1 ? muscleShort(id, lang) : `${muscleShort(id, lang)} ${Math.round(c * 100)}`))
    .join(', ');
}

/** Series que suma una sesión: las hechas si ya se hizo, las programadas si no. */
export function sessionSets(s: Session): number {
  return s.items.reduce((a, i) => a + effectiveSets(s, i), 0);
}

/** Series hechas de una sesión (0 si no se ha hecho). */
export function sessionDone(s: Session): number {
  return s.items.reduce((a, i) => a + doneOf(s, i), 0);
}

/** Escala común de las barras: al menos 16 series, y siempre por encima del mayor total y de cada meta visible. */
export function barScale(volume: Record<MuscleId, MuscleVolume>, mode: CoreMode): number {
  const rows = musclesFor(mode).map((m) => volume[m.id]);
  return Math.max(16, ...rows.map((r) => r.total + 1), ...rows.map((r) => (r.muscle.max ?? r.muscle.min ?? 0) + 1));
}

/** ¿La meta de este grupo es distinta de la recomendada (o de la del sistema) en este modo? */
export function isCustomTarget(m: Muscle, mode: CoreMode, recommended?: Plan['recommended']): boolean {
  const base = recommendedMuscle(m.id, mode, recommended);
  return base.min !== m.min || base.max !== m.max;
}
