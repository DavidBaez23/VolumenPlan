import type { MuscleId } from './muscles';

// Créditos por ejercicio: fracción de serie que recibe cada grupo.
// 1 = motor principal (100%), 0.5-0.6 = secundario fuerte, 0.3 = asistencia.
// Fuente: "Sistema/Nomenclatura y porcentajes de series" y los créditos del Bloque Leicester.
// El antebrazo indirecto de jalones y remos (20%) no se incluye: la meta de antebrazo
// se mide solo con trabajo directo.

export type Credits = Partial<Record<MuscleId, number>>;

export interface Exercise {
  id: string;
  name: string;
  credits: Credits;
  /** Otros nombres con los que se busca (Lyfta, variantes). */
  aka?: string[];
}

const pulldown: Credits = { dor: 1, bic: 0.5, esp: 0.3 };
const flatPress: Credits = { pec: 1, hant: 0.5, tri: 0.5 };
const quadCompound: Credits = { cuad: 1, glu: 0.3 };

export const EXERCISES: Exercise[] = [
  // Jalón y remo
  { id: 'jalon', name: 'Jalón al pecho', credits: pulldown, aka: ['Cable Lat Pulldown', 'Cable Wide-Grip Lat Pulldown'] },
  { id: 'frontPulldown', name: 'Front Pulldown', credits: pulldown, aka: ['Lever Front Pulldown'] },
  { id: 'lateralWidePulldown', name: 'Lateral Wide Pulldown', credits: pulldown, aka: ['Lever Lateral Wide Pulldown'] },
  { id: 'jalonVbar', name: 'Jalón con V-bar', credits: pulldown, aka: ['Cable Lateral Pulldown with V-bar'] },
  { id: 'dominadaProna', name: 'Dominada prona', credits: { dor: 1, bic: 0.5, esp: 0.3 }, aka: ['Pull-up'] },
  { id: 'dominadaSupina', name: 'Dominada supina', credits: { dor: 1, bic: 0.6, esp: 0.3 }, aka: ['Chin-up'] },
  { id: 'gironda', name: 'Remo Gironda', credits: { dor: 1, esp: 0.5, bic: 0.5 }, aka: ['Cable Seated Row'] },
  { id: 'remoAbierto', name: 'Remo sentado, agarre abierto', credits: { esp: 1, hpos: 0.5, bic: 0.5 }, aka: ['Remo codos abiertos', 'Seated Wide Grip Row', 'Cable Seated Wide grip Row'] },
  { id: 'pronatedRow', name: 'Pronated Grip Row', credits: { esp: 1, hpos: 0.5, bic: 0.5 }, aka: ['Lever Pronated Grip Seated Row'] },
  { id: 'remoMancuernas', name: 'Remo inclinado con mancuernas', credits: { esp: 1, hpos: 0.3, bic: 0.5 } },
  { id: 'remoDoubleD', name: 'Remo Wide Double D Handle', credits: { esp: 1, hpos: 0.3, bic: 0.5 } },
  { id: 'kelso', name: 'Kelso Shrugs', credits: { esp: 1 } },
  { id: 'pullover', name: 'Pull over unilateral', credits: { dor: 1, tri: 0.2 } },

  // Empuje y hombro
  { id: 'pressInclinado', name: 'Press inclinado con mancuernas', credits: flatPress },
  { id: 'pressPlano', name: 'Dumbbell Flat Press', credits: flatPress, aka: ['Press plano con mancuernas'] },
  { id: 'smithIncline', name: 'Smith Incline Bench Press', credits: flatPress },
  { id: 'inclineChestPress', name: 'Incline Chest Press (máquina)', credits: flatPress, aka: ['Lever Incline Chest Press'] },
  { id: 'declinePress', name: 'Lever Decline Chest Press', credits: { pec: 1, tri: 0.5 } },
  { id: 'landmine', name: 'Landmine Press', credits: { hant: 1, pec: 0.5, tri: 0.5 }, aka: ['Landmine Single Arm Press'] },
  { id: 'seatedFly', name: 'Seated Fly', credits: { pec: 1 }, aka: ['Machine Seated Fly', 'Lever Seated Fly'] },
  { id: 'pecDeck', name: 'Pec Deck de codos', credits: { pec: 1 }, aka: ['Lever Pec Deck Fly'] },
  { id: 'inclineFly', name: 'Incline Fly', credits: { pec: 1 } },
  { id: 'fondos', name: 'Fondos en paralelas', credits: { tri: 1, pec: 0.5 } },
  { id: 'reverseFly', name: 'Reverse fly', credits: { hpos: 1, esp: 0.5 }, aka: ['Machine Seated Reverse Fly', 'Lever Seated Reverse Fly', 'Reverse fly en polea'] },
  { id: 'facePull', name: 'Face Pull', credits: { hpos: 1, esp: 0.5 } },
  { id: 'shoulderPress', name: 'DB Shoulder Press', credits: { hant: 1 }, aka: ['Press de hombro con mancuernas'] },
  { id: 'lateralPolea', name: 'Lateral en polea', credits: { hlat: 1 }, aka: ['Cable Leaning Lateral Raise'] },
  { id: 'lateralMancuerna', name: 'Lateral con mancuernas', credits: { hlat: 1 }, aka: ['DB Lateral Raise'] },
  { id: 'lateralMaquina', name: 'Lateral en máquina', credits: { hlat: 1 }, aka: ['Lever Lateral Raise'] },
  { id: 'pushdownBarra', name: 'Pushdown con barra', credits: { tri: 1 }, aka: ['Triceps Pushdown'] },
  { id: 'pushdownCuerda', name: 'Pushdown con cuerda', credits: { tri: 1 } },
  { id: 'trasnuca', name: 'Trasnuca', credits: { tri: 1 }, aka: ['Overhead Tricep Extension', 'Cable Overhead Triceps Extension'] },
  { id: 'katana', name: 'Extensión Katana', credits: { tri: 1 } },

  // Brazo, antebrazo y trapecio
  { id: 'bayesian', name: 'Curl bayesiano', credits: { bic: 1 } },
  { id: 'scott', name: 'Curl en Scott', credits: { bic: 1 } },
  { id: 'curlSupinado', name: 'Curl de bíceps supinado', credits: { bic: 1 } },
  { id: 'hammer', name: 'DB Hammer Curl', credits: { bic: 1, ante: 0.5 }, aka: ['Curl martillo'] },
  { id: 'curlInverso', name: 'Curl inverso en polea', credits: { ante: 1, bic: 0.3 }, aka: ['Curl prono', 'Cable Reverse Curl', 'Biceps Curl Reverse'] },
  { id: 'wristCurl', name: 'Curl de muñeca', credits: { ante: 1 }, aka: ['Wrist Curl', 'Cable Standing Wrist Curl'] },
  { id: 'wristExt', name: 'Extensión de muñeca', credits: { ante: 1 }, aka: ['Wrist Extension'] },
  { id: 'kbSupinacion', name: 'Supinación con KB', credits: { ante: 1 } },
  { id: 'kbPronacion', name: 'Pronación con KB', credits: { ante: 1 } },
  { id: 'farmer', name: 'Farmer carry', credits: { ante: 1, trap: 0.3 }, aka: ['Kettlebell Farmers Carry'] },
  { id: 'shrugs', name: 'DB Shrugs', credits: { trap: 1, esp: 0.3 }, aka: ['Encogimientos', 'Shrug'] },

  // Pierna
  { id: 'hack', name: 'Sled Hack Squat', credits: quadCompound, aka: ['Hack Squat'] },
  { id: 'powerSquat', name: 'Power Squat', credits: quadCompound, aka: ['V-Squat'] },
  { id: 'prensa45', name: 'Prensa 45°', credits: quadCompound, aka: ['Sled 45° Leg Press'] },
  { id: 'prensaHSR', name: 'Prensa HSR', credits: quadCompound },
  { id: 'prensaHorizontal', name: 'Prensa horizontal', credits: { cuad: 1, glu: 0.2 }, aka: ['Lever Seated Horizontal Leg Press'] },
  { id: 'legExt', name: 'Extensión de pierna', credits: { cuad: 1 }, aka: ['Leg Extension', 'Lever Seated Leg Extension'] },
  { id: 'bulgara', name: 'Sentadilla búlgara', credits: { cuad: 1, glu: 0.5 } },
  { id: 'rdlMancuernas', name: 'RDL con mancuernas', credits: { isq: 1, glu: 0.6, lum: 0.5 } },
  { id: 'rdlBarra', name: 'RDL con barra', credits: { isq: 1, glu: 0.6, lum: 0.5 }, aka: ['Romanian Deadlift'] },
  { id: 'curlFemAcostado', name: 'Curl femoral acostado', credits: { isq: 1 }, aka: ['Lever Lying Leg Curl'] },
  { id: 'curlFemSentado', name: 'Curl femoral sentado', credits: { isq: 1 }, aka: ['Lever Seated Leg Curl'] },
  { id: 'hipThrust', name: 'Hip Thrust', credits: { glu: 1, isq: 0.3 }, aka: ['Lever Hip Thrust'] },
  { id: 'puenteUnilateral', name: 'Puente de glúteo a una pierna', credits: { glu: 1, isq: 0.3 } },
  { id: 'abduccion', name: 'Abducción en máquina', credits: { glu: 1 }, aka: ['Lever Seated Hip Abduction'] },
  { id: 'aduccion', name: 'Aducción en máquina', credits: { glu: 0.5 }, aka: ['Lever Seated Hip Adduction'] },
  { id: 'donkey', name: 'Donkey kickback en polea', credits: { glu: 1 } },
  { id: 'pantorrillaPie', name: 'Pantorrilla de pie', credits: { pant: 1 } },
  { id: 'pantorrillaSentado', name: 'Pantorrilla sentado', credits: { pant: 1 } },
  { id: 'pantorrillaUna', name: 'Pantorrilla a una pierna', credits: { pant: 1 } },
  { id: 'tibiales', name: 'Tibiales', credits: { tib: 1 }, aka: ['Dorsiflexión de tobillo con KB', 'Tibial en pared'] },
  { id: 'extLumbar', name: 'Extensión lumbar', credits: { lum: 1 }, aka: ['GHD', 'Back Extension', 'Lever Back Extension'] },

  // Core
  { id: 'pallof', name: 'Pallof press', credits: { cant: 1 }, aka: ['Cable Pallof Press'] },
  { id: 'plankPass', name: 'KB Plank Pass Through', credits: { cant: 1 } },
  { id: 'shoulderTaps', name: 'Plank shoulder taps', credits: { cant: 1 } },
  { id: 'bosuKB', name: 'Bosu con KB', credits: { cant: 1 } },
  { id: 'lenador', name: 'Leñador', credits: { crot: 1 }, aka: ['Cable Twist', 'Woodchopper'] },
  { id: 'russianTwist', name: 'Russian Twist', credits: { crot: 1 } },
  { id: 'lanzRotacional', name: 'Lanzamiento rotacional', credits: { crot: 1 }, aka: ['Medicine Ball Rotational Throw'] },
  { id: 'crunchMaquina', name: 'Crunch en máquina', credits: { abd: 1 }, aka: ['Lever Seated Crunch'] },
  { id: 'crunchInverso', name: 'Crunch inverso', credits: { abd: 1 } },
  { id: 'crunchPolea', name: 'Crunch arrodillado en polea', credits: { abd: 1 } },
  { id: 'rueda', name: 'Rueda abdominal', credits: { abd: 1 } },
  { id: 'grahammer', name: 'Elevaciones Grahammer', credits: { abd: 1 } },
  { id: 'sitUpThrow', name: 'Lanzamiento de balón en abdominal', credits: { abd: 1 }, aka: ['Medicine Ball Sit-up'] },
  { id: 'destornilladores', name: 'Destornilladores', credits: { obl: 1 } },
];

export const EXERCISE_BY_ID: Record<string, Exercise> = Object.fromEntries(
  EXERCISES.map((e) => [e.id, e]),
);
