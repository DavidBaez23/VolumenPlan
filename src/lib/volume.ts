import { EXERCISE_BY_ID } from '../data/exercises';
import { MUSCLES, type Muscle, type MuscleId } from '../data/muscles';
import { muscleShort } from '../i18n/names';
import { STRINGS, type Lang } from '../i18n/strings';
import type { CustomCredits } from './credits';
import { baseMuscle, creditsOf, musclesFor, type CoreMode } from './core';
import type { Plan, Session } from './types';

/** Lo que un ejercicio concreto de una sesión aporta a un músculo. */
export interface Contribution {
  sessionIndex: number;
  sessionId: string;
  uid: string;
  exerciseId: string;
  exerciseName: string;
  sets: number;
  credit: number;
  value: number;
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
}

export interface Frequency {
  count: number;
  sessions: SessionFreq[];
}

export interface MuscleVolume {
  muscle: Muscle;
  total: number;
  parts: Contribution[];
  freq: Frequency;
}

export type StatusKind = 'falta' | 'zona' | 'pasa' | 'sin';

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
export function effectiveMuscles(targets: Plan['targets'] | undefined, mode: CoreMode): Muscle[] {
  return MUSCLES.map(({ id }) => {
    const m = baseMuscle(id, mode);
    const t = targets?.[m.id];
    if (!t) return m;
    // La frecuencia es siempre la del sistema: depende de cómo se reparten los ejercicios en las sesiones,
    // no de una meta que se edite (una meta de frecuencia guardada antes se ignora).
    return { ...m, min: t.min, max: t.min == null ? null : t.max };
  });
}

export function frequencyOf(parts: Contribution[], sessionCount: number): Frequency {
  const sessions: SessionFreq[] = Array.from({ length: sessionCount }, (_, index) => {
    let counted = 0;
    let total = 0;
    for (const p of parts) {
      if (p.sessionIndex !== index) continue;
      total += p.value;
      if (p.credit >= FREQ_MIN_CREDIT - EPS) counted += p.value;
    }
    const state: SessionFreqState = counted >= FREQ_MIN_SETS - EPS ? 'cuenta' : total > EPS ? 'aporta' : 'nada';
    return { index, counted, total, state };
  });
  return { count: sessions.filter((s) => s.state === 'cuenta').length, sessions };
}

/** La frecuencia del grupo está por debajo de su meta. */
export const freqLow = (mv: MuscleVolume) => mv.muscle.freq != null && mv.freq.count < mv.muscle.freq;

export function computeVolume(
  sessions: Session[],
  targets: Plan['targets'] | undefined,
  mode: CoreMode,
  custom?: CustomCredits,
): Record<MuscleId, MuscleVolume> {
  const out = Object.fromEntries(
    effectiveMuscles(targets, mode).map((m) => [m.id, { muscle: m, total: 0, parts: [] as Contribution[], freq: { count: 0, sessions: [] as SessionFreq[] } }]),
  ) as Record<MuscleId, MuscleVolume>;

  sessions.forEach((s, sessionIndex) => {
    for (const item of s.items) {
      const ex = EXERCISE_BY_ID[item.exerciseId];
      if (!ex) continue;
      for (const [id, credit] of Object.entries(creditsOf(ex, mode, custom)) as [MuscleId, number][]) {
        const value = item.sets * credit;
        out[id].total += value;
        out[id].parts.push({
          sessionIndex,
          sessionId: s.id,
          uid: item.uid,
          exerciseId: ex.id,
          exerciseName: ex.name,
          sets: item.sets,
          credit,
          value,
        });
      }
    }
  });
  for (const mv of Object.values(out)) mv.freq = frequencyOf(mv.parts, sessions.length);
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
    .join(' · ');
}

export function sessionSets(s: Session): number {
  return s.items.reduce((a, i) => a + i.sets, 0);
}

/** Escala común de las barras: al menos 16 series, y siempre por encima del mayor total y de cada meta visible. */
export function barScale(volume: Record<MuscleId, MuscleVolume>, mode: CoreMode): number {
  const rows = musclesFor(mode).map((m) => volume[m.id]);
  return Math.max(16, ...rows.map((r) => r.total + 1), ...rows.map((r) => (r.muscle.max ?? r.muscle.min ?? 0) + 1));
}

/** ¿La meta de este grupo es distinta de la del sistema en este modo? */
export function isCustomTarget(m: Muscle, mode: CoreMode): boolean {
  const base = baseMuscle(m.id, mode);
  return base.min !== m.min || base.max !== m.max;
}
