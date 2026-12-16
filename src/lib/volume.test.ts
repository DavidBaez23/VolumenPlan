import { describe, expect, it } from 'vitest';
import { DEFAULT_PLAN } from '../data/defaultPlan';
import { EXERCISES } from '../data/exercises';
import { MUSCLES, MUSCLE_BY_ID } from '../data/muscles';
import { planReducer } from './plan';
import { computeVolume, creditText, round1, sessionSets, statusOf } from './volume';

describe('volumen de la semana de ejemplo (Bloque Leicester)', () => {
  const volume = computeVolume(DEFAULT_PLAN.sessions);
  const total = (id: keyof typeof volume) => round1(volume[id].total);

  it('cuadra las series por sesión con la rutina: 29 / 26 / 29 / 20', () => {
    expect(DEFAULT_PLAN.sessions.map(sessionSets)).toEqual([29, 26, 29, 20]);
  });

  it('reparte los créditos como la tabla de la rutina', () => {
    expect(total('pec')).toBe(10);
    expect(total('tri')).toBe(12.5);
    expect(total('bic')).toBe(11.9);
    expect(total('dor')).toBe(8);
    expect(total('esp')).toBe(8.7);
    expect(total('glu')).toBe(9.9);
    expect(total('isq')).toBe(6.9);
    expect(total('ante')).toBe(11);
    expect(total('trap')).toBe(0.9);
  });

  it('guarda de qué ejercicio y sesión sale cada parte', () => {
    const dor = volume.dor.parts.map((p) => [p.sessionId, p.exerciseName, p.value]);
    expect(dor).toEqual([['s3', 'Jalón al pecho', 4], ['s3', 'Remo Gironda', 4]]);
  });
});

describe('estado frente a la meta', () => {
  it('marca faltante, zona, exceso y sin meta', () => {
    expect(statusOf(MUSCLE_BY_ID.dor, 8)).toMatchObject({ kind: 'falta', label: 'faltan 2' });
    expect(statusOf(MUSCLE_BY_ID.pec, 11)).toMatchObject({ kind: 'zona' });
    expect(statusOf(MUSCLE_BY_ID.trap, 9)).toMatchObject({ kind: 'pasa', label: 'pasa por 1' });
    expect(statusOf(MUSCLE_BY_ID.bic, 12)).toMatchObject({ kind: 'sin' });
  });
});

describe('edición del plan', () => {
  it('mover un ejercicio cambia el volumen de sesión, no el total', () => {
    const moved = planReducer(DEFAULT_PLAN, { type: 'move', uid: 's1-2', toSessionId: 's3' });
    expect(moved.sessions.map(sessionSets)).toEqual([25, 26, 33, 20]);
    expect(round1(computeVolume(moved.sessions).pec.total)).toBe(10);
  });

  it('inserta antes de otro ejercicio cuando se suelta encima', () => {
    const moved = planReducer(DEFAULT_PLAN, { type: 'move', uid: 's1-2', toSessionId: 's3', beforeUid: 's3-0' });
    expect(moved.sessions[2].items[0].uid).toBe('s1-2');
  });

  it('mantiene las series entre 1 y 8', () => {
    let p = DEFAULT_PLAN;
    for (let i = 0; i < 10; i++) p = planReducer(p, { type: 'setSets', uid: 's1-0', delta: 1 });
    expect(p.sessions[0].items[0].sets).toBe(8);
    for (let i = 0; i < 10; i++) p = planReducer(p, { type: 'setSets', uid: 's1-0', delta: -1 });
    expect(p.sessions[0].items[0].sets).toBe(1);
  });

  it('solo quita la última sesión si está vacía', () => {
    expect(planReducer(DEFAULT_PLAN, { type: 'removeLastSession' }).sessions).toHaveLength(4);
    const withFifth = planReducer(DEFAULT_PLAN, { type: 'addSession' });
    expect(withFifth.sessions).toHaveLength(5);
    expect(planReducer(withFifth, { type: 'removeLastSession' }).sessions).toHaveLength(4);
  });
});

describe('catálogo', () => {
  it('solo acredita grupos que existen, con créditos entre 0 y 1', () => {
    const ids = new Set(MUSCLES.map((m) => m.id));
    for (const ex of EXERCISES) {
      for (const [id, c] of Object.entries(ex.credits)) {
        expect(ids.has(id as never), `${ex.name} → ${id}`).toBe(true);
        expect(c).toBeGreaterThan(0);
        expect(c).toBeLessThanOrEqual(1);
      }
    }
  });

  it('no repite ids', () => {
    expect(new Set(EXERCISES.map((e) => e.id)).size).toBe(EXERCISES.length);
  });

  it('escribe los créditos con el motor principal sin número', () => {
    expect(creditText('pressInclinado')).toBe('Pecho · H. ant. 50 · Tríceps 50');
    expect(creditText('rdlMancuernas')).toBe('Isquios · Glúteo 60 · Esp. baja 50');
  });
});
