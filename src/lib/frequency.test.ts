import { describe, expect, it } from 'vitest';
import { DEFAULT_PLAN } from '../data/defaultPlan';
import { MUSCLE_BY_ID } from '../data/muscles';
import { planReducer } from './plan';
import type { Session } from './types';
import { computeVolume, freqLow, isCustomTarget } from './volume';

const states = (v: ReturnType<typeof computeVolume>, id: keyof typeof v) => v[id].freq.sessions.map((s) => s.state);

describe('frecuencia por músculo', () => {
  const v = computeVolume(DEFAULT_PLAN.sessions, undefined, 'detallado');

  it('una sesión cuenta con 2 o más series efectivas de créditos del 50 % o más', () => {
    // Pecho: S1 (press inclinado 4 + aperturas 3) y S3 (press declinado 3).
    expect(v.pec.freq.count).toBe(2);
    expect(states(v, 'pec')).toEqual(['cuenta', 'nada', 'cuenta', 'nada']);
  });

  it('lo que aporta menos de 2 se marca, pero no cuenta', () => {
    // Glúteo: S2 sí (abducción + hip thrust); el peso muerto rumano de S3 le da 1.8 al 60 %: no llega.
    expect(v.glu.freq.count).toBe(1);
    expect(states(v, 'glu')).toEqual(['nada', 'cuenta', 'aporta', 'nada']);
    expect(v.glu.freq.sessions[2].counted).toBeCloseTo(1.8);
    expect(freqLow(v.glu)).toBe(true);
  });

  it('el trabajo al 30 % no cuenta aunque sume más de 2', () => {
    const only30: Session[] = [{ id: 'x', name: 'X', day: '', items: [{ uid: 'a', exerciseId: 'hack', sets: 8 }] }];
    const g = computeVolume(only30, undefined, 'detallado').glu;
    expect(g.total).toBeCloseTo(2.4);
    expect(g.freq.count).toBe(0);
    expect(g.freq.sessions[0].state).toBe('aporta');
  });

  it('duplicar un ejercicio en otra sesión sube la frecuencia', () => {
    const uid = DEFAULT_PLAN.sessions[0].items.find((i) => i.exerciseId === 'reverseFly')!.uid;
    expect(v.hpos.freq.count).toBe(1);
    const p = planReducer(DEFAULT_PLAN, { type: 'duplicate', uid, toSessionId: 's3' });
    expect(computeVolume(p.sessions, undefined, 'detallado').hpos.freq.count).toBe(2);
  });

  it('una sesión nueva vacía suma un punto sin trabajo', () => {
    const p = planReducer(DEFAULT_PLAN, { type: 'addSession' });
    const w = computeVolume(p.sessions, undefined, 'detallado');
    expect(w.pec.freq.sessions).toHaveLength(5);
    expect(w.pec.freq.sessions[4].state).toBe('nada');
  });
});

describe('metas de frecuencia', () => {
  it('parten de la tabla de agosto', () => {
    expect(MUSCLE_BY_ID.dor.freq).toBe(3);
    expect(MUSCLE_BY_ID.pec.freq).toBe(2);
    expect([MUSCLE_BY_ID.trap.freq, MUSCLE_BY_ID.lum.freq, MUSCLE_BY_ID.tri.freq]).toEqual([1, 1, 1]);
    expect([MUSCLE_BY_ID.bic.freq, MUSCLE_BY_ID.abd.freq, MUSCLE_BY_ID.obl.freq]).toEqual([null, null, null]);
  });

  it('no se editan: una meta de frecuencia guardada antes se ignora y vale la del sistema', () => {
    let p = planReducer(DEFAULT_PLAN, { type: 'setTarget', muscle: 'glu', target: { min: 14, max: null, freq: 1 } });
    let v = computeVolume(p.sessions, p.targets, 'detallado');
    expect(v.glu.muscle.freq).toBe(MUSCLE_BY_ID.glu.freq);
    expect(v.glu.muscle.min).toBe(14);

    p = planReducer(DEFAULT_PLAN, { type: 'setTarget', muscle: 'pec', target: { min: 10, max: 12, freq: null } });
    v = computeVolume(p.sessions, p.targets, 'detallado');
    expect(v.pec.muscle.freq).toBe(2);
    // Solo la frecuencia distinta ya no hace que la meta cuente como cambiada.
    p = planReducer(DEFAULT_PLAN, { type: 'setTarget', muscle: 'dor', target: { min: MUSCLE_BY_ID.dor.min, max: MUSCLE_BY_ID.dor.max, freq: 1 } });
    v = computeVolume(p.sessions, p.targets, 'detallado');
    expect(isCustomTarget(v.dor.muscle, 'detallado')).toBe(false);
    expect(v.dor.muscle.freq).toBe(3);
  });
});

describe('eliminar sesiones', () => {
  it('quita cualquier sesión, con sus ejercicios, y las demás se renumeran', () => {
    const p = planReducer(DEFAULT_PLAN, { type: 'removeSession', sessionId: 's2' });
    expect(p.sessions.map((s) => s.id)).toEqual(['s1', 's3', 's4']);
    expect(computeVolume(p.sessions, undefined, 'detallado').cuad.total).toBe(0);
  });

  it('nunca deja la semana sin sesiones', () => {
    let p = DEFAULT_PLAN;
    for (const id of ['s1', 's2', 's3', 's4']) p = planReducer(p, { type: 'removeSession', sessionId: id });
    expect(p.sessions.map((s) => s.id)).toEqual(['s4']);
  });
});
