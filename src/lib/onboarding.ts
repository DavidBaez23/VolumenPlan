import { EXERCISE_BY_ID } from '../data/exercises';
import type { MuscleId } from '../data/muscles';
import type { Lang } from '../i18n/strings';
import { creditsOf, musclesFor, type CoreMode } from './core';
import { mondayOf } from './dates';
import type { Plan, Session, Target } from './types';

/**
 * Bienvenida: dos respuestas (qué priorizar y qué días) bastan para armar una semana con ejercicios y metas.
 * Las metas que salen de aquí son las "recomendadas" de esa persona: el punto al que vuelve "Volver a las metas
 * recomendadas". Todo lo que crea se puede cambiar después en la Semana.
 */

export type Zone = 'pierna' | 'gluteo' | 'pantorrilla' | 'espalda' | 'pecho' | 'hombro' | 'brazos' | 'core';
export const ZONES: Zone[] = ['pierna', 'gluteo', 'pantorrilla', 'espalda', 'pecho', 'hombro', 'brazos', 'core'];

export const ZONE_MUSCLES: Record<Zone, MuscleId[]> = {
  pierna: ['cuad', 'isq', 'adu'],
  gluteo: ['glu'],
  pantorrilla: ['pant', 'tib'],
  espalda: ['dor', 'esp', 'trap'],
  pecho: ['pec'],
  hombro: ['hant', 'hlat', 'hpos'],
  brazos: ['bic', 'tri', 'ante'],
  core: ['abd', 'obl', 'cant', 'crot'],
};

export type Goal = 'equilibrado' | 'salto' | 'superior' | 'inferior';
export const GOALS: Goal[] = ['equilibrado', 'salto', 'superior', 'inferior'];
export const GOAL_ZONES: Record<Goal, Zone[]> = {
  equilibrado: [],
  salto: ['pierna', 'gluteo', 'pantorrilla', 'hombro', 'core'],
  superior: ['espalda', 'pecho', 'hombro', 'brazos'],
  inferior: ['pierna', 'gluteo', 'pantorrilla'],
};

/** El objetivo que corresponde a unas zonas, o null si es una combinación propia. */
export function goalOf(zones: Zone[]): Goal | null {
  const key = [...zones].sort().join();
  return GOALS.find((g) => [...GOAL_ZONES[g]].sort().join() === key) ?? null;
}

type Level = { min: number | null; max?: number | null; freq: number | null };
/**
 * Metas semanales por músculo: normal y prioridad. Lo normal es un mínimo que se sostiene incluso con dos o tres
 * días (unas 8 series en los grupos grandes); la prioridad suma unas 4 (12 en los grandes). Los pequeños o que ya reciben mucho
 * trabajo indirecto (hombro anterior, aductores, tibial) parten más abajo o sin meta.
 */
const LEVELS: Record<MuscleId, { normal: Level; priority: Level }> = {
  cuad: { normal: { min: 8, freq: 2 }, priority: { min: 12, freq: 2 } },
  isq: { normal: { min: 6, freq: 2 }, priority: { min: 10, freq: 2 } },
  glu: { normal: { min: 6, freq: 2 }, priority: { min: 10, freq: 2 } },
  adu: { normal: { min: null, freq: null }, priority: { min: 6, freq: 1 } },
  pant: { normal: { min: 6, freq: 2 }, priority: { min: 8, freq: 2 } },
  tib: { normal: { min: null, freq: null }, priority: { min: 4, max: 6, freq: 2 } },
  dor: { normal: { min: 8, freq: 2 }, priority: { min: 12, freq: 2 } },
  esp: { normal: { min: 8, freq: 2 }, priority: { min: 12, freq: 2 } },
  trap: { normal: { min: null, freq: null }, priority: { min: 6, freq: 1 } },
  lum: { normal: { min: null, freq: null }, priority: { min: null, freq: null } },
  pec: { normal: { min: 8, freq: 2 }, priority: { min: 12, freq: 2 } },
  hant: { normal: { min: 4, freq: 1 }, priority: { min: 6, freq: 2 } },
  hlat: { normal: { min: 6, freq: 2 }, priority: { min: 10, freq: 2 } },
  hpos: { normal: { min: 4, freq: 2 }, priority: { min: 8, freq: 2 } },
  bic: { normal: { min: 6, freq: 2 }, priority: { min: 10, freq: 2 } },
  tri: { normal: { min: 6, freq: 2 }, priority: { min: 10, freq: 2 } },
  ante: { normal: { min: null, freq: null }, priority: { min: 6, freq: 2 } },
  abd: { normal: { min: 4, freq: 1 }, priority: { min: 8, freq: 2 } },
  obl: { normal: { min: 4, freq: 1 }, priority: { min: 6, freq: 2 } },
  cant: { normal: { min: 4, freq: 1 }, priority: { min: 6, freq: 2 } },
  crot: { normal: { min: 4, freq: 1 }, priority: { min: 6, freq: 2 } },
};

export function priorityMuscles(zones: Zone[]): Set<MuscleId> {
  return new Set(zones.flatMap((z) => ZONE_MUSCLES[z]));
}

/** Metas recomendadas para unas zonas prioritarias. */
export function recommendedTargets(zones: Zone[]): Partial<Record<MuscleId, Target>> {
  const pri = priorityMuscles(zones);
  const out: Partial<Record<MuscleId, Target>> = {};
  for (const [id, lv] of Object.entries(LEVELS) as [MuscleId, (typeof LEVELS)[MuscleId]][]) {
    const l = pri.has(id) ? lv.priority : lv.normal;
    out[id] = { min: l.min, max: l.min == null ? null : l.max ?? null, freq: l.freq };
  }
  return out;
}

/** Ejemplo de lo que cambia una prioridad, para explicarlo en una línea: [músculo, normal, prioridad]. */
export const PRIORITY_EXAMPLE: [MuscleId, number, number] = ['cuad', 8, 12];

// ---------- Rutinas ----------

type SessionKind = 'FA' | 'FB' | 'FC' | 'UA' | 'UB' | 'LA' | 'LB' | 'PUSH' | 'PULL' | 'LEGS';

/** Ejercicios de partida de cada tipo de sesión: básicos de cualquier gym, 3 series salvo los de apoyo. */
const TEMPLATES: Record<SessionKind, [string, number][]> = {
  FA: [['backSquat', 3], ['rdlBarra', 3], ['benchPress', 3], ['jalon', 3], ['lateralMancuerna', 3], ['curlSupinado', 2], ['pushdownCuerda', 2], ['pantorrillaPie', 3], ['crunchPolea', 2]],
  FB: [['prensa45', 3], ['hipThrust', 3], ['pressInclinado', 3], ['seatedRowMachine', 3], ['shoulderPress', 2], ['cableCurl', 2], ['trasnuca', 2], ['curlFemSentado', 2], ['pallof', 2]],
  FC: [['hack', 3], ['rdlMancuernas', 3], ['chestPress', 3], ['oneArmDbRow', 3], ['lateralCable', 3], ['hammer', 2], ['pushdownBarra', 2], ['pantorrillaSentado', 3], ['hangingLegRaise', 2]],
  UA: [['benchPress', 3], ['jalon', 3], ['pressInclinado', 3], ['seatedRowMachine', 3], ['lateralMancuerna', 3], ['facePull', 2], ['curlSupinado', 2], ['pushdownCuerda', 2]],
  UB: [['shoulderPress', 3], ['closeGripPulldown', 3], ['chestPress', 3], ['oneArmDbRow', 3], ['lateralCable', 3], ['rearDeltFly', 2], ['hammer', 2], ['trasnuca', 2]],
  LA: [['backSquat', 3], ['rdlBarra', 3], ['legExt', 3], ['curlFemSentado', 3], ['pantorrillaPie', 3], ['crunchPolea', 3]],
  LB: [['prensa45', 3], ['hipThrust', 3], ['bulgara', 2], ['curlFemAcostado', 3], ['pantorrillaSentado', 3], ['pallof', 3]],
  PUSH: [['benchPress', 3], ['pressInclinado', 3], ['shoulderPress', 3], ['lateralMancuerna', 3], ['pushdownCuerda', 3], ['trasnuca', 2]],
  PULL: [['jalon', 3], ['seatedRowMachine', 3], ['oneArmDbRow', 2], ['facePull', 3], ['curlSupinado', 3], ['hammer', 2]],
  LEGS: [['backSquat', 3], ['rdlBarra', 3], ['prensa45', 2], ['legExt', 2], ['curlFemSentado', 3], ['pantorrillaPie', 3], ['crunchPolea', 2]],
};

/** Familias de sesión: el nombre lo da la familia y, si se repite en la semana, una letra (A, B, C) por orden. */
type Family = 'F' | 'U' | 'L' | 'PUSH' | 'PULL';
const FAMILY: Record<SessionKind, Family> = { FA: 'F', FB: 'F', FC: 'F', UA: 'U', UB: 'U', LA: 'L', LB: 'L', LEGS: 'L', PUSH: 'PUSH', PULL: 'PULL' };
const FAMILY_NAME: Record<Lang, Record<Family, string>> = {
  es: { F: 'Cuerpo completo', U: 'Torso', L: 'Pierna', PUSH: 'Empuje', PULL: 'Tirón' },
  en: { F: 'Full body', U: 'Upper', L: 'Legs', PUSH: 'Push', PULL: 'Pull' },
};

const LOWER_KINDS = new Set<SessionKind>(['LA', 'LB', 'LEGS']);
const UPPER_KINDS = new Set<SessionKind>(['UA', 'UB', 'PUSH', 'PULL']);

export type SplitId = 'full' | 'ul_full' | 'ppl' | 'ul' | 'ppl_full' | 'ul_ppl' | 'ul_full5' | 'ppl2' | 'ul3';

export interface Split {
  id: SplitId;
  kinds: SessionKind[];
  /** Veces por semana que se trabaja cada músculo. */
  freq: number;
}

const FREQ: Record<SplitId, (n: number) => number> = {
  full: (n) => n,
  ul_full: () => 2,
  ppl: () => 1,
  ul: () => 2,
  ppl_full: () => 2,
  ul_ppl: () => 2,
  ul_full5: () => 3,
  ppl2: () => 2,
  ul3: () => 3,
};

const SPLITS: Record<SplitId, (n: number) => SessionKind[]> = {
  full: (n) => (['FA', 'FB', 'FC', 'FA', 'FB', 'FC'] as SessionKind[]).slice(0, n),
  ul_full: () => ['UA', 'LA', 'FB'],
  ppl: () => ['PUSH', 'PULL', 'LEGS'],
  ul: () => ['UA', 'LA', 'UB', 'LB'],
  ppl_full: () => ['PUSH', 'PULL', 'LEGS', 'FA'],
  ul_ppl: () => ['UA', 'LA', 'PUSH', 'PULL', 'LEGS'],
  ul_full5: () => ['UA', 'LA', 'UB', 'LB', 'FB'],
  ppl2: () => ['PUSH', 'PULL', 'LEGS', 'PUSH', 'PULL', 'LEGS'],
  ul3: () => ['UA', 'LA', 'UB', 'LB', 'UA', 'LA'],
};

/** Rutinas para un número de días: la primera es la recomendada. */
export function splitsFor(days: number): Split[] {
  const ids: SplitId[] =
    days <= 2 ? ['full'] : days === 3 ? ['full', 'ul_full', 'ppl'] : days === 4 ? ['ul', 'ppl_full', 'full'] : days === 5 ? ['ul_ppl', 'ul_full5'] : ['ppl2', 'ul3'];
  const n = Math.max(1, days);
  return ids.map((id) => ({ id, kinds: SPLITS[id](n), freq: FREQ[id](n) }));
}

const FAMILIES = Object.keys(FAMILY_NAME.es) as Family[];

/** Traduce un nombre de sesión que puso la bienvenida ("Torso A", "Empuje B"); si no es suyo, null. */
export function translateSessionName(name: string, from: Lang, to: Lang): string | null {
  for (const f of FAMILIES) {
    const base = FAMILY_NAME[from][f];
    if (name === base) return FAMILY_NAME[to][f];
    const m = name.match(/^(.*) ([A-F])$/);
    if (m && m[1] === base) return `${FAMILY_NAME[to][f]} ${m[2]}`;
  }
  return null;
}

/** Nombres de las sesiones de una rutina: "Torso A", "Pierna B", o solo "Empuje" si no se repite. */
export function sessionNames(kinds: SessionKind[], lang: Lang): string[] {
  const count = new Map<Family, number>();
  for (const k of kinds) count.set(FAMILY[k], (count.get(FAMILY[k]) ?? 0) + 1);
  const seen = new Map<Family, number>();
  return kinds.map((k) => {
    const f = FAMILY[k];
    const n = (seen.get(f) ?? 0) + 1;
    seen.set(f, n);
    const base = FAMILY_NAME[lang][f];
    return (count.get(f) ?? 0) > 1 ? `${base} ${String.fromCharCode(64 + n)}` : base;
  });
}

// ---------- Armar la semana ----------

/** Ejercicio que se añade si un músculo con meta no aparece en ninguna sesión. */
const FALLBACK: Partial<Record<MuscleId, string>> = {
  adu: 'aduccion', tib: 'tibiales', ante: 'wristCurlBarra', trap: 'shrugs', obl: 'sidePlank', cant: 'pallof', crot: 'lenador',
  glu: 'hipThrust', pant: 'pantorrillaPie', hpos: 'facePull', hlat: 'lateralMancuerna', abd: 'crunchPolea',
  tri: 'pushdownCuerda', bic: 'curlSupinado', isq: 'curlFemSentado', cuad: 'legExt', pec: 'seatedFly', dor: 'jalon', esp: 'seatedRowMachine', hant: 'shoulderPress',
};
const LOWER_MUSCLES = new Set<MuscleId>(['cuad', 'isq', 'glu', 'adu', 'pant', 'tib']);
const MAX_SETS_ITEM = 5;
const MAX_SETS_SESSION = 28;

export interface WelcomeChoice {
  zones: Zone[];
  /** Días de la semana elegidos (lunes = 0). */
  days: number[];
  split: SplitId;
}

const DAY_NAMES: Record<Lang, string[]> = {
  es: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'],
  en: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
};
export const dayName = (k: number, lang: Lang) => DAY_NAMES[lang][k];

/**
 * La semana de partida: las sesiones de la rutina en los días elegidos, con sus ejercicios; luego se suben series
 * (o se añade un ejercicio) hasta acercar cada músculo a su meta mínima, sin pasar de 5 series por ejercicio
 * ni de 28 por sesión. Así la primera vista ya muestra las barras cerca de la línea de la meta.
 */
export function buildWelcomePlan(choice: WelcomeChoice, lang: Lang, mode: CoreMode = 'simple', now = new Date()): Plan {
  const days = [...choice.days].sort((a, b) => a - b);
  const split = splitsFor(days.length).find((s) => s.id === choice.split) ?? splitsFor(days.length)[0];
  const kinds = split.kinds.slice(0, days.length);
  const names = sessionNames(kinds, lang);
  const sessions: Session[] = kinds.map((k, i) => ({
    id: `s${i + 1}`,
    name: names[i],
    day: DAY_NAMES[lang][days[i]],
    items: TEMPLATES[k].map(([exerciseId, sets], j) => ({ uid: `s${i + 1}-${j}`, exerciseId, sets })),
  }));
  const recommended = recommendedTargets(choice.zones);
  fillTowardTargets(sessions, kinds, recommended, mode, priorityMuscles(choice.zones));
  return {
    version: 1,
    title: '',
    weekStart: mondayOf(now),
    sessions,
    targets: {},
    recommended,
    profile: { zones: choice.zones, days, split: split.id },
  };
}

const sessionTotal = (s: Session) => s.items.reduce((a, i) => a + i.sets, 0);

function fillTowardTargets(sessions: Session[], kinds: SessionKind[], recommended: Partial<Record<MuscleId, Target>>, mode: CoreMode, priority: Set<MuscleId>) {
  const volumeOf = (id: MuscleId) =>
    sessions.reduce((a, s) => a + s.items.reduce((b, i) => b + i.sets * (creditsOf(i.exerciseId, mode)[id] ?? 0), 0), 0);
  const muscles = musclesFor(mode).filter((m) => recommended[m.id]?.min != null).map((m) => m.id);
  const minOf = (id: MuscleId) => recommended[id]!.min ?? 0;
  const works = (exId: string, id: MuscleId) => (creditsOf(exId, mode)[id] ?? 0) >= 0.5;

  /** Añade el ejercicio de apoyo de un músculo en la sesión que le corresponde y tiene más espacio. */
  const addFallback = (id: MuscleId): boolean => {
    const exId = FALLBACK[id];
    if (!exId || !EXERCISE_BY_ID[exId]) return false;
    const fits = sessions
      .map((s, i) => ({ s, kind: kinds[i] }))
      .filter(({ s, kind }) => sessionTotal(s) + 2 <= MAX_SETS_SESSION && !s.items.some((i) => i.exerciseId === exId) && (LOWER_MUSCLES.has(id) ? !UPPER_KINDS.has(kind) : !LOWER_KINDS.has(kind)))
      .sort((a, b) => sessionTotal(a.s) - sessionTotal(b.s));
    const target = fits[0]?.s;
    if (!target) return false;
    target.items.push({ uid: `${target.id}-${target.items.length}`, exerciseId: exId, sets: 2 });
    return true;
  };

  // 1. Todo músculo con meta tiene al menos un ejercicio que lo trabaje como principal o secundario.
  for (const id of muscles) {
    if (!sessions.some((s) => s.items.some((i) => works(i.exerciseId, id)))) addFallback(id);
  }

  // 2. Una serie a la vez al músculo que, en proporción, más lejos está de su meta: así se reparten las series
  //    sin que los grupos grandes llenen las sesiones antes que el resto.
  const exhausted = new Set<MuscleId>();
  for (let guard = 0; guard < 400; guard++) {
    let worst: MuscleId | null = null;
    let worstGap = 0.005;
    for (const id of muscles) {
      if (exhausted.has(id)) continue;
      // Lo prioritario pesa más: si no cabe todo, lo que se queda corto es lo demás.
      const gap = ((minOf(id) - volumeOf(id)) / minOf(id)) * (priority.has(id) ? 1.6 : 1);
      if (gap > worstGap) {
        worst = id;
        worstGap = gap;
      }
    }
    if (!worst) break;
    let best: { s: Session; idx: number; credit: number } | null = null;
    for (const s of sessions) {
      if (sessionTotal(s) >= MAX_SETS_SESSION) continue;
      s.items.forEach((it, idx) => {
        const c = creditsOf(it.exerciseId, mode)[worst!] ?? 0;
        if (c < 0.5 || it.sets >= MAX_SETS_ITEM) return;
        if (!best || c > best.credit || (c === best.credit && sessionTotal(s) < sessionTotal(best.s))) best = { s, idx, credit: c };
      });
    }
    if (!best) {
      // Sus ejercicios ya están al tope: uno más en otra sesión, o se deja como está.
      if (!addFallback(worst)) exhausted.add(worst);
      continue;
    }
    const b = best as { s: Session; idx: number };
    b.s.items[b.idx] = { ...b.s.items[b.idx], sets: b.s.items[b.idx].sets + 1 };
  }
}
