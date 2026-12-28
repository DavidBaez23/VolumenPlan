import type { MuscleId } from '../data/muscles';
import { creditsOf, type CoreMode } from './core';
import type { CustomCredits } from './credits';
import type { Session } from './types';
import { fmt } from './volume';
import { effectiveSets } from './week';

/** Lo que el cursor señala: un ejercicio (aporte hacia los músculos) o un músculo (de dónde sale su volumen). */
export type Hover =
  | { kind: 'exercise'; uid: string }
  | { kind: 'muscle'; id: MuscleId; uid?: string | null }
  | null;

export function findItem(sessions: Session[], uid: string) {
  for (const s of sessions) {
    const item = s.items.find((i) => i.uid === uid);
    if (item) return item;
  }
  return null;
}

/** Aporte de un ejercicio de la semana a un músculo (lo hecho si su sesión está hecha), o null si no le aporta. */
export function contribution(sessions: Session[], uid: string, muscle: MuscleId, mode: CoreMode, custom?: CustomCredits): number | null {
  for (const s of sessions) {
    const item = s.items.find((i) => i.uid === uid);
    if (!item) continue;
    const credit = creditsOf(item.exerciseId, mode, custom)[muscle];
    return credit == null ? null : effectiveSets(s, item) * credit;
  }
  return null;
}

export const plusLabel = (value: number) => `+${fmt(value)}`;
