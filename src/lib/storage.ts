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
    p.sessions.every((s) => !!s && typeof s.id === 'string' && Array.isArray(s.items))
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
    .filter((i) => i && EXERCISE_BY_ID[i.exerciseId] && typeof i.sets === 'number' && Number.isFinite(i.sets) && i.sets >= 0)
    .map((i, k): PlanItem => {
      const item: PlanItem = { uid: typeof i.uid === 'string' ? i.uid : `${s.id}-r${k}`, exerciseId: i.exerciseId, sets: Math.min(20, Math.round(i.sets)) };
      if (done && i.extra === true) item.extra = true;
      if (done && !item.extra && typeof i.done === 'number' && Number.isInteger(i.done) && i.done >= 0 && i.done <= MAX_DONE && i.done !== i.sets) item.done = i.done;
      return item;
    });
  return done ? { id: s.id, name: s.name, day: s.day, items, done } : { id: s.id, name: s.name, day: s.day, items };
}

/** Un plan leído de fuera (el navegador o una copia), ya limpio; null si no es un plan. */
export function planFrom(parsed: unknown): Plan | null {
  if (!isPlan(parsed)) return null;
  return {
    version: 1,
    title: typeof parsed.title === 'string' ? parsed.title : '',
    targets: cleanTargets(parsed.targets),
    sessions: parsed.sessions.slice(0, 7).map((s) => cleanSession({ ...s, name: String(s.name ?? ''), day: String(s.day ?? '') })),
  };
}

/** Sin plan guardado, la semana de ejemplo en el idioma elegido. */
export function loadPlan(lang: Lang = 'es'): Plan {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultPlan(lang);
    return planFrom(JSON.parse(raw)) ?? defaultPlan(lang);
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
/** Una semana tipo leída de fuera, ya limpia; null si no lo es. */
export function templateFrom(parsed: unknown): WeekTemplate | null {
  const t = parsed as WeekTemplate;
  if (!t || t.version !== 1 || !Array.isArray(t.sessions)) return null;
  const sessions = t.sessions
    .filter((s) => s && typeof s.id === 'string' && Array.isArray(s.items))
    .slice(0, 7)
    .map((s) => cleanSession({ ...s, name: String(s.name ?? ''), day: String(s.day ?? '') }));
  return sessions.length > 0 ? toTemplate(sessions) : null;
}

export function loadTemplate(fallback: Plan): WeekTemplate {
  try {
    const raw = localStorage.getItem(TEMPLATE_KEY);
    const tpl = raw ? templateFrom(JSON.parse(raw)) : null;
    if (tpl) return tpl;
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

export function summaryFrom(parsed: unknown): WeekSummary | null {
  const s = parsed as WeekSummary;
  if (!s || typeof s !== 'object') return null;
  return [s.met, s.targets, s.done, s.planned].every((n) => typeof n === 'number' && Number.isFinite(n) && n >= 0)
    ? { met: s.met, targets: s.targets, done: s.done, planned: s.planned }
    : null;
}

export function loadSummary(): WeekSummary | null {
  try {
    const raw = localStorage.getItem(SUMMARY_KEY);
    return raw ? summaryFrom(JSON.parse(raw)) : null;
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
