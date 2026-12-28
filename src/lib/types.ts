import type { MuscleId } from '../data/muscles';

export interface PlanItem {
  uid: string;
  exerciseId: string;
  /** Series programadas. */
  sets: number;
  /** Series hechas, solo en una sesión registrada y solo si difieren de las programadas. */
  done?: number;
  /** Se hizo sin estar programado (entró al registrar la sesión). */
  extra?: boolean;
}

export interface Session {
  id: string;
  name: string;
  day: string;
  items: PlanItem[];
  /** La sesión ya se hizo: cuenta lo hecho, no lo programado. */
  done?: boolean;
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
  /** Lunes de la semana en curso ('AAAA-MM-DD'). */
  weekStart?: string;
  sessions: Session[];
  /** Metas cambiadas por el usuario; los grupos que no aparecen usan la meta recomendada (o la del sistema). */
  targets?: Partial<Record<MuscleId, Target>>;
  /** Metas recomendadas por la bienvenida (con su frecuencia): reemplazan a las del sistema como punto de partida. */
  recommended?: Partial<Record<MuscleId, Target>>;
  /** Lo que se eligió en la bienvenida, para volver a abrirla con esas respuestas. */
  profile?: { zones: string[]; days: number[]; split: string };
}
