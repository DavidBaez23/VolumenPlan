import { describe, expect, it } from 'vitest';
import { DEFAULT_PLAN } from '../data/defaultPlan';
import { EXERCISES } from '../data/exercises';
import { MUSCLES, MUSCLE_BY_ID } from '../data/muscles';
import { planReducer } from './plan';
import { computeVolume, creditText, isCustomTarget, round1, sessionSets, statusOf } from './volume';

describe('volumen de la semana de ejemplo (Bloque Leicester)', () => {
  const volume = computeVolume(DEFAULT_PLAN.sessions, undefined, 'detallado');
  const total = (id: keyof typeof volume) => round1(volume[id].total);

  it('cuadra las series por sesión con la rutina: 29 / 24 / 29 / 20 (el Bosu no cuenta: es propiocepción)', () => {
    expect(DEFAULT_PLAN.sessions.map(sessionSets)).toEqual([29, 24, 29, 20]);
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
    expect(dor).toEqual([['s3', 'Cable Wide-Grip Lat Pulldown', 4], ['s3', 'Cable Low Seated Row', 4]]);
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
    expect(moved.sessions.map(sessionSets)).toEqual([25, 24, 33, 20]);
    expect(round1(computeVolume(moved.sessions, undefined, 'detallado').pec.total)).toBe(10);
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
    expect(creditText('pressInclinado', 'es', 'detallado')).toBe('Pecho · H. ant. 50 · Tríceps 50');
    expect(creditText('rdlMancuernas', 'es', 'detallado')).toBe('Isquios · Glúteo 60 · Esp. baja 50 · Aduct. 30');
  });
});

describe('duplicar', () => {
  it('copia la tarjeta a otra sesión sin quitar la original', () => {
    const [orig] = DEFAULT_PLAN.sessions[0].items;
    const p = planReducer(DEFAULT_PLAN, { type: 'duplicate', uid: orig.uid, toSessionId: 's4' });
    expect(p.sessions[0].items).toHaveLength(DEFAULT_PLAN.sessions[0].items.length);
    const copy = p.sessions[3].items.at(-1)!;
    expect(copy.exerciseId).toBe(orig.exerciseId);
    expect(copy.sets).toBe(orig.sets);
    expect(copy.uid).not.toBe(orig.uid);
    expect(p.sessions.map(sessionSets)).toEqual([29, 24, 29, 20 + orig.sets]);
  });

  it('en la misma sesión deja la copia justo debajo', () => {
    const [a, b] = DEFAULT_PLAN.sessions[0].items;
    const p = planReducer(DEFAULT_PLAN, { type: 'duplicate', uid: a.uid, toSessionId: 's1' });
    expect(p.sessions[0].items[1].exerciseId).toBe(a.exerciseId);
    expect(p.sessions[0].items[2].uid).toBe(b.uid);
  });

  it('respeta dónde se soltó al arrastrar con Ctrl o Alt', () => {
    const [a] = DEFAULT_PLAN.sessions[0].items;
    const target = DEFAULT_PLAN.sessions[2].items[1];
    const p = planReducer(DEFAULT_PLAN, { type: 'duplicate', uid: a.uid, toSessionId: 's3', beforeUid: target.uid });
    expect(p.sessions[2].items[1].exerciseId).toBe(a.exerciseId);
    expect(p.sessions[2].items[2].uid).toBe(target.uid);
  });
});

describe('metas propias', () => {
  it('cambian el estado de la barra sin tocar el volumen', () => {
    const p = planReducer(DEFAULT_PLAN, { type: 'setTarget', muscle: 'dor', target: { min: 8, max: 12 } });
    const v = computeVolume(p.sessions, p.targets, 'detallado');
    expect(round1(v.dor.total)).toBe(8);
    expect(statusOf(v.dor.muscle, v.dor.total).kind).toBe('zona');
    expect(isCustomTarget(v.dor.muscle, 'detallado')).toBe(true);
    expect(statusOf(computeVolume(DEFAULT_PLAN.sessions, undefined, 'detallado').dor.muscle, 8).kind).toBe('falta');
  });

  it('sin mínimo el grupo deja de tener meta, y restablecer vuelve a las del sistema', () => {
    let p = planReducer(DEFAULT_PLAN, { type: 'setTarget', muscle: 'tib', target: { min: null, max: 6 } });
    expect(computeVolume(p.sessions, p.targets, 'detallado').tib.muscle.max).toBeNull();
    p = planReducer(p, { type: 'setTarget', muscle: 'bic', target: { min: 8, max: null } });
    expect(computeVolume(p.sessions, p.targets, 'detallado').bic.muscle.min).toBe(8);
    p = planReducer(p, { type: 'resetTargets' });
    const v = computeVolume(p.sessions, p.targets, 'detallado');
    expect(v.tib.muscle).toEqual(MUSCLE_BY_ID.tib);
    expect(v.bic.muscle.min).toBeNull();
  });
});

describe('catálogo de Lyfta', () => {
  it('trae más de 150 ejercicios y marca los créditos sin revisar', () => {
    expect(EXERCISES.length).toBeGreaterThan(150);
    expect(EXERCISES.every((e) => e.status === 'confirmado' || e.status === 'estimado')).toBe(true);
    expect(EXERCISES.some((e) => e.status === 'estimado')).toBe(true);
  });

  it('cada grupo muscular con meta tiene ejercicios que lo trabajan', () => {
    for (const m of MUSCLES) {
      const n = EXERCISES.filter((e) => e.credits[m.id] != null).length;
      expect(n, m.name).toBeGreaterThan(1);
    }
  });
});
