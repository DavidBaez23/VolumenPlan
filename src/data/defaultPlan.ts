import type { Plan, Session } from '../lib/types';

// Semana de ejemplo: Bloque Leicester (diciembre 2026), solo las series que cuentan para el volumen.
const session = (id: string, name: string, day: string, items: [string, number][]): Session => ({
  id,
  name,
  day,
  items: items.map(([exerciseId, sets], i) => ({ uid: `${id}-${i}`, exerciseId, sets })),
});

export const DEFAULT_PLAN: Plan = {
  version: 1,
  title: 'Semana tipo · Bloque Leicester',
  sessions: [
    session('s1', 'Torso A', 'Lunes', [
      ['crunchInverso', 3], ['lenador', 3], ['pressInclinado', 4], ['remoAbierto', 4], ['seatedFly', 3],
      ['reverseFly', 3], ['lateralPolea', 3], ['pushdownBarra', 3], ['farmer', 3],
    ]),
    session('s2', 'Pierna potencia', 'Miércoles', [
      ['bosuKB', 2], ['tibiales', 2], ['abduccion', 3], ['hack', 4], ['hipThrust', 3],
      ['prensaHSR', 3], ['curlFemAcostado', 3], ['pantorrillaUna', 3], ['extLumbar', 3],
    ]),
    session('s3', 'Torso B', 'Jueves', [
      ['crunchPolea', 3], ['pallof', 3], ['rdlMancuernas', 3], ['jalon', 4], ['declinePress', 3],
      ['gironda', 4], ['lateralPolea', 4], ['wristCurl', 3], ['wristExt', 2],
    ]),
    session('s4', 'Brazos y potencia', 'Sábado', [
      ['lanzRotacional', 3], ['rueda', 3], ['bayesian', 3], ['katana', 3], ['scott', 2],
      ['pushdownCuerda', 3], ['curlInverso', 3],
    ]),
  ],
};
