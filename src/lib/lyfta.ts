// Lee el "texto de entrenamiento" que comparte Lyfta y cuenta las series efectivas con las reglas del proyecto.
// El formato no es una API: el lector es tolerante (español e inglés) y la importación siempre pasa por una vista previa.

export type SetTag =
  | 'warmup'
  | 'left'
  | 'right'
  | 'failure'
  | 'drop'
  | 'negative'
  | 'partial'
  | 'myo'
  | 'feeder'
  | 'top'
  | 'backoff'
  | 'other';

export interface LyftaSet {
  n: number;
  raw: string;
  kg: number | null;
  reps: number | null;
  seconds: number | null;
  rir: number | null;
  tags: SetTag[];
  /** Tiene reps, tiempo o distancia. "Sin valores" o "0 reps" no se hicieron. */
  done: boolean;
}

export interface LyftaExercise {
  order: number;
  name: string;
  sets: LyftaSet[];
}

export interface LyftaWorkout {
  title: string | null;
  /** 0 = lunes … 6 = domingo, si el texto trae la fecha. */
  weekday: number | null;
  /** Número de sesión si el título lo dice ("S2 Pierna" → 2). */
  sessionHint: number | null;
  exercises: LyftaExercise[];
}

const strip = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

const TAGS: Record<string, SetTag> = {
  calentamiento: 'warmup',
  warmup: 'warmup',
  aproximacion: 'warmup',
  w: 'warmup',
  izquierda: 'left',
  izq: 'left',
  left: 'left',
  l: 'left',
  derecha: 'right',
  der: 'right',
  right: 'right',
  r: 'right',
  failure: 'failure',
  fallo: 'failure',
  alfallo: 'failure',
  f: 'failure',
  dropset: 'drop',
  drop: 'drop',
  d: 'drop',
  negative: 'negative',
  negativa: 'negative',
  negativas: 'negative',
  n: 'negative',
  repsparciales: 'partial',
  parciales: 'partial',
  partialreps: 'partial',
  partials: 'partial',
  partial: 'partial',
  p: 'partial',
  myoreps: 'myo',
  myorep: 'myo',
  myo: 'myo',
  restpause: 'myo',
  m: 'myo',
  feederset: 'feeder',
  feeder: 'feeder',
  fd: 'feeder',
  topset: 'top',
  top: 'top',
  t: 'top',
  backoffset: 'backoff',
  backoff: 'backoff',
  b: 'backoff',
};

export const tagOf = (label: string): SetTag => TAGS[strip(label).replace(/[^a-z]/g, '')] ?? 'other';

const WEEKDAYS = [
  ['lunes', 'monday'],
  ['martes', 'tuesday'],
  ['miercoles', 'wednesday'],
  ['jueves', 'thursday'],
  ['viernes', 'friday'],
  ['sabado', 'saturday'],
  ['domingo', 'sunday'],
];

const num = (s: string) => Number(s.replace(',', '.'));

const EXERCISE_RE = /^(\d{1,2})[.)]\s+(.+)$/;
const SET_RE = /^(?:serie|set)\s*(\d+)\s*[:.\-–]\s*(.*)$/i;

export function parseSet(n: number, body: string): LyftaSet {
  const tags = [...body.matchAll(/\[([^\]]+)\]/g)].map((m) => tagOf(m[1]));
  const rest = body.replace(/\[[^\]]*\]/g, ' ');
  const plain = strip(rest);
  const reps = plain.match(/(\d+(?:[.,]\d+)?)\s*(?:reps?|repeticiones)\b/);
  const kg = plain.match(/(-?\d+(?:[.,]\d+)?)\s*(?:kg|lbs?)\b/);
  const rir = plain.match(/@\s*(\d+(?:[.,]\d+)?)\s*rir\b/);
  let seconds: number | null = null;
  const clock = plain.match(/\b(\d{1,2}):(\d{2})\b/);
  const secs = plain.match(/(\d+(?:[.,]\d+)?)\s*(?:s|seg|sec|segundos|seconds)\b/);
  const mins = plain.match(/(\d+(?:[.,]\d+)?)\s*min\b/);
  if (clock) seconds = Number(clock[1]) * 60 + Number(clock[2]);
  else if (secs) seconds = num(secs[1]);
  else if (mins) seconds = num(mins[1]) * 60;
  const dist = plain.match(/(\d+(?:[.,]\d+)?)\s*(?:m|km|metros|meters)\b/);
  const empty = /sin valores|no values|^\s*-*\s*$/.test(plain);
  const repsN = reps ? num(reps[1]) : null;
  const done = !empty && ((repsN ?? 0) > 0 || (seconds ?? 0) > 0 || (!reps && dist != null && num(dist[1]) > 0));
  return { n, raw: body.trim(), kg: kg ? num(kg[1]) : null, reps: repsN, seconds, rir: rir ? num(rir[1]) : null, tags, done };
}

export function parseLyfta(text: string): LyftaWorkout {
  const lines = text
    .replace(/\r/g, '')
    .replace(/[\u00a0\u202f]/g, ' ')
    .split('\n')
    .map((l) => l.trim().replace(/^["“”]+|["“”]+$/g, '').trim());

  const title = lines.find((l) => l.length > 0) ?? null;
  const hint = title?.match(/\bS(\d)\b/);
  let weekday: number | null = null;
  for (const l of lines) {
    const first = strip(l).match(/^[a-z]+/)?.[0];
    const i = first ? WEEKDAYS.findIndex((pair) => pair.includes(first)) : -1;
    if (i >= 0) {
      weekday = i;
      break;
    }
  }

  const exercises: LyftaExercise[] = [];
  let cur: LyftaExercise | null = null;
  for (const l of lines) {
    const set = l.match(SET_RE);
    if (set && cur) {
      cur.sets.push(parseSet(Number(set[1]), set[2]));
      continue;
    }
    const ex = l.match(EXERCISE_RE);
    if (ex) {
      cur = { order: Number(ex[1]), name: ex[2].trim(), sets: [] };
      exercises.push(cur);
    }
    // Lo demás (título, fecha, resumen, notas, enlace) no hace falta.
  }

  return { title, weekday, sessionHint: hint ? Number(hint[1]) : null, exercises: exercises.filter((e) => e.sets.length > 0) };
}

export interface SetCount {
  /** Series efectivas propuestas. */
  effective: number;
  inLyfta: number;
  warmup: number;
  feeder: number;
  empty: number;
  /** Pares izquierda + derecha: cada uno cuenta 1. */
  pairs: number;
  /** Series de un solo lado sin pareja: no cuentan. */
  orphans: number;
  techniques: Partial<Record<SetTag, number>>;
}

/**
 * Reglas del proyecto (Sistema/Nomenclatura y porcentajes de series):
 * - No cuentan las de calentamiento ni las feeder (aproximación), ni las vacías o con 0 reps.
 * - Unilateral: izquierda + derecha = 1 serie. Una serie de un lado sin pareja no cuenta.
 * - Todo lo demás cuenta 1, también Myo Reps (rest-pause), drop set, negativas, parciales, fallo, top y back-off.
 */
export function countEffective(ex: LyftaExercise): SetCount {
  const c: SetCount = { effective: 0, inLyfta: ex.sets.length, warmup: 0, feeder: 0, empty: 0, pairs: 0, orphans: 0, techniques: {} };
  let left = 0;
  let right = 0;
  let normal = 0;
  for (const s of ex.sets) {
    if (!s.done) c.empty++;
    else if (s.tags.includes('warmup')) c.warmup++;
    else if (s.tags.includes('feeder')) c.feeder++;
    else {
      if (s.tags.includes('left')) left++;
      else if (s.tags.includes('right')) right++;
      else normal++;
      for (const t of s.tags) if (t !== 'left' && t !== 'right') c.techniques[t] = (c.techniques[t] ?? 0) + 1;
    }
  }
  c.pairs = Math.min(left, right);
  c.orphans = left + right - 2 * c.pairs;
  c.effective = normal + c.pairs;
  return c;
}
