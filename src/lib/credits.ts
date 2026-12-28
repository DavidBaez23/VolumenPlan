import { EXERCISE_BY_ID, EXERCISES, type Credits, type Exercise } from '../data/exercises';
import { MUSCLES, type MuscleId } from '../data/muscles';

/**
 * Créditos ajustados por el usuario en la pestaña Reglas.
 *
 * - Solo se ajustan los ejercicios que el sistema reparte entre dos o más músculos (89 de 182): en los que
 *   trabajan un solo músculo, como la elevación de talones, no hay nada que repartir.
 * - El músculo principal (el 100) no se cambia ni se quita: es lo que define el ejercicio.
 * - Los demás van de 0 (no cuenta) a 60 en los pasos del sistema. Más de 60 sería un segundo principal.
 * - Rotación y antirrotación no se añaden: son el músculo principal de sus propios ejercicios.
 * - Valen para el ejercicio en toda la semana y se guardan en el navegador, como el modo de core.
 *
 * Se guarda el reparto completo de cada ejercicio cambiado; si vuelve a ser igual al del sistema, se borra.
 */
export type CustomCredits = Record<string, Credits>;

export const CREDIT_STEPS = [0, 0.2, 0.3, 0.5, 0.6] as const;
export const MAX_SECONDARY = 0.6;
const NOT_ADDABLE: MuscleId[] = ['cant', 'crot'];
const EPS = 0.005;

export const isEditable = (ex: Exercise | undefined): boolean => !!ex && Object.keys(ex.credits).length > 1;

/** Los ejercicios que se pueden ajustar, en el orden del catálogo. */
export const EDITABLE: Exercise[] = EXERCISES.filter(isEditable);

/** El músculo al 100 del sistema. */
export function principalOf(ex: Exercise): MuscleId {
  const entries = Object.entries(ex.credits) as [MuscleId, number][];
  return (entries.find(([, c]) => c >= 1 - EPS) ?? entries.sort((a, b) => b[1] - a[1])[0])[0];
}

/** Reparto vigente del ejercicio: el del usuario si lo cambió, si no el del sistema (sin plegar el core). */
export const rawCredits = (ex: Exercise, custom: CustomCredits | undefined): Credits => custom?.[ex.id] ?? ex.credits;

/** Músculos que se pueden añadir a un ejercicio: los que no tiene aún, salvo el principal, rotación y antirrotación. */
export function addableMuscles(ex: Exercise, custom: CustomCredits): MuscleId[] {
  const now = rawCredits(ex, custom);
  return MUSCLES.map((m) => m.id).filter((id) => !(id in now) && !NOT_ADDABLE.includes(id) && id !== principalOf(ex));
}

const same = (a: Credits, b: Credits) => {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]) as Set<MuscleId>;
  for (const k of keys) if (Math.abs((a[k] ?? 0) - (b[k] ?? 0)) > EPS) return false;
  return true;
};

const snap = (v: number) => CREDIT_STEPS.reduce((best, s) => (Math.abs(s - v) < Math.abs(best - v) ? s : best), 0);

/** Cambia el crédito de un músculo. 0 lo quita. El principal no se toca. Devuelve un mapa nuevo. */
export function setCredit(custom: CustomCredits, exerciseId: string, muscle: MuscleId, value: number): CustomCredits {
  const ex = EXERCISE_BY_ID[exerciseId];
  if (!isEditable(ex)) return custom;
  const principal = principalOf(ex);
  if (muscle === principal) return custom;
  if (NOT_ADDABLE.includes(muscle) && !(muscle in ex.credits)) return custom;
  const next: Credits = { ...rawCredits(ex, custom), [principal]: 1 };
  const v = snap(Math.min(MAX_SECONDARY, Math.max(0, value)));
  if (v === 0) delete next[muscle];
  else next[muscle] = v;
  const out = { ...custom };
  if (same(next, ex.credits)) delete out[exerciseId];
  else out[exerciseId] = next;
  return out;
}

export function resetCredits(custom: CustomCredits, exerciseId: string): CustomCredits {
  if (!(exerciseId in custom)) return custom;
  const out = { ...custom };
  delete out[exerciseId];
  return out;
}

/** Lo guardado pasa por las mismas reglas: un valor raro o un ejercicio que ya no se puede ajustar se descarta. */
export function sanitizeCustom(raw: unknown): CustomCredits {
  let out: CustomCredits = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [id, credits] of Object.entries(raw as Record<string, unknown>)) {
    const ex = EXERCISE_BY_ID[id];
    if (!isEditable(ex) || !credits || typeof credits !== 'object') continue;
    const ids = new Set(MUSCLES.map((m) => m.id) as string[]);
    // Primero los músculos que el sistema ya tiene (si no aparecen, quedan en 0), después los añadidos.
    const muscles = new Set([...Object.keys(ex.credits), ...Object.keys(credits)]);
    for (const m of muscles) {
      if (!ids.has(m)) continue;
      const v = (credits as Record<string, unknown>)[m];
      out = setCredit(out, id, m as MuscleId, typeof v === 'number' && Number.isFinite(v) ? v : 0);
    }
  }
  return out;
}

const KEY = 'volumenplan:creditos:v1';

export function loadCustomCredits(): CustomCredits {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? sanitizeCustom(JSON.parse(raw)) : {};
  } catch {
    return {};
  }
}

export function saveCustomCredits(custom: CustomCredits): void {
  try {
    if (Object.keys(custom).length) localStorage.setItem(KEY, JSON.stringify(custom));
    else localStorage.removeItem(KEY);
  } catch {
    // Sin almacenamiento: los ajustes valen solo para esta visita.
  }
}
