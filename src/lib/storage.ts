import { DEFAULT_PLAN } from '../data/defaultPlan';
import { EXERCISE_BY_ID } from '../data/exercises';
import type { Plan } from './types';

const KEY = 'volumenplan:plan:v1';

function isPlan(value: unknown): value is Plan {
  const p = value as Plan;
  return (
    !!p && p.version === 1 && Array.isArray(p.sessions) && p.sessions.length > 0 &&
    p.sessions.every((s) => typeof s.id === 'string' && Array.isArray(s.items))
  );
}

export function loadPlan(): Plan {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT_PLAN;
    const parsed: unknown = JSON.parse(raw);
    if (!isPlan(parsed)) return DEFAULT_PLAN;
    // Descarta ejercicios que ya no existan en el catálogo.
    return {
      ...parsed,
      sessions: parsed.sessions.map((s) => ({ ...s, items: s.items.filter((i) => EXERCISE_BY_ID[i.exerciseId]) })),
    };
  } catch {
    return DEFAULT_PLAN;
  }
}

export function savePlan(plan: Plan): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(plan));
  } catch {
    // Sin almacenamiento (modo privado, cuota llena): la app sigue funcionando en memoria.
  }
}
