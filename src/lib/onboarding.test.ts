import { describe, expect, it } from 'vitest';
import { EXERCISE_BY_ID } from '../data/exercises';
import { musclesFor } from './core';
import { buildWelcomePlan, GOAL_ZONES, goalOf, recommendedTargets, sessionNames, splitsFor, translateSessionName, type SplitId, type Zone } from './onboarding';
import { mdToPlan, planToMd } from './planMd';
import { toTemplate } from './week';
import { computeVolume, isCustomTarget } from './volume';

const NOW = new Date(2026, 11, 28);

describe('bienvenida', () => {
  it('recomienda una rutina según los días', () => {
    expect(splitsFor(2)[0].id).toBe('full');
    expect(splitsFor(3).map((s) => s.id)).toEqual(['full', 'ul_full', 'ppl']);
    expect(splitsFor(4)[0].id).toBe('ul');
    expect(splitsFor(5)[0].id).toBe('ul_ppl');
    expect(splitsFor(6)[0].id).toBe('ppl2');
  });

  it('nombra las sesiones sin repetir', () => {
    expect(sessionNames(['PUSH', 'PULL', 'LEGS', 'PUSH', 'PULL', 'LEGS'], 'es')).toEqual(['Empuje A', 'Tirón A', 'Pierna A', 'Empuje B', 'Tirón B', 'Pierna B']);
    expect(sessionNames(['UA', 'LA', 'UB', 'LB'], 'en')).toEqual(['Upper A', 'Legs A', 'Upper B', 'Legs B']);
    expect(sessionNames(['FA', 'FB', 'FC', 'FA'], 'es')).toEqual(['Cuerpo completo A', 'Cuerpo completo B', 'Cuerpo completo C', 'Cuerpo completo D']);
    expect(sessionNames(['UA', 'LA', 'PUSH', 'PULL', 'LEGS'], 'es')).toEqual(['Torso', 'Pierna A', 'Empuje', 'Tirón', 'Pierna B']);
    expect(translateSessionName('Cuerpo completo D', 'es', 'en')).toBe('Full body D');
    expect(translateSessionName('Tirón', 'es', 'en')).toBe('Pull');
    expect(translateSessionName('Mi sesión', 'es', 'en')).toBeNull();
  });

  it('reconoce el objetivo de unas zonas', () => {
    expect(goalOf(GOAL_ZONES.salto)).toBe('salto');
    expect(goalOf([])).toBe('equilibrado');
    expect(goalOf(['pecho'])).toBeNull();
  });

  it('las zonas prioritarias suben la meta', () => {
    expect(recommendedTargets([]).cuad).toEqual({ min: 8, max: null, freq: 2 });
    expect(recommendedTargets(['pierna']).cuad).toEqual({ min: 12, max: null, freq: 2 });
    expect(recommendedTargets(['pantorrilla']).tib).toEqual({ min: 4, max: 6, freq: 2 });
  });

  const all: [number[], SplitId][] = [[[0, 3], 'full'], [[0, 2, 4], 'full'], [[0, 2, 4], 'ul_full'], [[0, 2, 4], 'ppl'], [[0, 1, 3, 4], 'ul'], [[0, 1, 3, 4], 'ppl_full'], [[0, 1, 2, 3, 4], 'ul_ppl'], [[0, 1, 2, 3, 4], 'ul_full5'], [[0, 1, 2, 3, 4, 5], 'ppl2'], [[0, 1, 2, 3, 4, 5], 'ul3']];
  for (const [days, split] of all) {
    it(`arma ${split} en ${days.length} días con ejercicios del catálogo y cerca de las metas`, () => {
      for (const zones of [[], GOAL_ZONES.salto, GOAL_ZONES.superior]) {
        const plan = buildWelcomePlan({ zones, days, split }, 'es', 'simple', NOW);
        expect(plan.weekStart).toBe('2026-12-28');
        expect(plan.sessions).toHaveLength(days.length);
        expect(plan.sessions.every((s) => s.items.every((i) => !!EXERCISE_BY_ID[i.exerciseId] && i.sets >= 1 && i.sets <= 5))).toBe(true);
        expect(plan.sessions.every((s) => s.items.reduce((a, i) => a + i.sets, 0) <= 30)).toBe(true);
        const v = computeVolume(plan.sessions, plan.targets, 'simple', {}, plan.recommended);
        // Sin prioridades y con 3 días o más, los grupos grandes quedan cerca de su meta mínima.
        if (days.length >= 3 && zones.length === 0) for (const id of ['cuad', 'glu', 'dor', 'pec', 'esp'] as const) expect(v[id].total).toBeGreaterThanOrEqual((v[id].muscle.min ?? 0) * 0.75);
        // Las metas recomendadas no cuentan como metas propias.
        expect(Object.values(v).some((mv) => mv.customTarget)).toBe(false);
      }
    });
  }

  it('con los días suficientes, la rutina recomendada llega a todas las metas mínimas', () => {
    const ids = new Set(musclesFor('simple').map((m) => m.id));
    for (const [zones, days] of [[[], [0, 2, 4]], [[], [0, 1, 3, 4]], [GOAL_ZONES.salto, [0, 1, 3, 4]], [GOAL_ZONES.inferior, [0, 1, 3, 4]], [GOAL_ZONES.superior, [0, 1, 2, 3, 4]]] as [Zone[], number[]][]) {
      const plan = buildWelcomePlan({ zones, days, split: splitsFor(days.length)[0].id }, 'es', 'simple', NOW);
      const v = computeVolume(plan.sessions, {}, 'simple', {}, plan.recommended);
      const short = Object.values(v).filter((mv) => ids.has(mv.muscle.id) && mv.muscle.min != null && mv.total < mv.muscle.min - 0.05);
      expect(short.map((mv) => mv.muscle.id)).toEqual([]);
    }
  });

  it('las metas recomendadas pasan a ser el punto de partida', () => {
    const plan = buildWelcomePlan({ zones: ['pierna'], days: [0, 2, 4], split: 'full' }, 'es', 'simple', NOW);
    const v = computeVolume(plan.sessions, { cuad: { min: 18, max: null } }, 'simple', {}, plan.recommended);
    expect(v.cuad.muscle.min).toBe(18);
    expect(isCustomTarget(v.cuad.muscle, 'simple', plan.recommended)).toBe(true);
    expect(v.pec.muscle.min).toBe(8);
  });

  it('el .md guarda las metas recomendadas y lo elegido', () => {
    const plan = buildWelcomePlan({ zones: GOAL_ZONES.salto, days: [0, 2, 4, 5], split: 'ul' }, 'es', 'simple', NOW);
    const md = planToMd({ plan, template: toTemplate(plan.sessions), core: 'simple', credits: {}, lyftaNames: {}, history: [] }, 'es', NOW);
    const r = mdToPlan(md);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.saved.plan.recommended).toEqual(plan.recommended);
    expect(r.saved.plan.profile).toEqual(plan.profile);
  });
});

describe('guardado de la bienvenida', () => {
  it('el plan guardado conserva las metas recomendadas y lo elegido, y descarta lo inválido', async () => {
    const { planFrom, historyWeekFrom } = await import('./storage');
    const plan = buildWelcomePlan({ zones: ['pierna', 'core'], days: [0, 2, 4], split: 'full' }, 'es', 'simple', NOW);
    const back = planFrom(JSON.parse(JSON.stringify(plan)));
    expect(back?.recommended).toEqual(plan.recommended);
    expect(back?.profile).toEqual({ zones: ['pierna', 'core'], days: [0, 2, 4], split: 'full' });
    const bad = planFrom({ ...plan, profile: { zones: ['pierna', 'cola'], days: [0, 9], split: 'full' } });
    expect(bad?.profile).toEqual({ zones: ['pierna'], days: [0], split: 'full' });
    const h = historyWeekFrom({ weekStart: '2026-12-21', sessions: plan.sessions, targets: {}, recommended: plan.recommended, summary: { met: 1, targets: 2, done: 3, planned: 4 } });
    expect(h?.recommended).toEqual(plan.recommended);
  });
});
