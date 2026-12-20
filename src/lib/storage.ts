import { defaultPlan } from '../data/defaultPlan';
import type { Lang } from '../i18n/strings';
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
    const target: Target = { min, max: max != null && max < min! ? null : max };
    if ('freq' in v) {
      const f = (v as Target).freq;
      target.freq = typeof f === 'number' && Number.isInteger(f) && f >= 0 && f <= 7 ? f : null;
    }
    out[id as MuscleId] = target;
  }
  return out;
}

/** Sin plan guardado, la semana de ejemplo en el idioma elegido. */
export function loadPlan(lang: Lang = 'es'): Plan {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultPlan(lang);
    const parsed: unknown = JSON.parse(raw);
    if (!isPlan(parsed)) return defaultPlan(lang);
    // Descarta ejercicios que ya no existan en el catálogo.
    return {
      ...parsed,
      targets: cleanTargets(parsed.targets),
      sessions: parsed.sessions.map((s) => ({ ...s, items: s.items.filter((i) => EXERCISE_BY_ID[i.exerciseId]) })),
    };
  } catch {
    return defaultPlan(lang);
  }
}

export function savePlan(plan: Plan): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(plan));
  } catch {
    // Sin almacenamiento (modo privado, cuota llena): la app sigue funcionando en memoria.
  }
}
