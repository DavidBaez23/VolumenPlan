import type { BodyRegion } from './bodyMap';
import type { MuscleId } from './muscles';

// Caja de cada región del dibujo (x, y, ancho, alto), medida con getBBox en el navegador sobre bodyMap.ts.
// Coordenadas del viewBox: el frente va de x 0 a 724 y la espalda de 724 a 1448. Cada caja junta el lado
// izquierdo y el derecho de la región.
type Box = readonly [number, number, number, number];

export const BBOX_FRONT: Partial<Record<BodyRegion, Box>> = {
  abs: [306.0, 428.4, 116.3, 287.4],
  adductors: [274.5, 647.3, 179.5, 251.3],
  biceps: [181.8, 406.3, 364.5, 86.5],
  calves: [250.8, 1008.2, 226.3, 223.4],
  chest: [255.2, 317.4, 217.6, 117.7],
  delts: [194.8, 303.0, 338.5, 93.7],
  forearms: [125.7, 498.7, 476.6, 187.8],
  obliques: [255.7, 417.1, 216.6, 240.5],
  quads: [241.3, 667.1, 245.4, 280.8],
  tibialis: [259.8, 973.2, 208.4, 228.2],
  trapezius: [284.1, 279.8, 159.8, 31.4],
  triceps: [200.7, 384.9, 326.8, 129.3],
};

export const BBOX_BACK: Partial<Record<BodyRegion, Box>> = {
  adductors: [1039.3, 783.8, 88.5, 79.2],
  calves: [970.3, 971.6, 226.6, 318.1],
  delts: [914.2, 310.4, 338.5, 87.1],
  forearms: [838.7, 518.3, 489.6, 169.9],
  glutes: [976.3, 618.8, 214.0, 159.0],
  hamstrings: [962.0, 740.9, 242.8, 265.3],
  lats: [956.0, 359.9, 254.7, 225.4],
  lowerBack: [983.7, 487.1, 199.3, 151.8],
  scapular: [961.8, 322.8, 243.3, 74.9],
  trapezius: [1002.9, 297.3, 161.4, 175.5],
  triceps: [898.8, 381.7, 369.5, 152.8],
};

/** Columna de etiquetas del mapa grande: a la izquierda del frente, entre las dos figuras o a la derecha de la espalda. */
export type LabelColumn = 'left' | 'mid' | 'right';

export interface LabelAnchor {
  view: 'front' | 'back';
  region: BodyRegion;
  /** Punto de la caja al que apunta la línea, en fracción del ancho y del alto. */
  fx: number;
  fy: number;
  column: LabelColumn;
}

/** A qué punto del dibujo apunta la etiqueta de cada grupo. Los lados de la caja se eligen para que la línea
 * llegue a su columna sin cruzar el cuerpo. */
export const LABEL_ANCHORS: Record<MuscleId, LabelAnchor> = {
  trap: { view: 'front', region: 'trapezius', fx: 0.3, fy: 0.5, column: 'left' },
  hant: { view: 'front', region: 'delts', fx: 0.12, fy: 0.45, column: 'left' },
  hlat: { view: 'front', region: 'delts', fx: 0.02, fy: 0.7, column: 'left' },
  bic: { view: 'front', region: 'biceps', fx: 0.1, fy: 0.5, column: 'left' },
  ante: { view: 'front', region: 'forearms', fx: 0.08, fy: 0.5, column: 'left' },
  adu: { view: 'front', region: 'adductors', fx: 0.25, fy: 0.35, column: 'left' },

  pec: { view: 'front', region: 'chest', fx: 0.72, fy: 0.45, column: 'mid' },
  abd: { view: 'front', region: 'abs', fx: 0.6, fy: 0.28, column: 'mid' },
  obl: { view: 'front', region: 'obliques', fx: 0.9, fy: 0.7, column: 'mid' },
  crot: { view: 'front', region: 'obliques', fx: 0.88, fy: 0.45, column: 'mid' },
  cant: { view: 'front', region: 'obliques', fx: 0.86, fy: 0.88, column: 'mid' },
  cuad: { view: 'front', region: 'quads', fx: 0.85, fy: 0.45, column: 'mid' },
  tib: { view: 'front', region: 'tibialis', fx: 0.88, fy: 0.5, column: 'mid' },

  hpos: { view: 'back', region: 'delts', fx: 0.92, fy: 0.5, column: 'right' },
  esp: { view: 'back', region: 'trapezius', fx: 0.62, fy: 0.55, column: 'right' },
  tri: { view: 'back', region: 'triceps', fx: 0.9, fy: 0.5, column: 'right' },
  dor: { view: 'back', region: 'lats', fx: 0.85, fy: 0.55, column: 'right' },
  lum: { view: 'back', region: 'lowerBack', fx: 0.7, fy: 0.5, column: 'right' },
  glu: { view: 'back', region: 'glutes', fx: 0.8, fy: 0.5, column: 'right' },
  isq: { view: 'back', region: 'hamstrings', fx: 0.8, fy: 0.45, column: 'right' },
  pant: { view: 'back', region: 'calves', fx: 0.85, fy: 0.4, column: 'right' },
};
