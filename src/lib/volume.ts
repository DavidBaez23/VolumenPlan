import { EXERCISE_BY_ID } from '../data/exercises';
import { MUSCLES, MUSCLE_BY_ID, type Muscle, type MuscleId } from '../data/muscles';
import type { Session } from './types';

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

export interface MuscleVolume {
  muscle: Muscle;
  total: number;
  parts: Contribution[];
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

export function computeVolume(sessions: Session[]): Record<MuscleId, MuscleVolume> {
  const out = Object.fromEntries(
    MUSCLES.map((m) => [m.id, { muscle: m, total: 0, parts: [] as Contribution[] }]),
  ) as Record<MuscleId, MuscleVolume>;

  sessions.forEach((s, sessionIndex) => {
    for (const item of s.items) {
      const ex = EXERCISE_BY_ID[item.exerciseId];
      if (!ex) continue;
      for (const [id, credit] of Object.entries(ex.credits) as [MuscleId, number][]) {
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
  return out;
}

export function statusOf(muscle: Muscle, total: number): Status {
  if (muscle.min == null) return { kind: 'sin', label: 'sin meta', gap: 0 };
  if (total < muscle.min - EPS) {
    const gap = muscle.min - total;
    return { kind: 'falta', label: `faltan ${fmt(gap)}`, gap };
  }
  if (muscle.max != null && total > muscle.max + EPS) {
    return { kind: 'pasa', label: `pasa por ${fmt(total - muscle.max)}`, gap: 0 };
  }
  return { kind: 'zona', label: 'en zona', gap: 0 };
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
export function creditText(exerciseId: string): string {
  const ex = EXERCISE_BY_ID[exerciseId];
  if (!ex) return '';
  return (Object.entries(ex.credits) as [MuscleId, number][])
    .sort((a, b) => b[1] - a[1])
    .map(([id, c]) => (c >= 1 ? MUSCLE_BY_ID[id].short : `${MUSCLE_BY_ID[id].short} ${Math.round(c * 100)}`))
    .join(' · ');
}

export function sessionSets(s: Session): number {
  return s.items.reduce((a, i) => a + i.sets, 0);
}

/** Escala común de las barras: al menos 16 series, y siempre por encima del mayor total y de cada meta. */
export function barScale(volume: Record<MuscleId, MuscleVolume>): number {
  return Math.max(
    16,
    ...MUSCLES.map((m) => volume[m.id].total + 1),
    ...MUSCLES.map((m) => (m.max ?? m.min ?? 0) + 1),
  );
}
