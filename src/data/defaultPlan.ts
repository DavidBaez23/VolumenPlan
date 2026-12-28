import type { Lang } from '../i18n/strings';
import { mondayOf } from '../lib/dates';
import { translateSessionName } from '../lib/onboarding';
import type { Plan, Session } from '../lib/types';

// Semana de ejemplo: Bloque Leicester (diciembre 2026), solo las series que cuentan para el volumen.
const session = (id: string, name: string, day: string, items: [string, number][]): Session => ({
  id,
  name,
  day,
  items: items.map(([exerciseId, sets], i) => ({ uid: `${id}-${i}`, exerciseId, sets })),
});

const EXAMPLE: Record<Lang, { title: string; sessions: [string, string][] }> = {
  es: {
    title: 'Semana tipo del Bloque Leicester',
    sessions: [['Torso A', 'Lunes'], ['Pierna potencia', 'Miércoles'], ['Torso B', 'Jueves'], ['Brazos y potencia', 'Sábado']],
  },
  en: {
    title: 'Typical week of the Leicester block',
    sessions: [['Upper A', 'Monday'], ['Legs & power', 'Wednesday'], ['Upper B', 'Thursday'], ['Arms & power', 'Saturday']],
  },
};

const ITEMS: [string, number][][] = [
  [
    ['crunchInverso', 3], ['lenador', 3], ['pressInclinado', 4], ['remoAbierto', 4], ['seatedFly', 3],
    ['reverseFly', 3], ['lateralPolea', 3], ['pushdownBarra', 3], ['farmer', 3],
  ],
  [
    ['tibiales', 2], ['abduccion', 3], ['hack', 4], ['hipThrust', 3],
    ['prensaHSR', 3], ['curlFemAcostado', 3], ['pantorrillaUna', 3], ['extLumbar', 3],
  ],
  [
    ['crunchPolea', 3], ['pallof', 3], ['rdlMancuernas', 3], ['jalon', 4], ['declinePress', 3],
    ['gironda', 4], ['lateralPolea', 4], ['wristCurl', 3], ['wristExt', 2],
  ],
  [
    ['lanzRotacional', 3], ['rueda', 3], ['bayesian', 3], ['katana', 3], ['scott', 2],
    ['pushdownCuerda', 3], ['curlInverso', 3],
  ],
];

export function defaultPlan(lang: Lang = 'es'): Plan {
  const ex = EXAMPLE[lang];
  return {
    version: 1,
    title: ex.title,
    weekStart: mondayOf(new Date()),
    sessions: ITEMS.map((items, i) => session(`s${i + 1}`, ex.sessions[i][0], ex.sessions[i][1], items)),
  };
}

export const DEFAULT_PLAN: Plan = defaultPlan('es');

export const DAYS: Record<Lang, string[]> = {
  es: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo', 'Por definir'],
  en: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday', 'TBD'],
};
const NEW_SESSION: Record<Lang, RegExp> = { es: /^Sesión (\d+)$/, en: /^Session (\d+)$/ };
const newSession = (lang: Lang, n: string) => (lang === 'es' ? `Sesión ${n}` : `Session ${n}`);

/**
 * Al cambiar de idioma traduce solo lo que la app escribió por la persona: el título y los nombres del ejemplo,
 * los días de la semana y "Sesión N". Lo que ella haya escrito se queda igual.
 */
export function translatePlanNames(plan: Plan, from: Lang, to: Lang): Plan {
  if (from === to) return plan;
  const a = EXAMPLE[from];
  const b = EXAMPLE[to];
  return {
    ...plan,
    title: plan.title === a.title ? b.title : plan.title,
    sessions: plan.sessions.map((s) => {
      let name = s.name;
      const k = a.sessions.findIndex(([n]) => n === s.name);
      if (k >= 0) name = b.sessions[k][0];
      const m = s.name.match(NEW_SESSION[from]);
      if (m) name = newSession(to, m[1]);
      if (k < 0 && !m) name = translateSessionName(s.name, from, to) ?? name;
      const d = DAYS[from].indexOf(s.day);
      return { ...s, name, day: d >= 0 ? DAYS[to][d] : s.day };
    }),
  };
}
