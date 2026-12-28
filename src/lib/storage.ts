import { defaultPlan } from '../data/defaultPlan';
import type { Lang } from '../i18n/strings';
import { EXERCISE_BY_ID } from '../data/exercises';
import { MUSCLE_BY_ID, type MuscleId } from '../data/muscles';
import type { Plan, PlanItem, Session, Target } from './types';
import { MAX_DONE, toTemplate, type WeekSummary, type WeekTemplate } from './week';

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

/** Descarta ejercicios que ya no existan en el catálogo y lo hecho que no tenga sentido. */
function cleanSession(s: Session): Session {
  const done = s.done === true;
  const items = s.items
    .filter((i) => EXERCISE_BY_ID[i.exerciseId] && typeof i.sets === 'number')
    .map((i): PlanItem => {
      const item: PlanItem = { uid: i.uid, exerciseId: i.exerciseId, sets: i.sets };
      if (done && i.extra === true) item.extra = true;
      if (done && !item.extra && typeof i.done === 'number' && Number.isInteger(i.done) && i.done >= 0 && i.done <= MAX_DONE && i.done !== i.sets) item.done = i.done;
      return item;
    });
  return done ? { id: s.id, name: s.name, day: s.day, items, done } : { id: s.id, name: s.name, day: s.day, items };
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
      sessions: parsed.sessions.map(cleanSession),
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

// ---- Semana tipo y resumen de la semana anterior ----

const TEMPLATE_KEY = 'volumenplan:semana-tipo:v1';
const SUMMARY_KEY = 'volumenplan:resumen:v1';

/** La semana tipo guardada; si aún no hay, la organización de la semana cargada (sin nada hecho). */
export function loadTemplate(fallback: Plan): WeekTemplate {
  try {
    const raw = localStorage.getItem(TEMPLATE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as WeekTemplate;
      if (parsed && parsed.version === 1 && Array.isArray(parsed.sessions) && parsed.sessions.length > 0) {
        return toTemplate(parsed.sessions.filter((s) => typeof s.id === 'string' && Array.isArray(s.items)).map(cleanSession));
      }
    }
  } catch {
    // Se usa la semana cargada.
  }
  return toTemplate(fallback.sessions);
}

export function saveTemplate(tpl: WeekTemplate): void {
  try {
    localStorage.setItem(TEMPLATE_KEY, JSON.stringify(tpl));
  } catch {
    // En memoria.
  }
}

export function loadSummary(): WeekSummary | null {
  try {
    const raw = localStorage.getItem(SUMMARY_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as WeekSummary;
    return [s.met, s.targets, s.done, s.planned].every((n) => typeof n === 'number' && Number.isFinite(n)) ? s : null;
  } catch {
    return null;
  }
}

export function saveSummary(s: WeekSummary | null): void {
  try {
    if (s) localStorage.setItem(SUMMARY_KEY, JSON.stringify(s));
    else localStorage.removeItem(SUMMARY_KEY);
  } catch {
    // En memoria.
  }
}
