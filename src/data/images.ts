import type { Lang } from '../i18n/strings';

// Animaciones de la ficha, de StrengthLog (https://www.strengthlog.com). Su directorio de ejercicios permite
// usar sus descripciones, imágenes y videos en un sitio propio si se enlaza a StrengthLog como fuente y el
// proyecto no es comercial. Cada ficha enlaza la página donde aparece su animación. Si VolumenPlan llegara a
// cobrar, estas imágenes tendrían que salir.
//
// No se copian al repositorio: se cargan desde StrengthLog solo cuando se abre una ficha.
//
// file: ruta dentro de wp-content/uploads de strengthlog.com.
// page: página de StrengthLog donde aparece la animación (la del ejercicio o, si no tiene, el artículo que la usa).
// near: la animación es de una variante cercana (otro implemento, ángulo o agarre); las claves dicen qué cambia.
// note: aviso propio para la animación, en lugar del genérico de near.

export interface ExerciseImage {
  file: string;
  page: string;
  near?: boolean;
  note?: Record<Lang, string>;
}

const SITE = 'https://www.strengthlog.com';
const UPLOADS = `${SITE}/wp-content/uploads/`;

/**
 * Animaciones por página de StrengthLog. La clave es el slug de la página del ejercicio; las que solo salen
 * en un artículo empiezan con @ y llevan el slug del artículo.
 */
const GIFS: Record<string, string | [file: string, page: string]> = {
  // Jalones y dominadas
  'lat-pulldown-with-pronated-grip': '2020/03/lat-pulldown-with-pronated-grip.gif',
  'machine-lat-pulldown': '2025/09/machine-lat-pulldown.gif',
  'neutral-close-grip-lat-pulldown': '2025/04/close-neutral-grip-lat-pulldown.gif',
  'lat-pulldown-with-neutral-grip': '2025/09/lat-pulldown-with-neutral-grip-1.gif',
  'close-grip-lat-pulldown': '2025/04/lat-pulldown-close-grip.gif',
  'one-handed-lat-pulldown': '2025/11/one-arm-lat-pulldown.gif',
  'straight-arm-lat-pulldown': '2020/12/Straight-arm-lat-pulldown.gif',
  'pull-up': '2025/12/pull-ups.gif',
  'chin-up': '2020/03/chin-up.gif',
  'assisted-pull-up': '2024/02/assisterade-chins.gif',
  'dumbbell-pullover': '2020/03/Dumbbell-Pullover.gif',
  // Remos
  'cable-close-grip-seated-row': '2020/03/cable-row-seated-narrow-grip.gif',
  'cable-wide-grip-seated-row': '2020/03/cable-row-seated-wide-grip.gif',
  'seated-machine-row': '2020/04/seated-machine-row.gif',
  'chest-supported-dumbbell-row': '2024/11/chest-supported-dumbbell-row.gif',
  'barbell-row': '2022/03/Barbell-Row.gif',
  'dumbbell-row': '2020/03/Dumbbell-Row.gif',
  'inverted-row': '2020/12/Inverted-row.gif',
  // Pecho
  'dumbbell-incline-press': '2020/03/Dumbbell-Incline-Press.gif',
  'dumbbell-chest-press': '2020/03/Dumbbell-Chest-Press.gif',
  'smith-machine-incline-bench-press': '2020/04/smith-machine-incline-bench-press.gif',
  'machine-chest-press': '2020/03/machine-chest-press.gif',
  'bar-dip': '2020/02/Dips.gif',
  'one-arm-landmine-press': '2024/10/landmine-press.gif',
  'machine-chest-fly': '2025/11/machine-chest-fly.gif',
  'pec-deck': '2020/04/pec-deck.gif',
  'dumbbell-chest-fly': '2020/03/Dumbbell-Chest-Fly.gif',
  'bench-press': '2021/09/bench-press.gif',
  'incline-bench-press': '2020/03/Incline-Bench-Press.gif',
  'smith-machine-bench-press': '2020/04/smith-machine-bench-press.gif',
  'push-up': '2020/02/Push-up.gif',
  'standing-cable-chest-fly': '2025/11/standing-cable-chest-fly.gif',
  '@cableInclineFly': ['2026/02/cable-incline-chest-fly.gif', 'cable-chest-workout'],
  'decline-bench-press': '2020/03/Decline-Bench-Press.gif',
  // Hombro
  'seated-dumbbell-shoulder-press': '2020/11/Seated-dumbbell-shoulder-press.gif',
  'machine-shoulder-press': '2020/03/machine-shoulder-press.gif',
  'cable-lateral-raise': '2025/11/cable-lateral-raise.gif',
  'dumbbell-lateral-raise': '2020/12/Dumbbell-Lateral-Raise.gif',
  'machine-lateral-raise': '2020/04/lateral-raise-machine.gif',
  'reverse-machine-fly': '2025/11/reverse-machine-fly.gif',
  'reverse-cable-fly': '2023/08/Reverse-cable-fly.gif',
  'face-pull': '2020/05/face-pull.gif',
  'overhead-press': '2020/12/Overhead-press-exercise.gif',
  'barbell-upright-row': '2020/11/Barbell-upright-row.gif',
  'reverse-dumbbell-flyes': '2020/02/Reverse-dumbbell-flyes.gif',
  'arnold-press': '2024/10/arnold-press.gif',
  'dumbbell-front-raise': '2020/03/Dumbbell-Front-Raise.gif',
  'cable-front-raise': '2025/04/cable-front-raise.gif',
  // Tríceps
  'tricep-pushdown-with-bar': '2020/03/triceps-pushdown-with-straight-handle.gif',
  'tricep-pushdown-with-rope': '2020/03/triceps-pushdown-with-rope.gif',
  'overhead-cable-triceps-extension-upper-position': '2025/10/Overhead-Cable-Triceps-Extension-from-Upper-Position.gif',
  'barbell-lying-triceps-extension': '2020/03/Barbell-Lying-Tricep-Extension.gif',
  'dumbbell-standing-triceps-extension': '2020/03/Dumbbell-Standing-Triceps-Extension.gif',
  'close-grip-bench-press': '2021/09/Close-grip-bench-press.gif',
  '@kickback': ['2025/11/Triceps-kickback.gif', 'long-head-triceps-exercises'],
  // Bíceps
  'bayesian-curl': '2024/11/Bayesian-curls.gif',
  'barbell-preacher-curl': '2020/04/preacher-curl-barbell.gif',
  'dumbbell-curl': '2020/02/Hantelcurl.gif',
  'hammer-curl': '2020/02/Hammer-curl.gif',
  'machine-bicep-curl': '2023/01/Machine-biceps-curl.gif',
  'incline-dumbbell-curl': '2020/10/Incline-Dumbbell-Curl.gif',
  'cable-curl-with-bar': '2025/11/cable-curl-with-bar.gif',
  'cable-curl-with-rope': '2025/11/cable-curl-with-rope.gif',
  'barbell-curl': '2020/12/Barbell-biceps-curl.gif',
  'ez-curl': '2024/11/EZ-curl.gif',
  'concentration-curl': '2020/03/Concentration-curl.gif',
  'reverse-barbell-curl': '2025/10/reverse-barbell-curl.gif',
  'reverse-dumbbell-curl': '2025/10/reverse-dumbbell-curl.gif',
  // Antebrazo y trapecio
  'barbell-wrist-curl': '2021/01/Barbell-Wrist-Curl.gif',
  'dumbbell-wrist-extension': '2021/01/Dumbbell-Wrist-Extension.gif',
  'barbell-wrist-extension': '2021/01/Barbell-Wrist-Extension.gif',
  '@supination': ['2025/12/forearm-supination.gif', 'arm-wrestling-strength-training'],
  '@pronation': ['2025/12/forearm-pronation.gif', 'arm-wrestling-strength-training'],
  'farmers-walk': '2021/01/Farmers-walk.gif',
  'wrist-roller': '2024/10/wrist-roller.gif',
  'dumbbell-shrug': '2020/03/Dumbbell-Shrug.gif',
  'barbell-shrug': '2020/03/Barbell-Shrug.gif',
  // Pierna
  'hack-squat-machine': '2020/04/hack-squat-machine.gif',
  'leg-press': '2020/03/leg-press.gif',
  '@seatedLegPress': ['2025/04/seated-leg-press.gif', 'seated-leg-press'],
  'leg-extension': '2020/03/leg-extension-seated.gif',
  'bulgarian-split-squat': '2020/02/Bulgarian-split-squat.gif',
  squat: '2021/11/squat.gif',
  'smith-machine-squat': '2020/04/smith-machine-squat.gif',
  'goblet-squat': '2020/02/Goblet-squat.gif',
  '@dbGoblet': ['2025/11/dumbbell-goblet-squat-1.gif', 'beginner-dumbbell-program'],
  'dumbbell-walking-lunge': '2025/06/walking-dumbbell-lunges.gif',
  'step-up': '2021/03/step-up-exercise.gif',
  'dumbbell-lunge': '2020/03/Dumbbell-Lunge.gif',
  'reverse-dumbbell-lunge': '2025/01/reverse-dumbbell-lunge.gif',
  'sumo-squat': '2025/06/sumo-squat.gif',
  'cossack-squat': '2024/10/cossack-squat.gif',
  'dumbbell-romanian-deadlift': '2022/09/romanian-deadlift-with-dumbbells.gif',
  'romanian-deadlift': '2022/01/Romanian-deadlift.gif',
  'lying-leg-curl': '2023/09/lying-leg-curl.gif',
  'seated-leg-curl': '2020/03/leg-curl-seated.gif',
  'hip-thrust-machine': '2020/04/hip-thrust-machine.gif',
  'hip-thrust': '2020/02/Hip-thrust.gif',
  'smith-machine-hip-thrust': '2024/12/smith-machine-hip-thrust.gif',
  'one-legged-glute-bridge': '2022/09/One-legged-glute-bridge.gif',
  'hip-abduction-machine': '2020/03/hip-abduction-machine.gif',
  'hip-adduction-machine': '2020/03/hip-adduction-machine.gif',
  'cable-machine-hip-adduction': '2025/06/cable-hip-adduction.gif',
  'copenhagen-plank': '2025/06/copenhagen-plank.gif',
  'cable-glute-kickback': '2025/09/cable-glute-kickback.gif',
  'stiff-legged-deadlift': '2021/10/stiff-leg-deadlifts.gif',
  deadlift: '2020/11/Deadlift.gif',
  'trap-bar-deadlift-with-low-handles': '2020/03/Trap-Bar-Deadlift-With-Low-Handles.gif',
  'nordic-hamstring-eccentric': '2024/05/nordic-hamstrings-eccentric.gif',
  'glute-ham-raise': '2024/11/glute-ham-raise.gif',
  'glute-bridge': '2025/09/glutebridge.gif',
  'back-extension': '2020/05/back-extension-frontloaded.gif',
  '@backExtMachine': ['2023/12/back-extension-machine.gif', 'lower-back-exercises'],
  'sumo-deadlift': '2020/10/Sumo-deadlift.gif',
  'kettlebell-swing': '2020/02/Kettlebellsving.gif',
  'good-morning': '2020/02/Good-morning.gif',
  // Pantorrilla y tibial
  'standing-calf-raise': '2020/03/calf-raise-standing.gif',
  'seated-calf-raise': '2020/03/calf-raise-seated.gif',
  'heel-raise': '2020/11/Heel-raise.gif',
  'calf-raise-in-leg-press': '2025/10/calf-raise-in-leg-press.gif',
  '@smithCalf': ['2026/05/smith-machine-calf-raises.gif', 'smith-machine-exercises'],
  'kettlebell-tibialis-raise': '2025/11/kettlebell-tibialis-raise.gif',
  // Core
  'pallof-press': '2025/10/pallof-press.gif',
  'kettlebell-plank-pull-through': '2025/03/kettlebell-plank-pull-through.gif',
  'plank-with-shoulder-taps': '2025/06/plank-with-shoulder-taps.gif',
  'cable-machine-wood-chop-high-to-low': '2025/03/cable-high-to-low-woodchop.gif',
  'core-twist': '2024/11/russian-twist.gif',
  '@rotationalThrow': ['2026/01/med-ball-rotational-throw.gif', 'strength-training-for-runners'],
  'landmine-rotation': '2025/09/Landmine-rotation.gif',
  'machine-crunch': '2020/03/machine-crunch.gif',
  'cable-crunch': '2020/03/cable-crunch.gif',
  'kneeling-ab-wheel-roll-out': '2020/05/kneeling-ab-wheel.gif',
  'sit-up': '2020/03/Sit-up.gif',
  crunch: '2023/01/Crunch.gif',
  'hanging-leg-raise': '2020/03/hanging-leg-raise.gif',
  'captains-chair-leg-raise': '2025/10/captains-chair-leg-raises.gif',
  'dumbbell-side-bend': '2025/06/side-bend.gif',
  plank: '2020/03/Plank.jpg',
  'side-plank': '2020/03/Side-plank.gif',
  'lying-leg-raise': '2020/10/lying-leg-raises.gif',
};

const N = 1; // variante cercana

/** Ejercicio → animación. Las variantes usan la del ejercicio base (la Prensa HSR, la de la prensa). */
const USE: [exerciseId: string, gif: string, near?: typeof N][] = [
  // Jalones y dominadas
  ['jalon', 'lat-pulldown-with-pronated-grip'],
  ['frontPulldown', 'machine-lat-pulldown'],
  ['lateralWidePulldown', 'machine-lat-pulldown', N],
  ['jalonVbar', 'neutral-close-grip-lat-pulldown'],
  ['pulldownDobleC', 'lat-pulldown-with-neutral-grip', N],
  ['closeGripPulldown', 'close-grip-lat-pulldown'],
  ['neutralWidePulldown', 'lat-pulldown-with-neutral-grip'],
  ['oneArmPulldown', 'one-handed-lat-pulldown'],
  ['leverLateralPulldown', 'machine-lat-pulldown'],
  ['straightArmPulldown', 'straight-arm-lat-pulldown'],
  ['dominadaProna', 'pull-up'],
  ['dominadaSupina', 'chin-up'],
  ['pullover', 'straight-arm-lat-pulldown', N],
  ['assistedPullup', 'assisted-pull-up'],
  ['dbPullover', 'dumbbell-pullover'],
  // Remos
  ['gironda', 'cable-close-grip-seated-row'],
  ['remoAbierto', 'cable-wide-grip-seated-row'],
  ['pronatedRow', 'seated-machine-row', N],
  ['oneArmLowRow', 'seated-machine-row', N],
  ['remoMancuernas', 'chest-supported-dumbbell-row'],
  ['remoDoubleD', 'cable-wide-grip-seated-row', N],
  ['lowRow', 'seated-machine-row', N],
  ['seatedRowMachine', 'seated-machine-row'],
  ['tbarRow', 'chest-supported-dumbbell-row', N],
  ['bentOverRow', 'barbell-row'],
  ['oneArmDbRow', 'dumbbell-row'],
  ['invertedRow', 'inverted-row'],
  // Pecho
  ['pressInclinado', 'dumbbell-incline-press'],
  ['pressPlano', 'dumbbell-chest-press'],
  ['smithIncline', 'smith-machine-incline-bench-press'],
  ['chestPress', 'machine-chest-press'],
  ['inclineChestPress', 'machine-chest-press', N],
  ['declinePress', 'machine-chest-press', N],
  ['seatedDip', 'bar-dip', N],
  ['landmine', 'one-arm-landmine-press'],
  ['seatedFly', 'machine-chest-fly'],
  ['pecDeck', 'pec-deck'],
  ['inclineFly', 'dumbbell-chest-fly', N],
  ['benchPress', 'bench-press'],
  ['inclineBenchBarbell', 'incline-bench-press'],
  ['smithBench', 'smith-machine-bench-press'],
  ['chestDip', 'bar-dip'],
  ['pushUp', 'push-up'],
  ['cableFly', 'standing-cable-chest-fly'],
  ['cableLowFly', '@cableInclineFly', N],
  ['dbFly', 'dumbbell-chest-fly'],
  ['declineBench', 'decline-bench-press'],
  // Hombro
  ['shoulderPress', 'seated-dumbbell-shoulder-press'],
  ['leverShoulderPress', 'machine-shoulder-press'],
  ['lateralPolea', 'cable-lateral-raise', N],
  ['lateralPoleaUna', 'cable-lateral-raise'],
  ['lateralCable', 'cable-lateral-raise'],
  ['lateralMancuerna', 'dumbbell-lateral-raise'],
  ['lateralMaquina', 'machine-lateral-raise'],
  ['reverseFly', 'reverse-machine-fly'],
  ['reverseFlyPolea', 'reverse-cable-fly'],
  ['facePull', 'face-pull'],
  ['barbellOhp', 'overhead-press'],
  ['uprightRow', 'barbell-upright-row'],
  ['rearDeltFly', 'reverse-dumbbell-flyes'],
  ['arnoldPress', 'arnold-press'],
  ['frontRaise', 'dumbbell-front-raise'],
  ['cableFrontRaise', 'cable-front-raise'],
  // Tríceps
  ['pushdownBarra', 'tricep-pushdown-with-bar'],
  ['pushdownVbar', 'tricep-pushdown-with-bar', N],
  ['pushdownCuerda', 'tricep-pushdown-with-rope'],
  ['trasnuca', 'overhead-cable-triceps-extension-upper-position'],
  ['katana', 'overhead-cable-triceps-extension-upper-position', N],
  ['fondos', 'bar-dip'],
  ['overhandDip', 'bar-dip', N],
  ['skullCrusher', 'barbell-lying-triceps-extension'],
  ['dbTricepsExt', 'dumbbell-standing-triceps-extension', N],
  ['cableKickback', '@kickback', N],
  ['closeGripBench', 'close-grip-bench-press'],
  ['dbKickback', '@kickback'],
  // Bíceps
  ['bayesian', 'bayesian-curl'],
  ['scott', 'barbell-preacher-curl'],
  ['curlSupinado', 'dumbbell-curl'],
  ['hammer', 'hammer-curl'],
  ['crossHammer', 'hammer-curl', N],
  ['leverPreacher', 'machine-bicep-curl'],
  ['inclineCurl', 'incline-dumbbell-curl'],
  ['cableCurl', 'cable-curl-with-bar'],
  ['cableHammer', 'cable-curl-with-rope'],
  ['barbellCurl', 'barbell-curl'],
  ['ezCurl', 'ez-curl'],
  ['concentrationCurl', 'concentration-curl'],
  ['curlInverso', 'reverse-barbell-curl', N],
  ['curlInversoMancuerna', 'reverse-dumbbell-curl'],
  ['curlInversoZ', 'reverse-barbell-curl'],
  // Antebrazo y trapecio
  ['wristCurl', 'barbell-wrist-curl', N],
  ['wristCurlBarra', 'barbell-wrist-curl'],
  ['wristExt', 'dumbbell-wrist-extension'],
  ['cableReverseWrist', 'barbell-wrist-extension', N],
  ['kbSupinacion', '@supination', N],
  ['kbPronacion', '@pronation', N],
  ['farmer', 'farmers-walk'],
  ['wristRoller', 'wrist-roller'],
  ['shrugs', 'dumbbell-shrug'],
  ['barbellShrug', 'barbell-shrug'],
  // Pierna
  ['hack', 'hack-squat-machine'],
  ['powerSquat', 'hack-squat-machine', N],
  ['prensa45', 'leg-press'],
  ['prensaHSR', 'leg-press'],
  ['prensaHorizontal', '@seatedLegPress'],
  ['legExt', 'leg-extension'],
  ['bulgara', 'bulgarian-split-squat'],
  ['prensaAbierta', 'leg-press', N],
  ['backSquat', 'squat'],
  ['smithSquat', 'smith-machine-squat'],
  ['goblet', '@dbGoblet'],
  ['walkingLunge', 'dumbbell-walking-lunge'],
  ['stepUp', 'step-up'],
  ['dbLunge', 'dumbbell-lunge'],
  ['rearLunge', 'reverse-dumbbell-lunge'],
  ['kbGoblet', 'goblet-squat'],
  ['dbSumoSquat', 'sumo-squat', N],
  ['cossack', 'cossack-squat'],
  ['rdlMancuernas', 'dumbbell-romanian-deadlift'],
  ['rdlBarra', 'romanian-deadlift'],
  ['curlFemAcostado', 'lying-leg-curl'],
  ['curlFemSentado', 'seated-leg-curl'],
  ['hipThrust', 'hip-thrust-machine'],
  ['hipThrustBarra', 'hip-thrust'],
  ['smithHipThrust', 'smith-machine-hip-thrust'],
  ['puenteUnilateral', 'one-legged-glute-bridge'],
  ['abduccion', 'hip-abduction-machine'],
  ['aduccion', 'hip-adduction-machine'],
  ['aduccionPolea', 'cable-machine-hip-adduction'],
  ['copenhague', 'copenhagen-plank', N],
  ['donkey', 'cable-glute-kickback'],
  ['stiffLeg', 'stiff-legged-deadlift'],
  ['deadlift', 'deadlift'],
  ['trapBarDl', 'trap-bar-deadlift-with-low-handles'],
  ['nordic', 'nordic-hamstring-eccentric'],
  ['ghr', 'glute-ham-raise'],
  ['gluteBridge', 'glute-bridge', N],
  ['hipExt45', 'back-extension', N],
  ['sumoDeadlift', 'sumo-deadlift'],
  ['kbSwing', 'kettlebell-swing'],
  ['goodMorning', 'good-morning'],
  // Pantorrilla y tibial
  ['pantorrillaPie', 'standing-calf-raise'],
  ['pantorrillaSentado', 'seated-calf-raise'],
  ['pantorrillaUna', 'heel-raise', N],
  ['calfPress', 'calf-raise-in-leg-press', N],
  ['calfHack', 'standing-calf-raise', N],
  ['calf45', 'calf-raise-in-leg-press'],
  ['smithCalf', '@smithCalf'],
  ['fhlCalf', 'heel-raise', N],
  ['bwCalf', 'heel-raise'],
  ['tibiales', 'kettlebell-tibialis-raise'],
  ['tibialPlaca', 'kettlebell-tibialis-raise', N],
  ['tibialSentado', 'kettlebell-tibialis-raise', N],
  // Espalda baja y core
  ['extLumbar', 'back-extension'],
  ['backExt', '@backExtMachine'],
  ['hyper45', 'back-extension'],
  ['pallof', 'pallof-press'],
  ['pallofKneeling', 'pallof-press', N],
  ['plankPass', 'kettlebell-plank-pull-through'],
  ['shoulderTaps', 'plank-with-shoulder-taps'],
  ['lenador', 'cable-machine-wood-chop-high-to-low'],
  ['russianTwist', 'core-twist'],
  ['kbRussianTwist', 'core-twist'],
  ['lanzRotacional', '@rotationalThrow'],
  ['rotaryThrow', '@rotationalThrow'],
  ['sideSlam', '@rotationalThrow', N], // en el proyecto es el lanzamiento lateral contra la pared
  ['landmine180', 'landmine-rotation'],
  ['crunchMaquina', 'machine-crunch'],
  ['crunchPolea', 'cable-crunch'],
  ['rueda', 'kneeling-ab-wheel-roll-out'],
  ['sitUpThrow', 'sit-up', N],
  ['declineCrunch', 'crunch', N],
  ['hangingLegRaise', 'hanging-leg-raise'],
  ['captainsChair', 'captains-chair-leg-raise'],
  ['sideBend', 'dumbbell-side-bend'],
  ['frontPlank', 'plank'],
  ['sidePlank', 'side-plank'],
  ['crunchFloor', 'crunch'],
  ['lyingLegRaise', 'lying-leg-raise'],
];

/** Ejercicios sin una animación que sirva en StrengthLog: la ficha muestra solo el mapa y las claves. */
export const NO_IMAGE: readonly string[] = [
  'kelso', // retracción escapular sin doblar los codos: ninguna animación de remo la muestra bien
  'crunchInverso',
  'grahammer',
];

/** Avisos propios: la Prensa HSR usa la animación de la prensa, que va a ritmo normal. */
const NOTES: Record<string, Record<Lang, string>> = {
  prensaHSR: {
    es: 'La animación es de la prensa a ritmo normal: en HSR bajas en 3 s y subes en 3 s.',
    en: 'The animation shows the leg press at a normal pace: in HSR you lower for 3 s and push for 3 s.',
  },
};

function toImage([id, key, near]: (typeof USE)[number]): [string, ExerciseImage] {
  const src = GIFS[key];
  if (!src) throw new Error(`Animación desconocida para ${id}: ${key}`);
  const [file, page] = typeof src === 'string' ? [src, key] : src;
  const image: ExerciseImage = { file, page: `${SITE}/${page}/` };
  if (near) image.near = true;
  if (NOTES[id]) image.note = NOTES[id];
  return [id, image];
}

export const IMAGES: Record<string, ExerciseImage> = Object.fromEntries(USE.map(toImage));

/** Primero la versión de 600 px que StrengthLog sirve en su propia página (por su CDN); si falla, el original. */
export function imageSources(image: ExerciseImage): [string, string] {
  return [`https://i0.wp.com/www.strengthlog.com/wp-content/uploads/${image.file}?w=600&ssl=1`, `${UPLOADS}${image.file}`];
}

export const isAnimated = (image: ExerciseImage) => image.file.toLowerCase().endsWith('.gif');
