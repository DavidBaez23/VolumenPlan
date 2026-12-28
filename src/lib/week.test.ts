import { describe, expect, it } from 'vitest';
import { DEFAULT_PLAN } from '../data/defaultPlan';
import { planReducer, type PlanAction } from './plan';
import type { Plan } from './types';
import { computeVolume, round1, sessionSets, weekStatus } from './volume';
import { missingOf, registerRows, sameAsTemplate, startFromTemplate, toTemplate, weekProgress } from './week';

const run = (plan: Plan, ...actions: PlanAction[]) => actions.reduce(planReducer, plan);
const uidOf = (plan: Plan, sessionId: string, exerciseId: string) =>
  plan.sessions.find((s) => s.id === sessionId)!.items.find((i) => i.exerciseId === exerciseId)!.uid;
const item = (plan: Plan, sessionId: string, exerciseId: string) =>
  plan.sessions.find((s) => s.id === sessionId)!.items.find((i) => i.exerciseId === exerciseId);
const vol = (plan: Plan) => computeVolume(plan.sessions, undefined, 'detallado');

describe('hecho y programado', () => {
  it('sin nada marcado, todo está en plan y el total es el de siempre', () => {
    const v = vol(DEFAULT_PLAN);
    expect(round1(v.dor.done)).toBe(0);
    expect(round1(v.dor.pending)).toBe(8);
    expect(round1(v.dor.total)).toBe(8);
    expect(weekProgress(DEFAULT_PLAN.sessions)).toEqual({ done: 0, total: 102, sessionsDone: 0, sessions: 4 });
  });

  it('marcar una sesión hecha pasa lo programado a hecho', () => {
    const p = run(DEFAULT_PLAN, { type: 'markDone', sessionId: 's3', done: true });
    const v = vol(p);
    expect(round1(v.dor.done)).toBe(8);
    expect(round1(v.dor.pending)).toBe(0);
    expect(weekProgress(p.sessions)).toMatchObject({ done: 29, total: 102, sessionsDone: 1 });
    expect(v.dor.freq.countDone).toBe(1);
  });

  it('una excepción (3 de 4) cuenta lo hecho y deja lo que faltó fuera del volumen', () => {
    const p0 = run(DEFAULT_PLAN, { type: 'markDone', sessionId: 's3', done: true });
    const uid = uidOf(p0, 's3', 'jalon');
    const p = run(p0, { type: 'setDone', uid, delta: -1 });
    expect(item(p, 's3', 'jalon')).toMatchObject({ sets: 4, done: 3 });
    expect(missingOf(p.sessions[2], item(p, 's3', 'jalon')!)).toBe(1);
    expect(round1(vol(p).dor.done)).toBe(7);
    expect(sessionSets(p.sessions[2])).toBe(28);
    // Volver a 4 borra la excepción.
    expect(item(run(p, { type: 'setDone', uid, delta: 1 }), 's3', 'jalon')).toEqual({ uid, exerciseId: 'jalon', sets: 4 });
  });

  it('lo programado se puede cambiar solo en sesiones sin hacer', () => {
    const p = run(DEFAULT_PLAN, { type: 'markDone', sessionId: 's1', done: true });
    const uid = uidOf(p, 's1', 'pressInclinado');
    expect(run(p, { type: 'setSets', uid, delta: 1 })).toBe(p);
  });

  it('lo hecho no se mueve y a una sesión hecha no llega nada arrastrado', () => {
    const p = run(DEFAULT_PLAN, { type: 'markDone', sessionId: 's1', done: true });
    const fromDone = uidOf(p, 's1', 'pressInclinado');
    const fromOpen = uidOf(p, 's2', 'hack');
    expect(run(p, { type: 'move', uid: fromDone, toSessionId: 's2' })).toBe(p);
    expect(run(p, { type: 'move', uid: fromOpen, toSessionId: 's1' })).toBe(p);
    expect(run(p, { type: 'duplicate', uid: fromOpen, toSessionId: 's1' })).toBe(p);
    // Duplicar desde una sesión hecha a una pendiente copia lo programado, sin lo hecho.
    const d = run(p, { type: 'setDone', uid: fromDone, delta: -2 }, { type: 'duplicate', uid: fromDone, toSessionId: 's2' });
    expect(d.sessions[1].items.at(-1)).toMatchObject({ exerciseId: 'pressInclinado', sets: 4 });
    expect(d.sessions[1].items.at(-1)).not.toHaveProperty('done');
  });

  it('pasar lo que faltó lo suma en la sesión elegida y deja lo hecho donde estaba', () => {
    const p0 = run(DEFAULT_PLAN, { type: 'markDone', sessionId: 's3', done: true });
    const uid = uidOf(p0, 's3', 'rdlMancuernas');
    const p = run(p0, { type: 'setDone', uid, delta: -2 }, { type: 'passMissing', uid, toSessionId: 's4' });
    expect(item(p, 's3', 'rdlMancuernas')).toEqual({ uid, exerciseId: 'rdlMancuernas', sets: 1 });
    expect(item(p, 's4', 'rdlMancuernas')).toMatchObject({ sets: 2 });
    // Mismo ejercicio ya programado en el destino: se suman sus series.
    const q0 = run(DEFAULT_PLAN, { type: 'markDone', sessionId: 's1', done: true });
    const lat = uidOf(q0, 's1', 'lateralPolea');
    const q = run(q0, { type: 'setDone', uid: lat, delta: -3 }, { type: 'passMissing', uid: lat, toSessionId: 's3' });
    expect(item(q, 's1', 'lateralPolea')).toBeUndefined();
    expect(item(q, 's3', 'lateralPolea')).toMatchObject({ sets: 7 });
  });

  it('desmarcar vuelve todo a programado y lo extra pasa a ser programado', () => {
    const p0 = run(DEFAULT_PLAN, { type: 'markDone', sessionId: 's2', done: true }, { type: 'add', sessionId: 's2', exerciseId: 'facePull', sets: 3 });
    expect(item(p0, 's2', 'facePull')).toMatchObject({ extra: true, sets: 3 });
    const p = run(p0, { type: 'markDone', sessionId: 's2', done: false });
    expect(p.sessions[1].done).toBe(false);
    expect(p.sessions[1].items.every((i) => i.done == null && !i.extra)).toBe(true);
  });
});

describe('casilla por ejercicio', () => {
  it('desmarcar un ejercicio lo deja a la vista como no hecho, y volver a marcarlo lo completa', () => {
    const p0 = run(DEFAULT_PLAN, { type: 'markDone', sessionId: 's2', done: true });
    const hack = uidOf(p0, 's2', 'hack');
    const p = run(p0, { type: 'toggleDone', uid: hack });
    expect(item(p, 's2', 'hack')).toMatchObject({ sets: 4, done: 0 });
    expect(missingOf(p.sessions[1], item(p, 's2', 'hack')!)).toBe(4);
    expect(item(run(p, { type: 'toggleDone', uid: hack }), 's2', 'hack')).toEqual({ uid: hack, exerciseId: 'hack', sets: 4 });
    // Un parcial (2 de 4) pasa a hecho completo.
    const part = run(p0, { type: 'setDone', uid: hack, delta: -2 }, { type: 'toggleDone', uid: hack });
    expect(item(part, 's2', 'hack')).toEqual({ uid: hack, exerciseId: 'hack', sets: 4 });
  });

  it('si no se hizo nada, la sesión vuelve a estar pendiente', () => {
    let p = run(DEFAULT_PLAN, { type: 'markDone', sessionId: 's4', done: true });
    for (const i of p.sessions[3].items) p = run(p, { type: 'toggleDone', uid: i.uid });
    expect(p.sessions[3].done).toBe(false);
    expect(p.sessions[3].items.every((i) => i.done == null)).toBe(true);
  });

  it('marcar la sesión desde "hecha en parte" deja todo hecho', () => {
    const p0 = run(DEFAULT_PLAN, { type: 'markDone', sessionId: 's2', done: true });
    const p = run(p0, { type: 'toggleDone', uid: uidOf(p0, 's2', 'hack') }, { type: 'markDone', sessionId: 's2', done: true });
    expect(p.sessions[1].items.every((i) => i.done == null)).toBe(true);
  });

  it('en una sesión sin marcar, cada ejercicio se marca por separado y cuenta como hecho', () => {
    const hack = uidOf(DEFAULT_PLAN, 's2', 'hack');
    const p = run(DEFAULT_PLAN, { type: 'toggleDone', uid: hack });
    const s2 = p.sessions.find((s) => s.id === 's2')!;
    expect(s2.done).toBeFalsy();
    expect(item(p, 's2', 'hack')!.done).toBe(4);
    const v = vol(p);
    // Lo marcado ya es hecho; lo demás de S2 sigue en plan.
    expect(v.cuad.parts.filter((x) => x.sessionId === 's2' && x.done).map((x) => x.exerciseId)).toEqual(['hack']);
    expect(v.cuad.parts.some((x) => x.sessionId === 's2' && !x.done)).toBe(true);
    expect(weekProgress(p.sessions).done).toBe(4);
    // Sus flechas cuentan lo hecho; en 0 vuelve a estar en plan.
    const less = run(p, { type: 'setDone', uid: hack, delta: -1 });
    expect(item(less, 's2', 'hack')!.done).toBe(3);
    expect(missingOf(less.sessions.find((s) => s.id === 's2')!, item(less, 's2', 'hack')!)).toBe(1);
    expect(item(run(less, ...Array(3).fill({ type: 'setDone', uid: hack, delta: -1 })), 's2', 'hack')!.done).toBeUndefined();
    // Desmarcar lo devuelve al plan.
    expect(run(p, { type: 'toggleDone', uid: hack })).toEqual(DEFAULT_PLAN);
  });

  it('al marcar el último ejercicio, la sesión queda hecha; lo hecho a medias sigue como excepción', () => {
    const s2 = DEFAULT_PLAN.sessions.find((s) => s.id === 's2')!;
    const [first, ...rest] = s2.items;
    let p = run(DEFAULT_PLAN, { type: 'toggleDone', uid: first.uid }, { type: 'setDone', uid: first.uid, delta: -1 });
    for (const i of rest) p = run(p, { type: 'toggleDone', uid: i.uid });
    const done = p.sessions.find((s) => s.id === 's2')!;
    expect(done.done).toBe(true);
    expect(done.items[0].done).toBe(first.sets - 1);
    expect(done.items.slice(1).every((i) => i.done == null)).toBe(true);
  });

  it('lo marcado se reordena en su sesión pero no sale de ella', () => {
    const p = run(DEFAULT_PLAN, { type: 'markDone', sessionId: 's2', done: true });
    const s2 = p.sessions.find((s) => s.id === 's2')!;
    const last = s2.items[s2.items.length - 1];
    const moved = run(p, { type: 'move', uid: last.uid, toSessionId: 's2', beforeUid: s2.items[0].uid });
    expect(moved.sessions.find((s) => s.id === 's2')!.items[0].uid).toBe(last.uid);
    expect(run(p, { type: 'move', uid: last.uid, toSessionId: 's3' })).toBe(p);
    const ticked = run(DEFAULT_PLAN, { type: 'toggleDone', uid: uidOf(DEFAULT_PLAN, 's2', 'hack') });
    expect(run(ticked, { type: 'move', uid: uidOf(DEFAULT_PLAN, 's2', 'hack'), toSessionId: 's3' })).toBe(ticked);
  });
});

describe('registrar una sesión (Lyfta)', () => {
  it('cruza lo programado con lo hecho: completo, parcial, no hecho y extra', () => {
    const items = DEFAULT_PLAN.sessions[1].items; // tibiales 2, abducción 3, hack 4, hipThrust 3, prensaHSR 3, curl 3, pantorrilla 3, lumbar 3
    const rows = registerRows(items, [
      { exerciseId: 'hack', sets: 4 },
      { exerciseId: 'hipThrust', sets: 2 },
      { exerciseId: 'abduccion', sets: 4 },
      { exerciseId: 'facePull', sets: 3 },
    ]);
    const by = Object.fromEntries(rows.map((r) => [r.exerciseId, r.kind]));
    expect(by).toMatchObject({ hack: 'completo', hipThrust: 'parcial', abduccion: 'mas', tibiales: 'nada', facePull: 'extra' });
  });

  it('marca la sesión hecha con las series reales y vuelve a registrar sin duplicar extras', () => {
    const log = [{ exerciseId: 'hack', sets: 4 }, { exerciseId: 'hipThrust', sets: 2 }, { exerciseId: 'facePull', sets: 3 }];
    const p = run(DEFAULT_PLAN, { type: 'registerSession', sessionId: 's2', items: log });
    const s2 = p.sessions[1];
    expect(s2.done).toBe(true);
    expect(item(p, 's2', 'hack')).not.toHaveProperty('done');
    expect(item(p, 's2', 'hipThrust')).toMatchObject({ sets: 3, done: 2 });
    expect(item(p, 's2', 'tibiales')).toMatchObject({ sets: 2, done: 0 });
    expect(item(p, 's2', 'facePull')).toMatchObject({ sets: 3, extra: true });
    const again = run(p, { type: 'registerSession', sessionId: 's2', items: log });
    expect(again.sessions[1].items.filter((i) => i.exerciseId === 'facePull')).toHaveLength(1);
  });

  it('en una sesión nueva entra todo como hecho', () => {
    const p = run(DEFAULT_PLAN, { type: 'registerSession', sessionId: null, items: [{ exerciseId: 'hack', sets: 3 }] });
    expect(p.sessions).toHaveLength(5);
    expect(p.sessions[4]).toMatchObject({ done: true, items: [{ exerciseId: 'hack', sets: 3 }] });
  });
});

describe('estado de la semana por músculo', () => {
  it('distingue lo que ya está programado de lo que ni con el plan llega', () => {
    const v = vol(DEFAULT_PLAN);
    // Dorsales: meta 10, programado 8 → faltan 2 sin programar.
    expect(weekStatus(v.dor)).toMatchObject({ kind: 'falta', gap: 2 });
    // Pecho: meta 10–12, programado 10 → 10 en plan.
    expect(weekStatus(v.pec)).toMatchObject({ kind: 'plan', gap: 10 });
    const done = vol(run(DEFAULT_PLAN, { type: 'markDone', sessionId: 's1', done: true }, { type: 'markDone', sessionId: 's3', done: true }));
    expect(weekStatus(done.pec).kind).toBe('zona');
  });
});

describe('semana tipo', () => {
  it('reacomodar esta semana no toca la semana tipo; empezar semana nueva vuelve a ella', () => {
    const tpl = toTemplate(DEFAULT_PLAN.sessions);
    const p0 = run(DEFAULT_PLAN, { type: 'markDone', sessionId: 's1', done: true });
    // Marcar como hecha no cambia la organización.
    expect(sameAsTemplate(p0.sessions, tpl)).toBe(true);
    const p = run(p0, { type: 'move', uid: uidOf(p0, 's2', 'hack'), toSessionId: 's3' });
    expect(sameAsTemplate(p.sessions, tpl)).toBe(false);
    // Registrar con un extra tampoco: lo extra se hizo una vez, no es parte del plan.
    const logged = run(DEFAULT_PLAN, { type: 'registerSession', sessionId: 's2', items: [{ exerciseId: 'facePull', sets: 3 }] });
    expect(sameAsTemplate(logged.sessions, tpl)).toBe(true);
    expect(toTemplate(logged.sessions).sessions[1].items.some((i) => i.exerciseId === 'facePull')).toBe(false);
    const next = startFromTemplate(p, tpl);
    expect(next.sessions.map(sessionSets)).toEqual([29, 24, 29, 20]);
    expect(next.sessions.some((s) => s.done)).toBe(false);
  });
});

describe('lo marcado por separado se guarda', () => {
  it('pasa por el navegador y por Mi plan (.md) sin perderse', async () => {
    const { planFrom } = await import('./storage');
    const { planToMd, mdToPlan } = await import('./planMd');
    const hack = uidOf(DEFAULT_PLAN, 's2', 'hack');
    const p = run(DEFAULT_PLAN, { type: 'toggleDone', uid: hack }, { type: 'setDone', uid: hack, delta: -1 });
    expect(item(planFrom(JSON.parse(JSON.stringify(p)))!, 's2', 'hack')!.done).toBe(3);
    const md = planToMd({ plan: p, template: toTemplate(p.sessions), core: 'simple', credits: {}, lyftaNames: {}, history: [] }, 'es', new Date(2026, 11, 28));
    const r = mdToPlan(md);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const s2 = r.saved.plan.sessions.find((s) => s.name === DEFAULT_PLAN.sessions.find((x) => x.id === 's2')!.name)!;
    expect(s2.done).toBeFalsy();
    expect(s2.items.filter((i) => i.done != null).map((i) => [i.exerciseId, i.done])).toEqual([['hack', 3]]);
  });
});
