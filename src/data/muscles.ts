// Grupos musculares del sistema de series y sus metas semanales.
// min = meta mínima de series por semana; max = techo del rango (si lo hay).
// Un grupo sin min no tiene meta: se cuenta, pero no entra en la validación.

export type MuscleId =
  | 'cuad' | 'isq' | 'glu' | 'pant' | 'tib'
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
}

export const MUSCLES: Muscle[] = [
  { id: 'cuad', name: 'Cuádriceps', short: 'Cuádr.', group: 'Pierna', min: 14, max: null },
  { id: 'isq', name: 'Isquiotibiales', short: 'Isquios', group: 'Pierna', min: 12, max: null },
  { id: 'glu', name: 'Glúteo', short: 'Glúteo', group: 'Pierna', min: 14, max: null },
  { id: 'pant', name: 'Pantorrillas', short: 'Pantorr.', group: 'Pierna', min: 6, max: null },
  { id: 'tib', name: 'Tibial anterior', short: 'Tibial', group: 'Pierna', min: 4, max: 6 },
  { id: 'dor', name: 'Dorsales', short: 'Dorsales', group: 'Espalda', min: 10, max: null },
  { id: 'esp', name: 'Espalda alta/media', short: 'Esp. alta', group: 'Espalda', min: 10, max: null },
  { id: 'trap', name: 'Trapecio', short: 'Trapecio', group: 'Espalda', min: 6, max: 8 },
  { id: 'lum', name: 'Espalda baja', short: 'Esp. baja', group: 'Espalda', min: null, max: null },
  { id: 'pec', name: 'Pecho', short: 'Pecho', group: 'Pecho y hombro', min: 10, max: 12 },
  { id: 'hant', name: 'Hombro anterior', short: 'H. ant.', group: 'Pecho y hombro', min: 6, max: null },
  { id: 'hlat', name: 'Hombro lateral', short: 'H. lat.', group: 'Pecho y hombro', min: 8, max: null },
  { id: 'hpos', name: 'Hombro posterior', short: 'H. post.', group: 'Pecho y hombro', min: 6, max: null },
  { id: 'bic', name: 'Bíceps', short: 'Bíceps', group: 'Brazos', min: null, max: null },
  { id: 'tri', name: 'Tríceps', short: 'Tríceps', group: 'Brazos', min: null, max: null },
  { id: 'ante', name: 'Antebrazo', short: 'Antebr.', group: 'Brazos', min: 12, max: null },
  { id: 'cant', name: 'Core anti-rotación', short: 'Anti-rot.', group: 'Core', min: 6, max: null },
  { id: 'crot', name: 'Core rotacional', short: 'Rotac.', group: 'Core', min: 6, max: null },
  { id: 'abd', name: 'Abdomen', short: 'Abdomen', group: 'Core', min: null, max: null },
  { id: 'obl', name: 'Oblicuos', short: 'Oblicuos', group: 'Core', min: null, max: null },
];

export const MUSCLE_BY_ID: Record<MuscleId, Muscle> = Object.fromEntries(
  MUSCLES.map((m) => [m.id, m]),
) as Record<MuscleId, Muscle>;

export const GROUPS: MuscleGroup[] = ['Pierna', 'Espalda', 'Pecho y hombro', 'Brazos', 'Core'];
