// Grupos musculares del sistema de series y sus metas semanales.
// min = meta mínima de series por semana; max = techo del rango (si lo hay).
// Un grupo sin min no tiene meta: se cuenta, pero no entra en la validación.
// freq = sesiones por semana en las que el grupo debe recibir trabajo (tabla de la Rutina v3, ago 2026); null = sin meta.

export type MuscleId =
  | 'cuad' | 'isq' | 'glu' | 'adu' | 'pant' | 'tib'
  | 'dor' | 'esp' | 'trap' | 'lum'
  | 'pec' | 'hant' | 'hlat' | 'hpos'
  | 'bic' | 'tri' | 'ante'
  | 'cant' | 'crot' | 'abd' | 'obl';

export type MuscleGroup = 'Pierna' | 'Espalda' | 'Pecho y hombro' | 'Brazos' | 'Core';

export interface Muscle {
  id: MuscleId;
  name: string;
  short: string;
  group: MuscleGroup;
  min: number | null;
  max: number | null;
  freq: number | null;
}

export const MUSCLES: Muscle[] = [
  { id: 'cuad', name: 'Cuádriceps', short: 'Cuádr.', group: 'Pierna', min: 14, max: null, freq: 2 },
  { id: 'isq', name: 'Isquiotibiales', short: 'Isquios', group: 'Pierna', min: 12, max: null, freq: 2 },
  { id: 'glu', name: 'Glúteo', short: 'Glúteo', group: 'Pierna', min: 14, max: null, freq: 2 },
  // Aductores (27 dic 2026): hasta entonces la aducción contaba como Glúteo 50 por no tener grupo. Meta de partida.
  { id: 'adu', name: 'Aductores', short: 'Aduct.', group: 'Pierna', min: 6, max: null, freq: 1 },
  { id: 'pant', name: 'Pantorrillas', short: 'Pantorr.', group: 'Pierna', min: 6, max: null, freq: 2 },
  { id: 'tib', name: 'Tibial anterior', short: 'Tibial', group: 'Pierna', min: 4, max: 6, freq: 2 },
  { id: 'dor', name: 'Dorsales', short: 'Dorsales', group: 'Espalda', min: 10, max: null, freq: 3 },
  { id: 'esp', name: 'Espalda alta/media', short: 'Esp. alta', group: 'Espalda', min: 10, max: null, freq: 2 },
  { id: 'trap', name: 'Trapecio', short: 'Trapecio', group: 'Espalda', min: 6, max: 8, freq: 1 },
  { id: 'lum', name: 'Espalda baja', short: 'Esp. baja', group: 'Espalda', min: null, max: null, freq: 1 },
  { id: 'pec', name: 'Pecho', short: 'Pecho', group: 'Pecho y hombro', min: 10, max: 12, freq: 2 },
  { id: 'hant', name: 'Hombro anterior', short: 'H. ant.', group: 'Pecho y hombro', min: 6, max: null, freq: 2 },
  { id: 'hlat', name: 'Hombro lateral', short: 'H. lat.', group: 'Pecho y hombro', min: 8, max: null, freq: 2 },
  { id: 'hpos', name: 'Hombro posterior', short: 'H. post.', group: 'Pecho y hombro', min: 6, max: null, freq: 2 },
  { id: 'bic', name: 'Bíceps', short: 'Bíceps', group: 'Brazos', min: null, max: null, freq: null },
  { id: 'tri', name: 'Tríceps', short: 'Tríceps', group: 'Brazos', min: null, max: null, freq: 1 },
  { id: 'ante', name: 'Antebrazo', short: 'Antebr.', group: 'Brazos', min: 12, max: null, freq: 2 },
  { id: 'cant', name: 'Core anti-rotación', short: 'Anti-rot.', group: 'Core', min: 6, max: null, freq: 2 },
  { id: 'crot', name: 'Core rotacional', short: 'Rotac.', group: 'Core', min: 6, max: null, freq: 2 },
  { id: 'abd', name: 'Abdomen', short: 'Abdomen', group: 'Core', min: null, max: null, freq: null },
  { id: 'obl', name: 'Oblicuos', short: 'Oblicuos', group: 'Core', min: null, max: null, freq: null },
];

export const MUSCLE_BY_ID: Record<MuscleId, Muscle> = Object.fromEntries(
  MUSCLES.map((m) => [m.id, m]),
) as Record<MuscleId, Muscle>;

export const GROUPS: MuscleGroup[] = ['Pierna', 'Espalda', 'Pecho y hombro', 'Brazos', 'Core'];

/** Nombres en inglés para la versión de la app que usa la nomenclatura de Lyfta. */
export const MUSCLE_EN: Record<MuscleId, { name: string; short: string }> = {
  cuad: { name: 'Quadriceps', short: 'Quads' },
  isq: { name: 'Hamstrings', short: 'Hams' },
  glu: { name: 'Glutes', short: 'Glutes' },
  adu: { name: 'Adductors', short: 'Adductors' },
  pant: { name: 'Calves', short: 'Calves' },
  tib: { name: 'Tibialis anterior', short: 'Tibialis' },
  dor: { name: 'Lats', short: 'Lats' },
  esp: { name: 'Upper/mid back', short: 'Upper back' },
  trap: { name: 'Traps', short: 'Traps' },
  lum: { name: 'Lower back', short: 'Low back' },
  pec: { name: 'Chest', short: 'Chest' },
  hant: { name: 'Front delts', short: 'Front delt' },
  hlat: { name: 'Side delts', short: 'Side delt' },
  hpos: { name: 'Rear delts', short: 'Rear delt' },
  bic: { name: 'Biceps', short: 'Biceps' },
  tri: { name: 'Triceps', short: 'Triceps' },
  ante: { name: 'Forearms', short: 'Forearm' },
  cant: { name: 'Core anti-rotation', short: 'Anti-rot.' },
  crot: { name: 'Core rotation', short: 'Rotation' },
  abd: { name: 'Abs', short: 'Abs' },
  obl: { name: 'Obliques', short: 'Obliques' },
};

export const GROUP_EN: Record<MuscleGroup, string> = {
  Pierna: 'Legs',
  Espalda: 'Back',
  'Pecho y hombro': 'Chest & shoulders',
  Brazos: 'Arms',
  Core: 'Core',
};
