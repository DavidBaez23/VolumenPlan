import { EXERCISE_BY_ID, type Credits, type Exercise } from '../data/exercises';
import { MUSCLES, type Muscle, type MuscleId } from '../data/muscles';
import type { CustomCredits } from './credits';

/**
 * Cómo se mide el core.
 * - 'simple' (por defecto, el de la página pública): abdomen y oblicuos. El trabajo de rotación y de
 *   antirrotación se cuenta como oblicuos.
 * - 'detallado' (para deportes de rotación, como el voleibol del autor): además del abdomen y los
 *   oblicuos, core rotacional y core antirrotación como grupos propios, cada uno con su meta.
 */
export type CoreMode = 'simple' | 'detallado';
export const CORE_MODES: CoreMode[] = ['simple', 'detallado'];

/** Grupos que solo existen en el modo detallado. */
export const DETAIL_ONLY: MuscleId[] = ['cant', 'crot'];

const FOLD: Partial<Record<MuscleId, MuscleId>> = { cant: 'obl', crot: 'obl' };

/** Metas del sistema para abdomen y oblicuos en el modo simple; en el detallado no tienen meta (tabla de agosto). */
const SIMPLE_TARGETS: Partial<Record<MuscleId, Pick<Muscle, 'min' | 'max' | 'freq'>>> = {
  abd: { min: 6, max: null, freq: 2 },
  obl: { min: 6, max: null, freq: 2 },
};

const VISIBLE: Record<CoreMode, Muscle[]> = {
  simple: MUSCLES.filter((m) => !DETAIL_ONLY.includes(m.id)).map((m) => ({ ...m, ...SIMPLE_TARGETS[m.id] })),
  detallado: MUSCLES,
};

const BASE: Record<CoreMode, Record<MuscleId, Muscle>> = {
  simple: Object.fromEntries(
    MUSCLES.map((m) => [m.id, { ...m, ...SIMPLE_TARGETS[m.id] }]),
  ) as Record<MuscleId, Muscle>,
  detallado: Object.fromEntries(MUSCLES.map((m) => [m.id, m])) as Record<MuscleId, Muscle>,
};

/** Los grupos que se muestran y se cuentan en este modo, con la meta del sistema que les toca. */
export const musclesFor = (mode: CoreMode): Muscle[] => VISIBLE[mode];

/** La definición del sistema de un grupo en este modo (antes de las metas del usuario). */
export const baseMuscle = (id: MuscleId, mode: CoreMode): Muscle => BASE[mode][id];

const folded = new Map<string, Credits>();

function fold(credits: Credits): Credits {
  const out: Credits = {};
  for (const [id, c] of Object.entries(credits) as [MuscleId, number][]) {
    const to = FOLD[id] ?? id;
    out[to] = Math.max(out[to] ?? 0, c);
  }
  return out;
}

/** Créditos del ejercicio en este modo: los del usuario si los ajustó en Reglas, si no los del sistema.
 * En el simple, rotación y antirrotación pasan a oblicuos (si ya acreditaba oblicuos, queda el mayor de
 * los dos: una serie no cuenta doble). */
export function creditsOf(ex: Exercise | string, mode: CoreMode, custom?: CustomCredits): Credits {
  const e = typeof ex === 'string' ? EXERCISE_BY_ID[ex] : ex;
  if (!e) return {};
  const own = custom?.[e.id];
  if (own) return mode === 'detallado' ? own : fold(own);
  if (mode === 'detallado') return e.credits;
  const hit = folded.get(e.id);
  if (hit) return hit;
  const out = fold(e.credits);
  folded.set(e.id, out);
  return out;
}

const KEY = 'volumenplan:core';

/** Modo simple salvo que la persona haya elegido el detallado en este navegador. */
export function loadCoreMode(): CoreMode {
  try {
    return localStorage.getItem(KEY) === 'detallado' ? 'detallado' : 'simple';
  } catch {
    return 'simple';
  }
}

export function saveCoreMode(mode: CoreMode): void {
  try {
    localStorage.setItem(KEY, mode);
  } catch {
    // Sin almacenamiento: el modo vale solo para esta visita.
  }
}
