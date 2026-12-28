import { BBOX_BACK, BBOX_FRONT, LABEL_ANCHORS, type LabelColumn } from '../data/bodyAnchors';
import type { BodyRegion } from '../data/bodyMap';
import type { Credits } from '../data/exercises';
import { MUSCLES, type Muscle, type MuscleId } from '../data/muscles';
import { BODY_OFF, type BodyView } from './bodyRegions';
import type { Session } from './types';
import { round1, statusOf, type Contribution, type MuscleVolume } from './volume';

const EPS = 0.05;

// ---------- Color del mapa de la semana ----------

/** Meta mínima cubierta en cuatro pasos de un mismo azul (menos del 50 %, 50–79 %, 80–99 %, cumplida). */
export const COVER_STEPS = ['#6aabf1', '#3d88e0', '#1f5fb4', '#0e3d7e'] as const;
/** Grupo trabajado que no tiene meta mínima. */
export const NO_TARGET_FILL = '#b7c0cc';

/** 'none' = no recibe series; 'sin' = recibe pero no tiene meta; 0–3 = paso de la meta cubierta. */
export type Cover = 'none' | 'sin' | 0 | 1 | 2 | 3;

export function coverOf(total: number, min: number | null): Cover {
  if (total <= EPS) return 'none';
  if (min == null) return 'sin';
  if (total >= min - EPS) return 3;
  // Sumas como 4 × 0.3 + 3 × 0.3 + 3 × 0.3 dan 2.9999…: se redondea antes de comparar con los cortes.
  const p = round1(total) / min;
  return p < 0.5 ? 0 : p < 0.8 ? 1 : 2;
}

export const coverFill = (c: Cover): string => (c === 'none' ? BODY_OFF : c === 'sin' ? NO_TARGET_FILL : COVER_STEPS[c]);

/** Porcentaje de la meta mínima, redondeado (null sin meta). */
export const coverPct = (total: number, min: number | null): number | null =>
  min == null || min <= 0 ? null : Math.round((total / min) * 100);

/**
 * Qué grupos caen en cada región del dibujo, en orden de prioridad: el primero visible y con meta la pinta.
 * El deltoide de frente es del hombro anterior y el de espalda del posterior; el hombro lateral no tiene zona
 * propia y lleva su color en la etiqueta. El rombo de la espalda es de la espalda alta/media.
 */
export const REGION_MUSCLES: Record<BodyView, Partial<Record<BodyRegion, MuscleId[]>>> = {
  front: {
    trapezius: ['trap'],
    delts: ['hant', 'hlat'],
    chest: ['pec'],
    biceps: ['bic'],
    triceps: ['tri'],
    forearms: ['ante'],
    abs: ['abd'],
    obliques: ['obl', 'crot', 'cant'],
    quads: ['cuad'],
    adductors: ['adu'],
    tibialis: ['tib'],
    calves: ['pant'],
  },
  back: {
    trapezius: ['esp', 'trap'],
    scapular: ['esp'],
    delts: ['hpos', 'hlat'],
    lats: ['dor'],
    triceps: ['tri'],
    forearms: ['ante'],
    lowerBack: ['lum'],
    glutes: ['glu'],
    hamstrings: ['isq'],
    adductors: ['adu'],
    calves: ['pant'],
  },
};

/** Grupos visibles de una región, en orden de prioridad (tocarla otra vez pasa al siguiente). */
export function regionCandidates(view: BodyView, region: BodyRegion, visible: ReadonlySet<MuscleId>): MuscleId[] {
  return (REGION_MUSCLES[view][region] ?? []).filter((id) => visible.has(id));
}

/** El grupo que pinta la región: el primero visible con meta; si ninguno la tiene, el primero visible. */
export function regionOwner(
  view: BodyView,
  region: BodyRegion,
  visible: ReadonlySet<MuscleId>,
  muscleOf: (id: MuscleId) => Muscle,
): MuscleId | null {
  const c = regionCandidates(view, region, visible);
  return c.find((id) => muscleOf(id).min != null) ?? c[0] ?? null;
}

/** Lo que el mapa muestra de cada grupo: la semana entera o solo lo que aporta una sesión. */
export interface MapRow {
  muscle: Muscle;
  total: number;
  parts: Contribution[];
}

export function mapRows(volume: Record<MuscleId, MuscleVolume>, ids: MuscleId[], session: number | null): Record<MuscleId, MapRow> {
  const out = {} as Record<MuscleId, MapRow>;
  for (const id of ids) {
    const mv = volume[id];
    const parts = session == null ? mv.parts : mv.parts.filter((p) => p.sessionIndex === session);
    out[id] = { muscle: mv.muscle, parts, total: session == null ? mv.total : parts.reduce((a, p) => a + p.value, 0) };
  }
  return out;
}

export interface MapFills {
  front: Map<BodyRegion, string>;
  back: Map<BodyRegion, string>;
  /** Color de cada grupo visible, también el de los que no tienen zona propia (para su etiqueta). */
  muscle: Partial<Record<MuscleId, string>>;
}

export function mapFills(rows: Record<MuscleId, MapRow>, ids: MuscleId[]): MapFills {
  const visible = new Set(ids);
  const muscle: Partial<Record<MuscleId, string>> = {};
  for (const id of ids) muscle[id] = coverFill(coverOf(rows[id].total, rows[id].muscle.min));
  const paint = (view: BodyView) => {
    const m = new Map<BodyRegion, string>();
    for (const region of Object.keys(REGION_MUSCLES[view]) as BodyRegion[]) {
      const owner = regionOwner(view, region, visible, (id) => rows[id].muscle);
      if (owner) m.set(region, muscle[owner]!);
    }
    return m;
  };
  return { front: paint('front'), back: paint('back'), muscle };
}

// ---------- Mapa grande con etiquetas ----------

/** Lienzo del mapa grande, en sus propias unidades: se escala entero con el ancho disponible. */
export const MAP_W = 1180;
export const MAP_H = 660;
const FIG_TOP = 20;
const FIG_H = 620;
const FIG_X: Record<BodyView, number> = { front: 170, back: 700 };
export const FIG_SCALE = FIG_H / 1448;

/** Transformación de cada figura del dibujo (viewBox de 1448 de alto) dentro del lienzo. */
export const FIG_TRANSFORM: Record<BodyView, string> = {
  front: `translate(${FIG_X.front} ${FIG_TOP}) scale(${FIG_SCALE})`,
  back: `translate(${FIG_X.back} ${FIG_TOP}) scale(${FIG_SCALE}) translate(-724 0)`,
};
/** Centro horizontal de cada figura, para su rótulo. */
export const FIG_CENTER: Record<BodyView, number> = { front: FIG_X.front + 362 * FIG_SCALE, back: FIG_X.back + 362 * FIG_SCALE };

/** Caja de las etiquetas de cada columna: x de su borde izquierdo y ancho. La línea llega a `edge`. */
export const LABEL_BOX: Record<LabelColumn, { x: number; w: number; edge: number; elbow: number; align: 'left' | 'right' }> = {
  left: { x: 0, w: 146, edge: 150, elbow: 166, align: 'right' },
  mid: { x: 504, w: 188, edge: 500, elbow: 484, align: 'left' },
  right: { x: 1034, w: 146, edge: 1030, elbow: 1014, align: 'left' },
};

const LABEL_GAP = 58;
const LABEL_TOP = 32;
const LABEL_BOTTOM = FIG_TOP + FIG_H - 24;

/** Punto del dibujo al que apunta la etiqueta de un grupo, en unidades del lienzo. */
export function anchorPoint(id: MuscleId): { x: number; y: number } {
  const a = LABEL_ANCHORS[id];
  const box = (a.view === 'front' ? BBOX_FRONT : BBOX_BACK)[a.region]!;
  const bx = box[0] + box[2] * a.fx - (a.view === 'back' ? 724 : 0);
  const by = box[1] + box[3] * a.fy;
  return { x: FIG_X[a.view] + bx * FIG_SCALE, y: FIG_TOP + by * FIG_SCALE };
}

export interface PlacedLabel {
  id: MuscleId;
  column: LabelColumn;
  /** Punto del dibujo. */
  ax: number;
  ay: number;
  /** Altura del centro de la etiqueta. */
  y: number;
}

/**
 * Reparte las etiquetas de cada columna: en el orden de sus puntos de arriba abajo, cada una lo más cerca
 * posible de su punto y nunca a menos de LABEL_GAP de la anterior. Si la última se sale por abajo, la
 * columna sube entera.
 */
export function placeLabels(ids: MuscleId[]): PlacedLabel[] {
  const out: PlacedLabel[] = [];
  for (const column of ['left', 'mid', 'right'] as LabelColumn[]) {
    const pts = ids
      .filter((id) => LABEL_ANCHORS[id].column === column)
      .map((id) => ({ id, ...anchorPoint(id) }))
      .sort((a, b) => a.y - b.y);
    if (pts.length === 0) continue;
    const ys = pts.map((p) => p.y);
    ys[0] = Math.max(ys[0], LABEL_TOP);
    for (let i = 1; i < ys.length; i++) ys[i] = Math.max(ys[i], ys[i - 1] + LABEL_GAP);
    const over = ys[ys.length - 1] - LABEL_BOTTOM;
    if (over > 0) {
      ys[ys.length - 1] -= over;
      for (let i = ys.length - 2; i >= 0; i--) ys[i] = Math.min(ys[i], ys[i + 1] - LABEL_GAP);
    }
    pts.forEach((p, i) => out.push({ id: p.id, column, ax: p.x, ay: p.y, y: ys[i] }));
  }
  return out;
}

// ---------- Listas ----------

/** Los grupos con más series por debajo de su meta mínima, de mayor a menor faltante. */
export function mostMissing(volume: Record<MuscleId, MuscleVolume>, ids: MuscleId[], n = 5): { id: MuscleId; gap: number }[] {
  return ids
    .map((id) => ({ id, status: statusOf(volume[id].muscle, volume[id].total) }))
    .filter((r) => r.status.kind === 'falta')
    .sort((a, b) => b.status.gap - a.status.gap || MUSCLES.findIndex((m) => m.id === a.id) - MUSCLES.findIndex((m) => m.id === b.id))
    .slice(0, n)
    .map((r) => ({ id: r.id, gap: r.status.gap }));
}

/** Músculo que se muestra al abrir el mapa: el que más falta; si no falta nada, el primero con series. */
export function defaultMuscle(volume: Record<MuscleId, MuscleVolume>, ids: MuscleId[]): MuscleId {
  return mostMissing(volume, ids, 1)[0]?.id ?? ids.find((id) => volume[id].total > EPS) ?? ids[0];
}

// ---------- Ejercicios en la semana ----------

export interface WeekUse {
  sessionIndex: number;
  sets: number;
}

/** En qué sesiones está cada ejercicio y con cuántas series (sumadas si se repite en la misma sesión). */
export function weekUse(sessions: Session[]): Map<string, WeekUse[]> {
  const out = new Map<string, WeekUse[]>();
  sessions.forEach((s, sessionIndex) => {
    for (const item of s.items) {
      const list = out.get(item.exerciseId) ?? [];
      const hit = list.find((u) => u.sessionIndex === sessionIndex);
      if (hit) hit.sets += item.sets;
      else list.push({ sessionIndex, sets: item.sets });
      out.set(item.exerciseId, list);
    }
  });
  return out;
}

/** Lo que el ejercicio suma a cada grupo en la semana (series × crédito), de mayor a menor. */
export function weekAdds(uses: WeekUse[], credits: Credits): [MuscleId, number][] {
  const sets = uses.reduce((a, u) => a + u.sets, 0);
  return (Object.entries(credits) as [MuscleId, number][])
    .map(([id, c]) => [id, sets * c] as [MuscleId, number])
    .sort((a, b) => b[1] - a[1]);
}

/** Grupos cuyo volumen de la semana sale entero de este ejercicio. */
export function onlySourceOf(exerciseId: string, volume: Record<MuscleId, MuscleVolume>, credits: Credits): MuscleId[] {
  return (Object.keys(credits) as MuscleId[]).filter((id) => {
    const mv = volume[id];
    return mv && mv.total > EPS && mv.parts.every((p) => p.exerciseId === exerciseId);
  });
}

/** El grupo al que más acredita el ejercicio (a igual crédito, el primero del sistema). */
export function principalMuscle(credits: Credits): MuscleId | null {
  let best: MuscleId | null = null;
  for (const m of MUSCLES) {
    const c = credits[m.id];
    if (c != null && (best == null || c > credits[best]!)) best = m.id;
  }
  return best;
}
