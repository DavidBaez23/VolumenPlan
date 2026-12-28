import { EXERCISES, EXERCISE_BY_ID } from '../data/exercises';

/** Cómo se encontró el ejercicio del catálogo para un nombre de Lyfta. */
export type MatchHow = 'aprendido' | 'exacto' | 'parecido';
export interface Match {
  exerciseId: string;
  how: MatchHow;
}

const KEY = 'volumenplan:lyfta-nombres:v1';

/** Minúsculas, sin tildes ni signos, sin "(male)", "(VERSION 2)" y similares. */
export const normName = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[^a-z0-9°]+/g, ' ')
    .trim();

const tokens = (s: string) => new Set(normName(s).split(' ').filter(Boolean));

// Nombre de Lyfta, nombre en español y alias del proyecto apuntan al mismo ejercicio.
const EXACT = new Map<string, string>();
for (const e of EXERCISES) for (const n of [e.name, e.es, ...(e.aka ?? [])]) if (!EXACT.has(normName(n))) EXACT.set(normName(n), e.id);

const CANDIDATES = EXERCISES.map((e) => ({ id: e.id, common: e.common, sets: [e.name, ...(e.aka ?? [])].map(tokens) }));

function jaccard(a: Set<string>, b: Set<string>) {
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  return inter / (a.size + b.size - inter || 1);
}

/** Nombres de Lyfta que la persona ya emparejó a mano en importaciones anteriores. */
export function loadLearned(): Record<string, string> {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return raw && typeof raw === 'object' ? raw : {};
  } catch {
    return {};
  }
}

/** Solo pares nombre de Lyfta → ejercicio que exista en el catálogo. */
export function cleanLearned(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== 'object') return {};
  return Object.fromEntries(
    Object.entries(raw as Record<string, unknown>).filter(([k, v]) => typeof k === 'string' && typeof v === 'string' && !!EXERCISE_BY_ID[v]),
  ) as Record<string, string>;
}

/** Reemplaza todo lo aprendido (al cargar una copia). */
export function replaceLearned(pairs: Record<string, string>) {
  try {
    if (Object.keys(pairs).length) localStorage.setItem(KEY, JSON.stringify(pairs));
    else localStorage.removeItem(KEY);
  } catch {
    // Sin almacenamiento.
  }
}

export function saveLearned(pairs: Record<string, string>) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...loadLearned(), ...pairs }));
  } catch {
    // Sin almacenamiento: el emparejamiento vale solo para esta importación.
  }
}

/** Primero lo aprendido, luego el nombre exacto y por último uno parecido (≥ 60 % de palabras en común). */
export function matchExercise(lyftaName: string, learned: Record<string, string> = {}): Match | null {
  const key = normName(lyftaName);
  if (learned[key] && EXERCISES.some((e) => e.id === learned[key])) return { exerciseId: learned[key], how: 'aprendido' };
  const exact = EXACT.get(key);
  if (exact) return { exerciseId: exact, how: 'exacto' };
  const t = tokens(lyftaName);
  let best: { id: string; score: number; common: boolean } | null = null;
  for (const c of CANDIDATES) {
    const score = Math.max(...c.sets.map((s) => jaccard(t, s)));
    if (!best || score > best.score || (score === best.score && c.common && !best.common)) best = { id: c.id, score, common: c.common };
  }
  return best && best.score >= 0.6 ? { exerciseId: best.id, how: 'parecido' } : null;
}
