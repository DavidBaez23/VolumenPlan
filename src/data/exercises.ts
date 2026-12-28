import type { MuscleId } from './muscles';
import { NAMES_ES } from './exerciseNames.es';

// Catálogo de ejercicios con el nombre exacto de la biblioteca de Lyfta.
// Créditos: fracción de serie que recibe cada grupo (1 = motor principal, 0.5-0.6 = secundario fuerte,
// 0.3 = asistencia). El antebrazo indirecto de jalones y remos (20%) no se cuenta: la meta de antebrazo
// se mide solo con trabajo directo.
//
// status:
//  - 'confirmado': crédito tomado de "Sistema/Nomenclatura y porcentajes de series" o de la rutina vigente.
//  - 'estimado': crédito asignado con el mismo método (100/50/30) pero aún sin revisar.
// name: nombre exacto en Lyfta; si el ejercicio no está en Lyfta, su nombre en inglés (el del proyecto queda en aka).
// El nombre en español está en exerciseNames.es.ts.
// aka: nombres del proyecto y en español, para encontrarlos en el buscador.
// lyfta: id del ejercicio en Lyfta, cuando existe en su catálogo.

export type Credits = Partial<Record<MuscleId, number>>;
export type CreditStatus = 'confirmado' | 'estimado';

export interface Exercise {
  id: string;
  /** Nombre exacto en Lyfta (o el del proyecto si no existe allí). Es el nombre en inglés de la app. */
  name: string;
  /** Nombre en español, el que se muestra por defecto. */
  es: string;
  /** Básico de cualquier gym: aparece primero en el buscador. */
  common: boolean;
  credits: Credits;
  status: CreditStatus;
  aka?: string[];
  lyfta?: number;
}

type RawExercise = Omit<Exercise, 'es' | 'common'>;

const C: CreditStatus = 'confirmado';
const E: CreditStatus = 'estimado';

const x = (id: string, name: string, credits: Credits, status: CreditStatus, extra: { aka?: string[]; lyfta?: number } = {}): RawExercise => ({
  id,
  name,
  credits,
  status,
  ...extra,
});

const pulldown: Credits = { dor: 1, bic: 0.5, esp: 0.3 };
const press: Credits = { pec: 1, hant: 0.5, tri: 0.5 };
// Aductores (27 dic 2026): en las sentadillas profundas y la prensa crecen casi igual que el glúteo (Kubo 2019,
// sentadilla completa: aductores +6.2 %, glúteo +6.7 %), así que llevan el mismo crédito que el glúteo. En las
// bisagras y las zancadas, el aductor mayor extiende la cadera: asistencia (30).
const quadCompound: Credits = { cuad: 1, glu: 0.3, adu: 0.3 };
const hinge: Credits = { isq: 1, glu: 0.6, lum: 0.5, adu: 0.3 };
const wideRow: Credits = { esp: 1, hpos: 0.5, bic: 0.5 };
const rearDelt: Credits = { hpos: 1, esp: 0.5 };

const RAW: RawExercise[] = [
  // Jalones
  x('jalon', 'Cable Wide-Grip Lat Pulldown', pulldown, C, { aka: ['Jalón al pecho', 'Cable Lat Pulldown'], lyfta: 3530 }),
  x('frontPulldown', 'Lever Front Pulldown', pulldown, C, { aka: ['Front Pulldown'], lyfta: 207 }),
  x('lateralWidePulldown', 'Lever Lateral Wide Pulldown', pulldown, C, { aka: ['Lateral Wide Pulldown', 'barra curva'], lyfta: 3903 }),
  x('jalonVbar', 'Cable Lateral Pulldown with V-bar', pulldown, C, { aka: ['Jalón con V-bar'], lyfta: 3854 }),
  x('pulldownDobleC', 'Pulldown', pulldown, C, { aka: ['Pulldown doble C', 'una polea'], lyfta: 87 }),
  x('closeGripPulldown', 'Close-Grip Front Lat Pulldown', pulldown, E, { aka: ['Jalón agarre cerrado'], lyfta: 291 }),
  x('neutralWidePulldown', 'Cable Wide Neutral Grip PullDown', pulldown, E, { aka: ['Jalón neutro abierto'], lyfta: 5425 }),
  x('oneArmPulldown', 'Cable one arm lat pulldown', pulldown, E, { aka: ['Jalón a una mano'], lyfta: 2622 }),
  x('leverLateralPulldown', 'Lever Lateral Pulldown', pulldown, E, { aka: ['Jalón en máquina de discos'], lyfta: 443 }),
  x('straightArmPulldown', 'Cable Straight Arm Pulldown', { dor: 1 }, E, { aka: ['Pullover en polea', 'brazos rectos'], lyfta: 1688 }),
  x('dominadaProna', 'Pull-up', { dor: 1, bic: 0.5, esp: 0.3 }, C, { aka: ['Dominada prona'], lyfta: 229 }),
  x('dominadaSupina', 'Chin-Up', { dor: 1, bic: 0.6, esp: 0.3 }, C, { aka: ['Dominada supina'], lyfta: 339 }),
  x('pullover', 'Single-Arm Cable Pullover', { dor: 1, tri: 0.2 }, C, { aka: ['Pull over unilateral', 'Pullover con muñequera'] }),
  x('assistedPullup', 'Assisted Pull-up', pulldown, E, { aka: ['Dominada asistida'], lyfta: 1468 }),
  x('dbPullover', 'Dumbbell Pullover', { dor: 1, pec: 0.3 }, E, { aka: ['Pullover'], lyfta: 1826 }),

  // Remos
  x('gironda', 'Cable Low Seated Row', { dor: 1, esp: 0.5, bic: 0.5 }, C, { aka: ['Remo Gironda', 'agarre en V', 'Seated Row', 'Cable Seated Row'], lyfta: 1631 }),
  x('remoAbierto', 'Seated Wide-grip Row', wideRow, C, { aka: ['Remo sentado agarre abierto', 'Remo codos abiertos', 'Cable Seated Wide grip Row'], lyfta: 96 }),
  x('pronatedRow', 'Lever Pronated Grip Seated Row (plate loaded)', wideRow, C, { aka: ['Pronated Grip Row', 'Remo con pecho apoyado'], lyfta: 27641 }),
  x('oneArmLowRow', 'Lever One Arm Low Row', wideRow, C, { aka: ['Remo bajo a una mano'], lyfta: 5423 }),
  x('remoMancuernas', 'Incline Row', { esp: 1, hpos: 0.3, bic: 0.5 }, C, { aka: ['Remo inclinado con mancuernas', 'Dumbbell Incline Row'], lyfta: 141 }),
  x('remoDoubleD', 'Wide Double D-Handle Row', { esp: 1, hpos: 0.3, bic: 0.5 }, C, { aka: ['Remo Wide Double D Handle'] }),
  x('kelso', 'Kelso Shrugs', { esp: 1 }, C, { aka: ['Retracción escapular con pecho apoyado'] }),
  x('lowRow', 'Lever Low Row', { dor: 1, esp: 0.5, bic: 0.5 }, E, { aka: ['Remo bajo en máquina'], lyfta: 5422 }),
  x('seatedRowMachine', 'Lever Seated Row', { esp: 1, dor: 0.5, bic: 0.5 }, E, { aka: ['Remo sentado en máquina'], lyfta: 347 }),
  x('tbarRow', 'Lever Lying T-bar Row', { esp: 1, dor: 0.5, bic: 0.5, hpos: 0.3 }, E, { aka: ['Remo T', 'T-bar'], lyfta: 300 }),
  x('bentOverRow', 'Barbell Bent Over Row', { esp: 1, dor: 0.5, bic: 0.5, hpos: 0.3 }, E, { aka: ['Remo con barra'], lyfta: 1478 }),
  x('oneArmDbRow', 'Dumbbell One Arm Bent-over Row', { dor: 1, esp: 0.5, bic: 0.5 }, E, { aka: ['Remo con mancuerna a una mano'], lyfta: 1743 }),
  x('invertedRow', 'Inverted Row', { esp: 1, dor: 0.5, bic: 0.5, hpos: 0.3 }, E, { aka: ['Remo australiano'], lyfta: 201 }),

  // Pecho
  x('pressInclinado', 'Dumbbell Incline Bench Press', press, C, { aka: ['Press inclinado con mancuernas'], lyfta: 1765 }),
  x('pressPlano', 'Dumbbell Bench Press', press, C, { aka: ['Dumbbell Flat Press', 'Press plano con mancuernas'], lyfta: 117 }),
  x('smithIncline', 'Smith Incline Bench Press', press, C, { aka: ['Press inclinado en Smith'], lyfta: 247 }),
  x('chestPress', 'Lever Chest Press', press, C, { aka: ['Press de pecho en máquina', 'pecho medio'], lyfta: 205 }),
  x('inclineChestPress', 'Lever Incline Chest Press', press, C, { aka: ['Incline Chest Press', 'Press inclinado en máquina'], lyfta: 326 }),
  x('declinePress', 'Lever Decline Chest Press', { pec: 1, tri: 0.5 }, C, { aka: ['Press declinado en máquina'], lyfta: 327 }),
  x('seatedDip', 'Lever Seated Dip', { pec: 1, tri: 0.5 }, C, { aka: ['Fondos sentado agarre abierto', 'pecho inferior'], lyfta: 370 }),
  x('landmine', 'Landmine Single Arm Press', { hant: 1, pec: 0.5, tri: 0.5 }, C, { aka: ['Landmine Press'], lyfta: 27433 }),
  x('seatedFly', 'Lever Seated Fly', { pec: 1 }, C, { aka: ['Seated Fly', 'Machine Seated Fly', 'Aperturas en máquina'], lyfta: 219 }),
  x('pecDeck', 'Lever Pec Deck Fly', { pec: 1 }, C, { aka: ['Pec Deck de codos'], lyfta: 275 }),
  x('inclineFly', 'Incline Fly', { pec: 1 }, C, { aka: ['Aperturas inclinadas'], lyfta: 137 }),
  x('benchPress', 'Barbell Bench Press', press, E, { aka: ['Press de banca', 'Bench Press'], lyfta: 1476 }),
  x('inclineBenchBarbell', 'Barbell Incline Bench Press', press, E, { aka: ['Press inclinado con barra'], lyfta: 1498 }),
  x('smithBench', 'Smith Bench Press', press, E, { aka: ['Press plano en Smith'], lyfta: 241 }),
  x('chestDip', 'Chest Dip', { pec: 1, tri: 0.5, hant: 0.3 }, E, { aka: ['Fondos inclinado hacia delante'], lyfta: 111 }),
  x('pushUp', 'Push-up', press, E, { aka: ['Flexiones'], lyfta: 230 }),
  x('cableFly', 'Cable Standing Fly', { pec: 1 }, E, { aka: ['Cruce de poleas', 'Crossover'], lyfta: 1678 }),
  x('cableLowFly', 'Cable Low Fly', { pec: 1 }, E, { aka: ['Cruce de poleas desde abajo'], lyfta: 1630 }),
  x('dbFly', 'Dumbbell Fly', { pec: 1 }, E, { aka: ['Aperturas con mancuernas'], lyfta: 1759 }),
  x('declineBench', 'Decline Bench Press', { pec: 1, tri: 0.5 }, E, { aka: ['Barbell Decline Bench Press'], lyfta: 8 }),

  // Hombro
  x('shoulderPress', 'Dumbbell Seated Shoulder Press', { hant: 1 }, C, { aka: ['DB Shoulder Press', 'Press de hombro con mancuernas'], lyfta: 1856 }),
  x('leverShoulderPress', 'Lever Seated Shoulder Press', { hant: 1 }, C, { aka: ['Press de hombro en máquina'], lyfta: 371 }),
  x('lateralPolea', 'Cable Leaning Lateral Raise', { hlat: 1 }, C, { aka: ['Lateral unilateral en polea', 'Lateral en polea'], lyfta: 5100 }),
  x('lateralPoleaUna', 'Cable One Arm Lateral Raise', { hlat: 1 }, C, { aka: ['Lateral en polea a una mano'], lyfta: 1643 }),
  x('lateralCable', 'Cable Lateral Raise', { hlat: 1 }, C, { aka: ['Lateral en polea a dos manos'], lyfta: 1629 }),
  x('lateralMancuerna', 'Dumbbell Lateral Raise', { hlat: 1 }, C, { aka: ['DB Lateral Raise', 'Lateral con mancuernas'], lyfta: 1785 }),
  x('lateralMaquina', 'Lever Lateral Raise', { hlat: 1 }, C, { aka: ['Lateral en máquina', 'Vuelos'], lyfta: 211 }),
  x('reverseFly', 'Lever Seated Reverse Fly', rearDelt, C, { aka: ['Reverse fly', 'Machine Seated Reverse Fly'], lyfta: 223 }),
  x('reverseFlyPolea', 'Cable Standing Cross-over High Reverse Fly', rearDelt, C, { aka: ['Reverse fly cruzado en polea'], lyfta: 1676 }),
  x('facePull', 'Cable Standing Face Pull (with rope)', rearDelt, C, { aka: ['Face Pull'], lyfta: 27701 }),
  x('barbellOhp', 'Barbell Standing Shoulders Press', { hant: 1 }, E, { aka: ['Press militar'], lyfta: 27557 }),
  x('uprightRow', 'Upright Row', { hlat: 1, trap: 0.5 }, E, { aka: ['Remo al mentón'], lyfta: 52 }),
  x('rearDeltFly', 'Dumbbell Rear Delt Fly', rearDelt, E, { aka: ['Pájaros con mancuernas'], lyfta: 3726 }),
  x('arnoldPress', 'Dumbbell Arnold Press', { hant: 1, hlat: 0.3 }, E, { aka: ['Arnold'], lyfta: 3400 }),
  x('frontRaise', 'Front Raise', { hant: 1 }, E, { aka: ['Dumbbell Front Raise', 'Elevaciones frontales'], lyfta: 133 }),
  x('cableFrontRaise', 'Cable Front Raise', { hant: 1 }, E, { lyfta: 1613 }),

  // Tríceps
  x('pushdownBarra', 'Triceps Pushdown', { tri: 1 }, C, { aka: ['Pushdown con barra', 'Cable Tricep Pushdown'], lyfta: 394 }),
  x('pushdownVbar', 'Cable Triceps Pushdown', { tri: 1 }, C, { aka: ['Pushdown con V'], lyfta: 1692 }),
  x('pushdownCuerda', 'Cable Pushdown', { tri: 1 }, C, { aka: ['Pushdown con cuerda'], lyfta: 1651 }),
  x('trasnuca', 'Cable Overhead Triceps Extension', { tri: 1 }, C, { aka: ['Trasnuca', 'Overhead Tricep Extension'], lyfta: 1645 }),
  x('katana', 'Cable Katana Triceps Extension', { tri: 1 }, C, { aka: ['Extensión Katana', 'Katana'] }),
  x('fondos', 'Triceps Dip', { tri: 1, pec: 0.5 }, C, { aka: ['Fondos en paralelas'], lyfta: 262 }),
  x('overhandDip', 'Lever Overhand Triceps Dip', { tri: 1 }, E, { aka: ['Fondos en máquina agarre cerrado'], lyfta: 216 }),
  x('skullCrusher', 'Barbell Lying Triceps Extension Skull Crusher', { tri: 1 }, E, { aka: ['Rompecráneos', 'Press francés'], lyfta: 1511 }),
  x('dbTricepsExt', 'Dumbbell Seated Triceps Extension', { tri: 1 }, E, { aka: ['Extensión de tríceps con mancuerna'], lyfta: 3432 }),
  x('cableKickback', 'Cable kickback', { tri: 1 }, E, { aka: ['Patada de tríceps en polea'], lyfta: 2311 }),
  x('closeGripBench', 'Close-Grip Bench Press', { tri: 1, pec: 0.5, hant: 0.3 }, E, { aka: ['Press cerrado'], lyfta: 5 }),
  x('dbKickback', 'Dumbbell Kickback', { tri: 1 }, E, { aka: ['Kickback'], lyfta: 1784 }),

  // Bíceps
  x('bayesian', 'Bayesian Cable Curl', { bic: 1 }, C, { aka: ['Curl bayesiano', 'Bayesian Curl'] }),
  x('scott', 'EZ Barbell Preacher Curl', { bic: 1 }, C, { aka: ['Curl en Scott', 'barra Z'], lyfta: 28019 }),
  x('curlSupinado', 'Dumbbell Biceps Curl', { bic: 1 }, C, { aka: ['Curl de bíceps supinado'], lyfta: 1745 }),
  x('hammer', 'Dumbbell Hammer Curl', { bic: 1, ante: 0.5 }, C, { aka: ['DB Hammer Curl', 'Curl martillo'], lyfta: 1763 }),
  x('crossHammer', 'Cross Body Hammer Curl', { bic: 1, ante: 0.5 }, C, { aka: ['Curl martillo cruzado'], lyfta: 415 }),
  x('leverPreacher', 'Lever Preacher Curl', { bic: 1 }, E, { aka: ['Curl en Scott en máquina'], lyfta: 217 }),
  x('inclineCurl', 'Dumbbell Incline Biceps Curl', { bic: 1 }, E, { aka: ['Curl inclinado'], lyfta: 1766 }),
  x('cableCurl', 'Cable Curl', { bic: 1 }, E, { aka: ['Curl en polea'], lyfta: 2319 }),
  x('cableHammer', 'Cable Hammer Curl', { bic: 1, ante: 0.5 }, E, { aka: ['Curl martillo con cuerda'], lyfta: 1616 }),
  x('barbellCurl', 'Barbell Curl', { bic: 1 }, E, { aka: ['Curl con barra recta'], lyfta: 6 }),
  x('ezCurl', 'EZ Barbell Curl', { bic: 1 }, E, { aka: ['EZ Curl'], lyfta: 1898 }),
  x('concentrationCurl', 'Dumbbell Concentration Curl', { bic: 1 }, E, { aka: ['Concentration Curl'], lyfta: 1748 }),

  // Antebrazo y trapecio
  x('curlInverso', 'Cable Standing Reverse Grip Curl', { ante: 1, bic: 0.3 }, C, { aka: ['Curl inverso en polea', 'Curl prono', 'Cable Reverse Curl'], lyfta: 4192 }),
  x('curlInversoMancuerna', 'Biceps Curl Reverse', { ante: 1, bic: 0.2 }, C, { aka: ['Curl inverso con mancuerna'], lyfta: 414 }),
  x('curlInversoZ', 'EZ Barbell Reverse Grip Curl', { ante: 1, bic: 0.3 }, C, { aka: ['Curl inverso con barra Z'], lyfta: 1902 }),
  x('wristCurl', 'Cable Standing Wrist Curl', { ante: 1 }, C, { aka: ['Curl de muñeca', 'Wrist Curl'], lyfta: 28011 }),
  x('wristCurlBarra', 'Barbell Wrist Curl', { ante: 1 }, C, { aka: ['Curl de muñeca con barra'], lyfta: 1576 }),
  x('wristExt', 'Dumbbell Reverse Wrist Curl', { ante: 1 }, C, { aka: ['Extensión de muñeca', 'Wrist Extension'], lyfta: 1836 }),
  x('cableReverseWrist', 'Cable Reverse Wrist Curl', { ante: 1 }, C, { aka: ['Extensión de muñeca en polea'], lyfta: 1661 }),
  x('kbSupinacion', 'Kettlebell Forearm Supination', { ante: 1 }, C, { aka: ['Supinación con KB', 'KB Supinación de antebrazo'] }),
  x('kbPronacion', 'Kettlebell Forearm Pronation', { ante: 1 }, C, { aka: ['Pronación con KB', 'KB Pronación de antebrazo'] }),
  x('farmer', 'Kettlebell Farmers Carry', { ante: 1, trap: 0.3 }, C, { aka: ['Farmer carry', 'Paseo del granjero'], lyfta: 4806 }),
  x('wristRoller', 'Wrist Roller', { ante: 1 }, E, { aka: ['Rodillo de muñeca'], lyfta: 2310 }),
  x('shrugs', 'Dumbbell Shrug', { trap: 1, esp: 0.3 }, C, { aka: ['DB Shrugs', 'Encogimientos', 'Shrug'], lyfta: 1857 }),
  x('barbellShrug', 'Barbell Shrug', { trap: 1 }, E, { aka: ['Encogimientos con barra'], lyfta: 1546 }),

  // Cuádriceps
  x('hack', 'Sled Hack Squat', quadCompound, C, { aka: ['Hack Squat'], lyfta: 3622 }),
  x('powerSquat', 'Power Squat', quadCompound, C, { aka: ['V-Squat'] }),
  x('prensa45', 'Sled 45° Leg Press', quadCompound, C, { aka: ['Prensa 45°'], lyfta: 235 }),
  x('prensaHSR', 'Sled 45° Leg Press (HSR)', quadCompound, C, { aka: ['Prensa HSR', '3 s bajando, 3 s subiendo'], lyfta: 235 }),
  x('prensaHorizontal', 'Lever Seated Leg Press', { cuad: 1, glu: 0.2, adu: 0.2 }, C, { aka: ['Prensa horizontal', 'Lever Seated Horizontal Leg Press'], lyfta: 3507 }),
  x('legExt', 'Lever Seated Leg Extension', { cuad: 1 }, C, { aka: ['Extensión de pierna', 'Leg Extension', 'Lever Leg Extension'], lyfta: 4616 }),
  x('bulgara', 'Dumbbell Bulgarian Split Squat', { cuad: 1, glu: 0.5, adu: 0.3 }, C, { aka: ['Sentadilla búlgara'], lyfta: 3529 }),
  x('prensaAbierta', 'Sled 45° Leg Wide Press', { cuad: 1, glu: 0.5, adu: 0.5 }, E, { aka: ['Prensa con pies abiertos'], lyfta: 236 }),
  x('backSquat', 'Barbell Full Squat', { cuad: 1, glu: 0.5, adu: 0.5 }, E, { aka: ['Sentadilla con barra'], lyfta: 1494 }),
  x('smithSquat', 'Smith Squat', quadCompound, E, { aka: ['Sentadilla en Smith'], lyfta: 258 }),
  x('goblet', 'Dumbbell Goblet Squat', quadCompound, E, { aka: ['Sentadilla goblet'], lyfta: 3520 }),
  x('walkingLunge', 'Dumbbell Walking Lunges', { cuad: 1, glu: 0.5, adu: 0.3 }, E, { aka: ['Zancadas'], lyfta: 2894 }),
  x('stepUp', 'Dumbbell Step-up', { cuad: 1, glu: 0.5 }, E, { aka: ['Subida al cajón'], lyfta: 1882 }),
  x('dbLunge', 'Dumbbell Lunge', { cuad: 1, glu: 0.5, adu: 0.3 }, E, { aka: ['Desplantes', 'Lunges'], lyfta: 1787 }),
  x('rearLunge', 'Rear Lunge', { cuad: 1, glu: 0.5, adu: 0.3 }, E, { aka: ['Reverse Lunge', 'Zancada inversa'], lyfta: 164 }),
  x('kbGoblet', 'Kettlebell Goblet Squat', quadCompound, E, { aka: ['Goblet con KB'], lyfta: 1985 }),
  x('dbSumoSquat', 'Dumbbell Sumo Squat', { cuad: 1, glu: 0.5, adu: 0.5 }, E, { aka: ['Sentadilla plié'], lyfta: 3560 }),
  x('cossack', 'Cossack Squat', { cuad: 1, adu: 0.5, glu: 0.5 }, E, { aka: ['Sentadilla cosaca', 'Dumbbell Cossack Squats'], lyfta: 46755 }),

  // Isquios y glúteo
  x('rdlMancuernas', 'Dumbbell Romanian Deadlift', hinge, C, { aka: ['RDL con mancuernas', 'Romanian Deadlift'], lyfta: 3462 }),
  x('rdlBarra', 'Barbell Romanian Deadlift', hinge, C, { aka: ['RDL con barra', 'Romanian Deadlift'], lyfta: 1536 }),
  x('curlFemAcostado', 'Lever Lying Leg Curl', { isq: 1 }, C, { aka: ['Curl femoral acostado'], lyfta: 213 }),
  x('curlFemSentado', 'Lever Seated Leg Curl', { isq: 1 }, C, { aka: ['Curl femoral sentado'], lyfta: 222 }),
  x('hipThrust', 'Lever Hip Thrust', { glu: 1, isq: 0.3 }, C, { aka: ['Hip Thrust en máquina'], lyfta: 4779 }),
  x('hipThrustBarra', 'Barbell Hip Thrust', { glu: 1, isq: 0.3 }, C, { aka: ['Hip Thrust con barra'], lyfta: 3456 }),
  x('smithHipThrust', 'Smith Hip Thrust', { glu: 1, isq: 0.3 }, C, { aka: ['Hip Thrust en Smith'], lyfta: 4348 }),
  x('puenteUnilateral', 'Dumbbell Single Leg Glute Bridge', { glu: 1, isq: 0.3 }, C, { aka: ['Puente de glúteo a una pierna'], lyfta: 5489 }),
  x('abduccion', 'Lever Seated Hip Abduction', { glu: 1 }, C, { aka: ['Abducción en máquina'], lyfta: 220 }),
  x('aduccion', 'Lever Seated Hip Adduction', { adu: 1 }, C, { aka: ['Aducción en máquina', 'Hip Adduction'], lyfta: 221 }),
  x('aduccionPolea', 'Cable Hip Adduction', { adu: 1 }, E, { aka: ['Aducción en polea'], lyfta: 1619 }),
  // La versión dinámica del Copenhague cuenta; la plancha isométrica no (regla de los holds).
  x('copenhague', 'Side Plank Hip Adduction', { adu: 1, obl: 0.3 }, E, { aka: ['Copenhague dinámico', 'Copenhagen adduction', 'Copenhagen'], lyfta: 3062 }),
  x('donkey', 'Cable Donkey Kickback', { glu: 1 }, C, { aka: ['Donkey kickback en polea', 'Patada de glúteo'], lyfta: 5616 }),
  x('stiffLeg', 'Barbell Stiff Legged Deadlift', hinge, E, { aka: ['Peso muerto con piernas rígidas'], lyfta: 2883 }),
  x('deadlift', 'Barbell Deadlift', { glu: 1, isq: 0.6, lum: 0.5, cuad: 0.3, adu: 0.3 }, E, { aka: ['Peso muerto convencional'], lyfta: 1483 }),
  x('trapBarDl', 'Trap Bar Deadlift', { glu: 1, cuad: 0.5, isq: 0.3, lum: 0.3, adu: 0.3 }, E, { aka: ['Peso muerto con barra hexagonal'], lyfta: 2262 }),
  x('nordic', 'Nordic Hamstring Curl (male)', { isq: 1 }, E, { aka: ['Curl nórdico'], lyfta: 28288 }),
  x('ghr', 'Glute-Ham Raise', { isq: 1, glu: 0.3 }, E, { aka: ['GHR'], lyfta: 4430 }),
  x('gluteBridge', 'Barbell Glute Bridge', { glu: 1, isq: 0.3 }, E, { aka: ['Puente de glúteo con barra'], lyfta: 2772 }),
  x('hipExt45', '45 Degree Hip Extension Glute Focused', { glu: 1, isq: 0.3, lum: 0.3 }, E, { aka: ['Hiperextensión enfocada en glúteo'], lyfta: 27306 }),
  x('sumoDeadlift', 'Sumo Deadlift', { glu: 1, isq: 0.5, cuad: 0.3, lum: 0.3, adu: 0.5 }, E, { aka: ['Barbell Sumo Deadlift'], lyfta: 50 }),
  x('kbSwing', 'Kettlebell Swing', { glu: 1, isq: 0.5, lum: 0.3 }, E, { aka: ['Swing ruso', 'KB Swing'], lyfta: 2000 }),
  x('goodMorning', 'Barbell Good Morning', hinge, E, { aka: ['Good Morning'], lyfta: 1495 }),

  // Pantorrilla y tibial
  x('pantorrillaPie', 'Lever Standing Calf Raise', { pant: 1 }, C, { aka: ['Pantorrilla de pie'], lyfta: 225 }),
  x('pantorrillaSentado', 'Lever Seated Calf Raise', { pant: 1 }, C, { aka: ['Pantorrilla sentado'], lyfta: 218 }),
  x('pantorrillaUna', 'Dumbbell Single Leg Calf Raise', { pant: 1 }, C, { aka: ['Pantorrilla a una pierna'], lyfta: 1860 }),
  x('calfPress', 'Lever Seated Calf Press', { pant: 1 }, C, { aka: ['Pantorrilla inclinada'], lyfta: 3573 }),
  x('calfHack', 'Hack Calf Raise', { pant: 1 }, C, { aka: ['Calf raise en el Hack', 'Sled Forward Angled Calf Raise'], lyfta: 355 }),
  x('calf45', 'Sled 45° Calf Press', { pant: 1 }, C, { aka: ['Pantorrilla en prensa'], lyfta: 234 }),
  x('smithCalf', 'Smith Calf Raise', { pant: 1 }, C, { aka: ['Pantorrilla en Smith'], lyfta: 295 }),
  x('fhlCalf', 'FHL Calf Raise', { pant: 1 }, C, { aka: ['Pantorrilla en rampa', 'dedo gordo', 'V-squat', 'flexor del dedo gordo'] }),
  x('bwCalf', 'Bodyweight Standing Calf Raise', { pant: 1 }, E, { aka: ['Pantorrilla sin peso'], lyfta: 353 }),
  x('tibiales', 'Kettlebell Tibialis Raises', { tib: 1 }, C, { aka: ['Tibiales', 'Dorsiflexión de tobillo con KB', 'Tibial en pared'] }),
  x('tibialPlaca', 'Weighted Plate Tibialis Anterior Curl (male)', { tib: 1 }, E, { aka: ['Tibial con disco', 'Curl de tibial'], lyfta: 28070 }),
  x('tibialSentado', 'Seated Tibialis Anterior Press (female)', { tib: 1 }, E, { aka: ['Tibial sentado', 'Tibial en máquina'], lyfta: 28114 }),

  // Espalda baja
  x('extLumbar', 'Hyperextension', { lum: 1 }, C, { aka: ['Extensión lumbar', 'GHD', 'Banco romano'], lyfta: 1940 }),
  x('backExt', 'Lever Back Extension', { lum: 1 }, C, { aka: ['Back Extension en máquina'], lyfta: 3506 }),
  x('hyper45', '45 degree hyperextension', { lum: 1 }, C, { aka: ['Hiperextensión a 45°'], lyfta: 2328 }),

  // Core
  x('pallof', 'Cable horizontal Pallof Press', { cant: 1 }, C, { aka: ['Pallof press'], lyfta: 2621 }),
  x('pallofKneeling', 'Cable Half Kneeling Pallof Press', { cant: 1 }, C, { aka: ['Pallof arrodillado'], lyfta: 5402 }),
  x('plankPass', 'Kettlebell Plank Pass Through', { cant: 1 }, C, { aka: ['KB Plank Pass Through'] }),
  x('shoulderTaps', 'Plank Shoulder Tap', { cant: 1 }, C, { aka: ['Plank shoulder taps'], lyfta: 46882 }),
  x('lenador', 'Cable Twist', { crot: 1 }, C, { aka: ['Leñador', 'Woodchopper', 'polea alta'], lyfta: 1694 }),
  x('russianTwist', 'Weighted Russian Twist', { crot: 1 }, C, { aka: ['Russian Twist con disco', 'banco declinado'], lyfta: 3609 }),
  x('kbRussianTwist', 'Kettlebell Russian Twist', { crot: 1 }, C, { aka: ['Russian Twist con KB'], lyfta: 5591 }),
  x('lanzRotacional', 'Medicine Ball Rotational Throw', { crot: 1 }, C, { aka: ['Lanzamiento rotacional'], lyfta: 3000 }),
  x('rotaryThrow', 'Medicine Ball Rotary Throw', { crot: 1 }, C, { aka: ['Lanzamiento rotacional de pie'], lyfta: 47984 }),
  x('sideSlam', 'Medicine Ball Side to Side Slam', { crot: 1 }, C, { aka: ['Lanzamiento lateral contra la pared'] }),
  x('landmine180', 'Landmine 180', { crot: 1 }, E, { aka: ['Rotación con landmine'], lyfta: 2013 }),
  x('crunchMaquina', 'Lever Seated Crunch', { abd: 1 }, C, { aka: ['Crunch en máquina'], lyfta: 2803 }),
  x('crunchInverso', 'Reverse Crunch', { abd: 1 }, C, { aka: ['Crunch inverso'], lyfta: 2323 }),
  x('crunchPolea', 'Cable Kneeling Crunch', { abd: 1 }, C, { aka: ['Crunch arrodillado en polea'], lyfta: 1626 }),
  x('rueda', 'Wheel Rollout', { abd: 1 }, C, { aka: ['Rueda abdominal'], lyfta: 2308 }),
  x('grahammer', 'Garhammer Raise', { abd: 1 }, C, { aka: ['Elevaciones Garhammer', 'Garhammer', 'Grahammer Raises', 'Elevaciones Grahammer', 'Grahammer'] }),
  x('sitUpThrow', 'Medicine Ball Sit up', { abd: 1 }, C, { aka: ['Lanzamiento de balón en abdominal'], lyfta: 2076 }),
  x('declineCrunch', 'Decline Crunch', { abd: 1 }, E, { aka: ['Crunch declinado'], lyfta: 1728 }),
  x('hangingLegRaise', 'Hanging Leg Hip Raise', { abd: 1 }, E, { aka: ['Elevación de piernas colgado'], lyfta: 3052 }),
  x('captainsChair', 'Captains Chair Straight Leg Raise', { abd: 1 }, E, { aka: ['Elevación de piernas en silla romana'], lyfta: 4201 }),
  x('sideBend', 'Kettlebell Side Bend', { obl: 1 }, E, { aka: ['Inclinación lateral'], lyfta: 5594 }),
  x('frontPlank', 'Front Plank', { abd: 1 }, E, { aka: ['Plank'], lyfta: 1914 }),
  x('sidePlank', 'Side Plank', { obl: 1 }, E, { aka: ['Plancha de lado'], lyfta: 2166 }),
  x('crunchFloor', 'Crunch Floor', { abd: 1 }, E, { aka: ['Crunch', 'Abdominales'], lyfta: 1725 }),
  x('lyingLegRaise', 'Lying Leg Raise', { abd: 1 }, E, { aka: ['Elevaciones de piernas'], lyfta: 2592 }),
];

// Los básicos que tiene casi cualquier gym, con sus variantes más usadas. Son las primeras opciones del buscador
// en cada grupo muscular; el resto sigue disponible debajo, en "Más ejercicios".
export const COMMON_IDS: readonly string[] = [
  // Pecho
  'benchPress', 'pressPlano', 'inclineBenchBarbell', 'pressInclinado', 'declineBench', 'smithBench', 'chestPress',
  'seatedFly', 'pecDeck', 'cableFly', 'dbFly', 'pushUp', 'chestDip',
  // Espalda
  'jalon', 'closeGripPulldown', 'dominadaProna', 'dominadaSupina', 'assistedPullup', 'straightArmPulldown', 'dbPullover',
  'gironda', 'remoAbierto', 'seatedRowMachine', 'bentOverRow', 'oneArmDbRow', 'tbarRow', 'invertedRow',
  'facePull', 'reverseFly', 'rearDeltFly', 'shrugs', 'barbellShrug', 'uprightRow', 'extLumbar', 'hyper45',
  // Hombro
  'shoulderPress', 'leverShoulderPress', 'barbellOhp', 'arnoldPress', 'frontRaise', 'lateralMancuerna', 'lateralCable',
  'lateralMaquina',
  // Brazos
  'barbellCurl', 'ezCurl', 'curlSupinado', 'hammer', 'scott', 'inclineCurl', 'cableCurl', 'concentrationCurl',
  'pushdownBarra', 'pushdownCuerda', 'trasnuca', 'fondos', 'skullCrusher', 'dbTricepsExt', 'dbKickback', 'closeGripBench',
  'wristCurlBarra', 'wristExt', 'curlInversoZ', 'curlInversoMancuerna', 'farmer',
  // Pierna
  'backSquat', 'smithSquat', 'goblet', 'hack', 'prensa45', 'legExt', 'bulgara', 'dbLunge', 'walkingLunge', 'stepUp',
  'rdlBarra', 'rdlMancuernas', 'deadlift', 'curlFemAcostado', 'curlFemSentado',
  'hipThrustBarra', 'hipThrust', 'gluteBridge', 'abduccion', 'aduccion', 'donkey', 'kbSwing',
  'pantorrillaPie', 'pantorrillaSentado', 'calf45', 'smithCalf', 'pantorrillaUna', 'tibiales', 'tibialPlaca',
  // Core
  'crunchFloor', 'crunchPolea', 'crunchMaquina', 'crunchInverso', 'hangingLegRaise', 'lyingLegRaise', 'rueda', 'frontPlank',
  'sidePlank', 'sideBend', 'pallof', 'pallofKneeling', 'shoulderTaps', 'lenador', 'russianTwist', 'lanzRotacional',
];

const COMMON = new Set(COMMON_IDS);

export const EXERCISES: Exercise[] = RAW.map((e) => ({ ...e, es: NAMES_ES[e.id] ?? e.name, common: COMMON.has(e.id) }));

export const EXERCISE_BY_ID: Record<string, Exercise> = Object.fromEntries(
  EXERCISES.map((e) => [e.id, e]),
);
