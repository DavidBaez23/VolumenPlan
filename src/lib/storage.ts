import { DEFAULT_PLAN } from '../data/defaultPlan';
import { EXERCISE_BY_ID } from '../data/exercises';
import { MUSCLE_BY_ID, type MuscleId } from '../data/muscles';
import type { Plan, Target } from './types';

const KEY = 'volumenplan:plan:v1';

function isPlan(value: unknown): value is Plan {
  const p = value as Plan;
  return (
    !!p && p.version === 1 && Array.isArray(p.sessions) && p.sessions.length > 0 &&
    p.sessions.every((s) => typeof s.id === 'string' && Array.isArray(s.items))
  );
}

const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 60 ? v : null);

/** Conserva solo metas de músculos que existen y con números válidos (máximo nunca por debajo del mínimo). */
function cleanTargets(raw: unknown): Plan['targets'] {
  if (!raw || typeof raw !== 'object') return {};
  const out: Partial<Record<MuscleId, Target>> = {};
  for (const [id, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!(id in MUSCLE_BY_ID) || !v || typeof v !== 'object') continue;
    const min = num((v as Target).min);
    const max = min == null ? null : num((v as Target).max);
    out[id as MuscleId] = { min, max: max != null && max < min! ? null : max };
  }
  return out;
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
      targets: cleanTargets(parsed.targets),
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
