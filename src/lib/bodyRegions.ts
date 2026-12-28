import type { BodyRegion } from '../data/bodyMap';
import type { Credits } from '../data/exercises';
import type { MuscleId } from '../data/muscles';

export type BodyView = 'front' | 'back';

/** 3 = principal (100 %), 2 = secundario (50–60 %), 1 = asistencia (30 %). */
export type Level = 1 | 2 | 3;
export const levelOf = (credit: number): Level => (credit >= 0.995 ? 3 : credit >= 0.495 ? 2 : 1);

/** Fondo de las fichas: tres pasos de un mismo azul, validados como rampa ordinal. */
export const LEVEL_FILL: Record<Level, string> = { 1: '#6aabf1', 2: '#2370cd', 3: '#0e3d7e' };

/** Colores fijos del dibujo. */
export const BODY_OFF = '#e9edf1';
export const BODY_SKIN = '#f3f5f8';
export const BODY_HAIR = '#d6dce4';

/** Dónde se pinta cada grupo del sistema. El hombro lateral se ve de frente y de espalda; la rotación y la
 * antirrotación, en los oblicuos. La espalda alta/media incluye el trapecio medio e inferior, así que comparte
 * con el trapecio el rombo de la espalda. Los aductores se ven por dentro del muslo, de frente y de espalda. */
export const REGIONS: Record<MuscleId, Partial<Record<BodyView, BodyRegion[]>>> = {
  cuad: { front: ['quads'] },
  isq: { back: ['hamstrings'] },
  glu: { back: ['glutes'] },
  adu: { front: ['adductors'], back: ['adductors'] },
  pant: { front: ['calves'], back: ['calves'] },
  tib: { front: ['tibialis'] },
  dor: { back: ['lats'] },
  esp: { back: ['scapular', 'trapezius'] },
  trap: { front: ['trapezius'], back: ['trapezius'] },
  lum: { back: ['lowerBack'] },
  pec: { front: ['chest'] },
  hant: { front: ['delts'] },
  hlat: { front: ['delts'], back: ['delts'] },
  hpos: { back: ['delts'] },
  bic: { front: ['biceps'] },
  tri: { front: ['triceps'], back: ['triceps'] },
  ante: { front: ['forearms'], back: ['forearms'] },
  cant: { front: ['obliques'] },
  crot: { front: ['obliques'] },
  abd: { front: ['abs'] },
  obl: { front: ['obliques'] },
};

/** Partes del dibujo que no son músculo. */
export const SKIN = new Set<BodyRegion>(['head', 'neck', 'hands', 'feet', 'knees', 'ankles']);

/** Nivel de cada región del dibujo: el mayor de los grupos que caen en ella. */
export function regionLevels(credits: Credits) {
  const front = new Map<BodyRegion, Level>();
  const back = new Map<BodyRegion, Level>();
  for (const [id, c] of Object.entries(credits) as [MuscleId, number][]) {
    const lv = levelOf(c);
    for (const r of REGIONS[id].front ?? []) front.set(r, Math.max(front.get(r) ?? 0, lv) as Level);
    for (const r of REGIONS[id].back ?? []) back.set(r, Math.max(back.get(r) ?? 0, lv) as Level);
  }
  return { front, back };
}
