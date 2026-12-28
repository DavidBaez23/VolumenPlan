import { describe, expect, it } from 'vitest';
import { defaultPlan, translatePlanNames } from '../data/defaultPlan';
import { NAMES_ES } from '../data/exerciseNames.es';
import { COMMON_IDS, EXERCISES, EXERCISE_BY_ID } from '../data/exercises';
import { MUSCLES, MUSCLE_EN } from '../data/muscles';
import { exerciseName } from '../i18n/names';
import { STRINGS } from '../i18n/strings';
import { planReducer } from './plan';
import { creditText, statusOf } from './volume';

describe('nombres en español', () => {
  it('cada ejercicio tiene su nombre en español, sin sobrantes ni repetidos', () => {
    const ids = new Set(EXERCISES.map((e) => e.id));
    expect(EXERCISES.filter((e) => !NAMES_ES[e.id]).map((e) => e.id)).toEqual([]);
    expect(Object.keys(NAMES_ES).filter((id) => !ids.has(id))).toEqual([]);
    const names = Object.values(NAMES_ES);
    expect(new Set(names).size).toBe(names.length);
  });

  it('muestra el español por defecto y el nombre exacto de Lyfta en inglés', () => {
    const ex = EXERCISE_BY_ID.pressPlano;
    expect(exerciseName(ex, 'es')).toBe('Press Banca Plano con Mancuernas');
    expect(exerciseName(ex, 'en')).toBe('Dumbbell Bench Press');
    expect(exerciseName(EXERCISE_BY_ID.benchPress, 'es')).toBe('Press Banca Plano con Barra');
  });

  it('cada grupo muscular tiene nombre en inglés', () => {
    for (const m of MUSCLES) expect(MUSCLE_EN[m.id]?.name, m.id).toBeTruthy();
  });
});

describe('ejercicios comunes', () => {
  it('la lista solo nombra ejercicios del catálogo', () => {
    expect(COMMON_IDS.filter((id) => !EXERCISE_BY_ID[id])).toEqual([]);
    expect(new Set(COMMON_IDS).size).toBe(COMMON_IDS.length);
  });

  it('cada grupo con meta tiene al menos dos comunes que lo trabajan como motor principal o secundario fuerte', () => {
    for (const m of MUSCLES.filter((x) => x.min != null)) {
      const n = EXERCISES.filter((e) => e.common && (e.credits[m.id] ?? 0) >= 0.5).length;
      expect(n, m.name).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('textos en inglés', () => {
  it('traduce el estado de cada barra', () => {
    const pec = MUSCLES.find((m) => m.id === 'pec')!;
    expect(statusOf(pec, 7, 'en').label).toBe('3 to go');
    expect(statusOf(pec, 11, 'en').label).toBe('in range');
    expect(statusOf(pec, 14, 'en').label).toBe('2 over');
    expect(statusOf(pec, 7).label).toBe('faltan 3');
  });

  it('escribe los créditos con los nombres cortos de cada idioma', () => {
    expect(creditText('pressInclinado', 'en', 'detallado')).toBe('Chest, Front delt 50, Triceps 50');
    expect(creditText('pressInclinado', 'es', 'detallado')).toBe('Pecho, H. ant. 50, Tríceps 50');
  });

  it('los dos idiomas tienen los mismos textos', () => {
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.es).sort());
  });
});

describe('cambiar de idioma', () => {
  it('traduce los nombres del ejemplo, los días y "Sesión N", pero no lo que escribió la persona', () => {
    let plan = planReducer(defaultPlan('es'), { type: 'addSession' });
    plan = planReducer(plan, { type: 'renameSession', sessionId: 's3', name: 'Mi torso' });
    const en = translatePlanNames(plan, 'es', 'en');
    expect(en.title).toBe('Typical week of the Leicester block');
    expect(en.sessions.map((s) => [s.name, s.day])).toEqual([
      ['Upper A', 'Monday'],
      ['Legs & power', 'Wednesday'],
      ['Mi torso', 'Thursday'],
      ['Arms & power', 'Saturday'],
      ['Session 5', 'TBD'],
    ]);
    // Ida y vuelta: vuelve a quedar igual.
    expect(translatePlanNames(en, 'en', 'es')).toEqual(plan);
    // Los ejercicios y series no cambian.
    expect(en.sessions.map((s) => s.items)).toEqual(plan.sessions.map((s) => s.items));
  });

  it('el ejemplo en inglés es la misma semana con otros nombres', () => {
    const es = defaultPlan('es');
    const en = defaultPlan('en');
    expect(en.sessions.map((s) => s.items)).toEqual(es.sessions.map((s) => s.items));
  });
});
