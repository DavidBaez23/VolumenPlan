import type { Lang } from '../i18n/strings';
import { EXERCISES, type Exercise } from './exercises';

// Equipo de cada ejercicio. Casi todo sale del prefijo del nombre de Lyfta (Barbell, Dumbbell, Cable,
// Lever…); los que no lo dicen en el nombre van en EXPLICIT. El primero de la lista es el equipo
// principal y decide la categoría del filtro; los demás son lo que además hace falta (banco, rack…).

export type EquipKind =
  | 'barbell' | 'ezbar' | 'trapbar' | 'dumbbell' | 'kettlebell' | 'cable' | 'machine' | 'smith'
  | 'bodyweight' | 'medball' | 'landmine' | 'plate' | 'bosu' | 'wheel' | 'wristRoller'
  | 'bench' | 'preacher' | 'rack' | 'pullupBar' | 'dipBars' | 'hyperBench' | 'captainsChair' | 'box';

export type EquipCategory = 'barra' | 'mancuernas' | 'kettlebell' | 'polea' | 'maquina' | 'corporal' | 'otro';
export const EQUIP_CATEGORIES: EquipCategory[] = ['barra', 'mancuernas', 'kettlebell', 'polea', 'maquina', 'corporal', 'otro'];

const CATEGORY_OF: Record<EquipKind, EquipCategory> = {
  barbell: 'barra', ezbar: 'barra', trapbar: 'barra', landmine: 'barra',
  dumbbell: 'mancuernas',
  kettlebell: 'kettlebell',
  cable: 'polea',
  machine: 'maquina', smith: 'maquina',
  bodyweight: 'corporal', pullupBar: 'corporal', dipBars: 'corporal', captainsChair: 'corporal', hyperBench: 'corporal',
  medball: 'otro', plate: 'otro', bosu: 'otro', wheel: 'otro', wristRoller: 'otro',
  bench: 'otro', preacher: 'otro', rack: 'otro', box: 'otro',
};

export const EQUIP_LABEL: Record<Lang, Record<EquipKind, string>> = {
  es: {
    barbell: 'Barra', ezbar: 'Barra Z', trapbar: 'Barra hexagonal', dumbbell: 'Mancuernas', kettlebell: 'Kettlebell',
    cable: 'Polea', machine: 'Máquina', smith: 'Máquina Smith', bodyweight: 'Peso corporal', medball: 'Balón medicinal',
    landmine: 'Landmine (barra anclada)', plate: 'Disco', bosu: 'Bosu', wheel: 'Rueda abdominal', wristRoller: 'Rodillo de muñeca',
    bench: 'Banco', preacher: 'Banco Scott', rack: 'Rack', pullupBar: 'Barra de dominadas', dipBars: 'Paralelas',
    hyperBench: 'Banco de hiperextensiones', captainsChair: 'Silla romana', box: 'Escalón o cajón',
  },
  en: {
    barbell: 'Barbell', ezbar: 'EZ bar', trapbar: 'Trap bar', dumbbell: 'Dumbbells', kettlebell: 'Kettlebell',
    cable: 'Cable', machine: 'Machine', smith: 'Smith machine', bodyweight: 'Bodyweight', medball: 'Medicine ball',
    landmine: 'Landmine', plate: 'Weight plate', bosu: 'Bosu ball', wheel: 'Ab wheel', wristRoller: 'Wrist roller',
    bench: 'Bench', preacher: 'Preacher bench', rack: 'Rack', pullupBar: 'Pull-up bar', dipBars: 'Dip bars',
    hyperBench: 'Hyperextension bench', captainsChair: "Captain's chair", box: 'Step or box',
  },
};

export const CATEGORY_LABEL: Record<Lang, Record<EquipCategory, string>> = {
  es: { barra: 'Barra', mancuernas: 'Mancuernas', kettlebell: 'Kettlebell', polea: 'Polea', maquina: 'Máquina', corporal: 'Peso corporal', otro: 'Otro' },
  en: { barra: 'Barbell', mancuernas: 'Dumbbells', kettlebell: 'Kettlebell', polea: 'Cable', maquina: 'Machine', corporal: 'Bodyweight', otro: 'Other' },
};

const PREFIX: [RegExp, EquipKind][] = [
  [/^EZ Barbell/i, 'ezbar'],
  [/^Barbell/i, 'barbell'],
  [/^Trap Bar/i, 'trapbar'],
  [/^Dumbbell/i, 'dumbbell'],
  [/^Kettlebell/i, 'kettlebell'],
  [/^Cable/i, 'cable'],
  [/^(Lever|Sled)/i, 'machine'],
  [/^Smith/i, 'smith'],
  [/^Medicine Ball/i, 'medball'],
  [/^Landmine/i, 'landmine'],
  [/^Weighted Plate/i, 'plate'],
  [/^Bodyweight/i, 'bodyweight'],
  [/^Bosu/i, 'bosu'],
];

/** Lo que el nombre de Lyfta no dice, o lo que además hace falta. Reemplaza a la detección por prefijo. */
const EXPLICIT: Record<string, EquipKind[]> = {
  pulldownDobleC: ['cable'], closeGripPulldown: ['cable'], remoAbierto: ['cable'], remoDoubleD: ['cable'],
  pushdownBarra: ['cable'], bayesian: ['cable'], pullover: ['cable'],
  dominadaProna: ['bodyweight', 'pullupBar'], dominadaSupina: ['bodyweight', 'pullupBar'], assistedPullup: ['machine'],
  dbPullover: ['dumbbell', 'bench'], remoMancuernas: ['dumbbell', 'bench'], oneArmDbRow: ['dumbbell', 'bench'],
  kelso: ['machine'], invertedRow: ['bodyweight'],
  cossack: ['bodyweight'], copenhague: ['bodyweight', 'bench'],
  pressInclinado: ['dumbbell', 'bench'], pressPlano: ['dumbbell', 'bench'], inclineFly: ['dumbbell', 'bench'], dbFly: ['dumbbell', 'bench'],
  smithIncline: ['smith', 'bench'], smithBench: ['smith', 'bench'],
  benchPress: ['barbell', 'bench'], inclineBenchBarbell: ['barbell', 'bench'], declineBench: ['barbell', 'bench'], closeGripBench: ['barbell', 'bench'],
  chestDip: ['bodyweight', 'dipBars'], fondos: ['bodyweight', 'dipBars'], pushUp: ['bodyweight'],
  shoulderPress: ['dumbbell', 'bench'], arnoldPress: ['dumbbell', 'bench'], frontRaise: ['dumbbell'], uprightRow: ['barbell'],
  barbellOhp: ['barbell', 'rack'],
  skullCrusher: ['barbell', 'bench'], dbTricepsExt: ['dumbbell', 'bench'],
  scott: ['ezbar', 'preacher'], crossHammer: ['dumbbell'], inclineCurl: ['dumbbell', 'bench'], concentrationCurl: ['dumbbell', 'bench'],
  curlInversoMancuerna: ['dumbbell'], wristCurlBarra: ['barbell', 'bench'], wristExt: ['dumbbell', 'bench'], wristRoller: ['wristRoller'],
  powerSquat: ['machine'], backSquat: ['barbell', 'rack'], goodMorning: ['barbell', 'rack'], bulgara: ['dumbbell', 'bench'],
  stepUp: ['dumbbell', 'box'], rearLunge: ['dumbbell'], sumoDeadlift: ['barbell'],
  hipThrustBarra: ['barbell', 'bench'], smithHipThrust: ['smith', 'bench'],
  nordic: ['bodyweight'], ghr: ['machine'], hipExt45: ['bodyweight', 'hyperBench'],
  extLumbar: ['bodyweight', 'hyperBench'], hyper45: ['bodyweight', 'hyperBench'],
  pantorrillaUna: ['dumbbell', 'box'], calfHack: ['machine'], fhlCalf: ['bodyweight', 'box'], bwCalf: ['bodyweight', 'box'],
  tibiales: ['kettlebell', 'bench'], tibialPlaca: ['plate', 'bench'], tibialSentado: ['machine'],
  shoulderTaps: ['bodyweight'], russianTwist: ['plate'],
  crunchInverso: ['bodyweight'], rueda: ['wheel'], grahammer: ['bodyweight', 'bench'], declineCrunch: ['bodyweight', 'bench'],
  hangingLegRaise: ['bodyweight', 'pullupBar'], captainsChair: ['captainsChair'],
  frontPlank: ['bodyweight'], sidePlank: ['bodyweight'], crunchFloor: ['bodyweight'], lyingLegRaise: ['bodyweight'],
};

function detect(ex: Exercise): EquipKind[] {
  const explicit = EXPLICIT[ex.id];
  if (explicit) return explicit;
  const hit = PREFIX.find(([re]) => re.test(ex.name));
  return hit ? [hit[1]] : [];
}

const BY_ID = new Map(EXERCISES.map((e) => [e.id, detect(e)]));

/** Equipo del ejercicio: el principal primero. Vacío si no se sabe (no se muestra en la ficha). */
export const equipmentOf = (id: string): EquipKind[] => BY_ID.get(id) ?? [];

/** Categoría del filtro del buscador. Sin equipo conocido, 'otro'. */
export function categoryOf(id: string): EquipCategory {
  const main = equipmentOf(id)[0];
  return main ? CATEGORY_OF[main] : 'otro';
}

export const equipmentText = (id: string, lang: Lang) => equipmentOf(id).map((k) => EQUIP_LABEL[lang][k]).join(' · ');
