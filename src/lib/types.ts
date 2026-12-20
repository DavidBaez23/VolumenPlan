import type { MuscleId } from '../data/muscles';

export interface PlanItem {
  uid: string;
  exerciseId: string;
  sets: number;
}

export interface Session {
  id: string;
  name: string;
  day: string;
  items: PlanItem[];
}

/**
 * Meta semanal de un grupo: min = series mínimas (null = sin meta); max = techo opcional del rango;
 * freq = sesiones por semana (null = sin meta; ausente = la del sistema, para planes guardados antes de existir).
 */
export interface Target {
  min: number | null;
  max: number | null;
  freq?: number | null;
}

export interface Plan {
  version: 1;
  title: string;
  sessions: Session[];
  /** Metas cambiadas por el usuario; los grupos que no aparecen usan la meta del sistema. */
  targets?: Partial<Record<MuscleId, Target>>;
}
