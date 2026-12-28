import { describe, expect, it } from 'vitest';
import { LABEL_ANCHORS } from '../data/bodyAnchors';
import { BODY_BACK, BODY_FRONT, type BodyRegion } from '../data/bodyMap';
import { DEFAULT_PLAN } from '../data/defaultPlan';
import { EXERCISE_BY_ID } from '../data/exercises';
import { MUSCLES, type MuscleId } from '../data/muscles';
import { REGIONS, type BodyView } from './bodyRegions';
import { creditsOf, musclesFor, type CoreMode } from './core';
import { searchCatalog } from './search';
import { viewFromHash } from './view';
import { computeVolume, round1 } from './volume';
import {
  anchorPoint,
  COVER_STEPS,
  coverOf,
  defaultMuscle,
  MAP_H,
  MAP_W,
  mapFills,
  mapRows,
  metCount,
  mostMissing,
  NO_TARGET_FILL,
  PLAN_ONLY_FILL,
  onlySourceOf,
  placeLabels,
  principalMuscle,
  REGION_MUSCLES,
  regionCandidates,
  weekAdds,
  weekUse,
} from './weekMap';

const ids = (mode: CoreMode) => musclesFor(mode).map((m) => m.id);

describe('color del mapa de la semana', () => {
  it('pinta por meta mínima cubierta en cuatro pasos, con sin meta y sin series aparte', () => {
    expect(coverOf(0, 10)).toBe('none');
    expect(coverOf(4.9, 10)).toBe(0);
    expect(coverOf(5, 10)).toBe(1);
    expect(coverOf(7.9, 10)).toBe(1);
    expect(coverOf(8, 10)).toBe(2);
    expect(coverOf(9.96, 10)).toBe(3); // misma tolerancia que "faltan"
    expect(coverOf(12, 10)).toBe(3);
    expect(coverOf(3, null)).toBe('sin');
  });

  it('cada región dice qué grupos caen en ella, igual que el mapa de las fichas', () => {
    for (const view of ['front', 'back'] as BodyView[]) {
      const fromRegions = new Map<BodyRegion, Set<MuscleId>>();
      for (const m of MUSCLES) for (const r of REGIONS[m.id][view] ?? []) fromRegions.set(r, (fromRegions.get(r) ?? new Set()).add(m.id));
      const listed = Object.entries(REGION_MUSCLES[view]) as [BodyRegion, MuscleId[]][];
      expect(new Set(listed.map(([r]) => r))).toEqual(new Set(fromRegions.keys()));
      for (const [r, list] of listed) expect(new Set(list), `${view} ${r}`).toEqual(fromRegions.get(r));
      // Y cada región existe en el dibujo.
      for (const [r] of listed) expect((view === 'front' ? BODY_FRONT : BODY_BACK)[r], `${view} ${r}`).toBeDefined();
    }
  });

  it('en la semana de ejemplo: el deltoide de frente es del hombro anterior y el de espalda del posterior', () => {
    const volume = computeVolume(DEFAULT_PLAN.sessions, undefined, 'simple');
    const rows = mapRows(volume, ids('simple'), null);
    const fills = mapFills(rows, ids('simple'));
    expect(fills.front.get('delts')).toBe(COVER_STEPS[0]); // 2 de 6
    expect(fills.back.get('delts')).toBe(COVER_STEPS[2]); // 5 de 6
    expect(fills.muscle.hlat).toBe(COVER_STEPS[2]); // 7 de 8: sin zona propia, va en su etiqueta
    expect(fills.front.get('chest')).toBe(COVER_STEPS[3]); // 10 de 10
    expect(fills.front.get('biceps')).toBe(NO_TARGET_FILL);
    expect(fills.front.get('adductors')).toBe(COVER_STEPS[1]); // 3 de 6: hack, prensa y RDL
    expect(fills.back.get('adductors')).toBe(COVER_STEPS[1]);
  });

  it('en el modo detallado los oblicuos los pinta el core rotacional, que tiene meta', () => {
    const volume = computeVolume(DEFAULT_PLAN.sessions, undefined, 'detallado');
    const fills = mapFills(mapRows(volume, ids('detallado'), null), ids('detallado'));
    expect(fills.front.get('obliques')).toBe(fills.muscle.crot);
  });

  it('tocar una región compartida pasa de un músculo al siguiente', () => {
    expect(regionCandidates('front', 'delts', new Set(ids('simple')))).toEqual(['hant', 'hlat']);
    expect(regionCandidates('back', 'trapezius', new Set(ids('simple')))).toEqual(['esp', 'trap']);
    expect(regionCandidates('front', 'obliques', new Set(ids('simple')))).toEqual(['obl']);
    expect(regionCandidates('front', 'obliques', new Set(ids('detallado')))).toEqual(['obl', 'crot', 'cant']);
  });
});

describe('vista de una sesión', () => {
  it('lo que aporta cada sesión suma el total de la semana', () => {
    const volume = computeVolume(DEFAULT_PLAN.sessions, undefined, 'simple');
    const week = mapRows(volume, ids('simple'), null);
    const bySession = DEFAULT_PLAN.sessions.map((_, i) => mapRows(volume, ids('simple'), i));
    for (const id of ids('simple')) {
      expect(round1(bySession.reduce((a, r) => a + r[id].total, 0)), id).toBe(round1(week[id].total));
    }
    expect(bySession[2].dor.total).toBe(8); // los dorsales salen enteros del jueves
    expect(bySession[0].dor.total).toBe(0);
  });
});

describe('etiquetas del mapa grande', () => {
  for (const mode of ['simple', 'detallado'] as CoreMode[]) {
    it(`no se pisan y quedan dentro del lienzo (${mode})`, () => {
      const placed = placeLabels(ids(mode));
      expect(placed).toHaveLength(ids(mode).length);
      for (const col of ['left', 'mid', 'right']) {
        const ys = placed.filter((p) => p.column === col).map((p) => p.y);
        for (let i = 1; i < ys.length; i++) expect(ys[i] - ys[i - 1]).toBeGreaterThanOrEqual(57.9);
        for (const y of ys) {
          expect(y).toBeGreaterThanOrEqual(30);
          expect(y).toBeLessThanOrEqual(MAP_H - 40);
        }
      }
    });
  }

  it('cada grupo apunta a una región suya del dibujo', () => {
    for (const m of MUSCLES) {
      const a = LABEL_ANCHORS[m.id];
      expect(REGIONS[m.id][a.view], m.id).toContain(a.region);
      const p = anchorPoint(m.id);
      expect(p.x).toBeGreaterThan(0);
      expect(p.x).toBeLessThan(MAP_W);
    }
  });
});

describe('listas del mapa', () => {
  const volume = computeVolume(DEFAULT_PLAN.sessions, undefined, 'simple');

  it('lo que más falta: de mayor a menor faltante', () => {
    expect(mostMissing(volume, ids('simple')).map((r) => r.id)).toEqual(['cuad', 'isq', 'trap', 'glu', 'hant']);
    expect(defaultMuscle(volume, ids('simple'))).toBe('cuad');
  });

  it('si no falta nada, abre en el primer grupo con series', () => {
    const empty = computeVolume([{ id: 'x', name: 'X', day: '', items: [{ uid: 'a', exerciseId: 'pressInclinado', sets: 30 }] }], {
      pec: { min: 1, max: null }, hant: { min: 1, max: null }, tri: { min: 1, max: null },
      cuad: { min: null, max: null }, isq: { min: null, max: null }, glu: { min: null, max: null }, pant: { min: null, max: null },
      tib: { min: null, max: null }, dor: { min: null, max: null }, esp: { min: null, max: null }, trap: { min: null, max: null },
      hlat: { min: null, max: null }, hpos: { min: null, max: null }, ante: { min: null, max: null }, abd: { min: null, max: null },
      obl: { min: null, max: null }, adu: { min: null, max: null },
    }, 'simple');
    expect(mostMissing(empty, ids('simple'))).toEqual([]);
    expect(defaultMuscle(empty, ids('simple'))).toBe('pec');
  });
});

describe('aductores', () => {
  it('la aducción es su ejercicio directo y las sentadillas les dan lo mismo que al glúteo', () => {
    expect(EXERCISE_BY_ID.aduccion.credits).toEqual({ adu: 1 });
    expect(EXERCISE_BY_ID.hack.credits.adu).toBe(EXERCISE_BY_ID.hack.credits.glu);
    expect(EXERCISE_BY_ID.backSquat.credits.adu).toBe(0.5);
    expect(EXERCISE_BY_ID.copenhague.name).toBe('Side Plank Hip Adduction');
    const volume = computeVolume(DEFAULT_PLAN.sessions, undefined, 'simple');
    expect(round1(volume.adu.total)).toBe(3);
    expect(volume.adu.muscle.min).toBe(6);
  });
});

describe('ejercicios en la semana', () => {
  const volume = computeVolume(DEFAULT_PLAN.sessions, undefined, 'simple');
  const uses = weekUse(DEFAULT_PLAN.sessions);

  it('dice en qué sesiones está cada uno y suma si se repite en la misma', () => {
    expect(uses.get('lateralPolea')).toEqual([{ sessionIndex: 0, sets: 3 }, { sessionIndex: 2, sets: 4 }]);
    const twice = weekUse([{ id: 's', name: 'S', day: '', items: [{ uid: 'a', exerciseId: 'jalon', sets: 3 }, { uid: 'b', exerciseId: 'jalon', sets: 2 }] }]);
    expect(twice.get('jalon')).toEqual([{ sessionIndex: 0, sets: 5 }]);
    expect(uses.has('bulgara')).toBe(false);
  });

  it('lo que suma a la semana y de qué grupos es la única fuente', () => {
    const c = creditsOf(EXERCISE_BY_ID.pressInclinado, 'simple');
    expect(weekAdds(uses.get('pressInclinado')!, c)).toEqual([['pec', 4], ['hant', 2], ['tri', 2]]);
    expect(onlySourceOf('pressInclinado', volume, c)).toEqual(['hant']);
    expect(principalMuscle(c)).toBe('pec');
    expect(principalMuscle(creditsOf(EXERCISE_BY_ID.hack, 'simple'))).toBe('cuad');
  });
});

describe('pestañas y búsqueda', () => {
  it('lee la pestaña del hash de la dirección', () => {
    expect(viewFromHash('')).toBe('semana');
    expect(viewFromHash('#mapa')).toBe('mapa');
    expect(viewFromHash('#/Ejercicios')).toBe('ejercicios');
    expect(viewFromHash('#otra')).toBe('semana');
  });

  it('busca solo entre los de la semana cuando se pide', () => {
    const credits = (e: Parameters<typeof creditsOf>[0]) => creditsOf(e, 'simple');
    const only = new Set(weekUse(DEFAULT_PLAN.sessions).keys());
    const r = searchCatalog({ q: '', muscle: 'dor', equip: '', credits, label: (e) => e.es, lang: 'es', only });
    const found = [...r.common, ...r.more].map((e) => e.id);
    expect(found.every((id) => only.has(id))).toBe(true);
    expect(found.slice(0, 2).sort()).toEqual(['gironda', 'jalon']);
  });
});

describe('el mapa cuenta lo hecho, como la Semana', () => {
  // S1 hecha; S3 hecha en parte (solo 1 de 3 series del primer ejercicio); el resto pendiente.
  const sessions = DEFAULT_PLAN.sessions.map((s, i) =>
    i === 0 ? { ...s, done: true } : i === 2 ? { ...s, done: true, items: s.items.map((it, j) => (j === 0 ? { ...it, done: 1 } : { ...it, done: 0 })) } : s,
  );
  const volume = computeVolume(sessions, undefined, 'simple');
  const all = ids('simple');

  it('con lo hecho solo suman las sesiones hechas, y lo que faltó no cuenta', () => {
    const done = mapRows(volume, all, null, 'hecho');
    const plan = mapRows(volume, all, null, 'plan');
    for (const id of all) {
      expect(done[id].total).toBeCloseTo(volume[id].done, 5);
      expect(plan[id].total).toBeCloseTo(volume[id].total, 5);
      expect(done[id].parts.every((p) => p.done)).toBe(true);
      // La barra de la columna lleva todo: lo hecho y lo que sigue en plan.
      expect(done[id].all).toEqual(plan[id].all);
    }
    expect(metCount(done, all).met).toBeLessThan(metCount(plan, all).met);
  });

  it('con lo hecho, lo que aún no se toca pero está en plan va rayado, no gris', () => {
    const done = mapRows(volume, all, null, 'hecho');
    const fills = mapFills(done, all, true);
    const onlyPlan = all.filter((id) => volume[id].done === 0 && volume[id].pending > 0);
    expect(onlyPlan.length).toBeGreaterThan(0);
    for (const id of onlyPlan) expect(fills.muscle[id]).toBe(PLAN_ONLY_FILL);
    // Sin la opción (el informe PDF), gris como siempre.
    for (const id of onlyPlan) expect(mapFills(done, all).muscle[id]).not.toBe(PLAN_ONLY_FILL);
  });

  it('una sesión pendiente no pinta nada con lo hecho; con lo programado, lo que aportará', () => {
    const pending = sessions.findIndex((s) => !s.done);
    const done = mapRows(volume, all, pending, 'hecho');
    const plan = mapRows(volume, all, pending, 'plan');
    expect(all.every((id) => done[id].total === 0)).toBe(true);
    expect(all.some((id) => plan[id].total > 0)).toBe(true);
  });

  it('lo que falta con lo hecho: primero lo que ni con el plan llega, luego lo que falta hacer de lo programado', () => {
    const list = mostMissing(volume, all, 30, 'hecho');
    const kinds = list.map((r) => r.kind);
    expect(kinds.indexOf('plan')).toBeGreaterThan(kinds.lastIndexOf('falta'));
    expect(list.filter((r) => r.kind === 'falta').map((r) => r.id)).toEqual(mostMissing(volume, all, 30, 'plan').map((r) => r.id));
  });
});
