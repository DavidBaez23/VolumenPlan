import { describe, expect, it } from 'vitest';
import { DEFAULT_PLAN } from '../data/defaultPlan';
import { planReducer, type PlanAction } from './plan';
import { mdToPlan, planToMd, type SavedPlan } from './planMd';
import type { Plan } from './types';
import { toTemplate } from './week';

const run = (plan: Plan, ...actions: PlanAction[]) => actions.reduce(planReducer, plan);
const uidOf = (plan: Plan, sid: string, ex: string) => plan.sessions.find((s) => s.id === sid)!.items.find((i) => i.exerciseId === ex)!.uid;

const base = run({ ...DEFAULT_PLAN, weekStart: '2026-12-28', targets: { cuad: { min: 7, max: null }, pec: { min: 8, max: 12 } } }, { type: 'markDone', sessionId: 's1', done: true });
const plan = run(
  base,
  { type: 'setDone', uid: uidOf(base, 's1', 'remoAbierto'), delta: -1 },
  { type: 'toggleDone', uid: uidOf(base, 's1', 'lenador') },
  { type: 'add', sessionId: 's1', exerciseId: 'facePull', sets: 3 },
);
const saved: SavedPlan = {
  plan,
  template: toTemplate(DEFAULT_PLAN.sessions),
  core: 'detallado',
  credits: { jalon: { dor: 1, esp: 0.3 } },
  lyftaNames: { 'sled hack squat': 'hack' },
  history: [{ weekStart: '2026-12-21', sessions: run(DEFAULT_PLAN, { type: 'markDone', sessionId: 's2', done: true }).sessions, targets: {}, summary: { met: 11, targets: 15, done: 82, planned: 102 } }],
};

const strip = (p: Plan) => p.sessions.map((s) => ({ name: s.name, day: s.day, done: !!s.done, items: s.items.map(({ exerciseId, sets, done, extra }) => ({ exerciseId, sets, done, extra })) }));

describe('Mi plan en Markdown', () => {
  for (const lang of ['es', 'en'] as const) {
    it(`ida y vuelta sin perder nada (${lang})`, () => {
      const md = planToMd(saved, lang, new Date(2026, 11, 28, 2, 30));
      const r = mdToPlan(md);
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      expect(r.unknown).toEqual([]);
      expect(r.saved.plan.weekStart).toBe('2026-12-28');
      expect(strip(r.saved.plan)).toEqual(strip(plan));
      expect(r.saved.plan.targets).toEqual({ cuad: { min: 7, max: null }, pec: { min: 8, max: 12 } });
      expect(r.saved.template.sessions.map((s) => s.items.map((i) => [i.exerciseId, i.sets]))).toEqual(saved.template.sessions.map((s) => s.items.map((i) => [i.exerciseId, i.sets])));
      expect(r.saved.core).toBe('detallado');
      expect(r.saved.credits).toEqual({ jalon: { dor: 1, esp: 0.3 } });
      expect(r.saved.lyftaNames).toEqual({ 'sled hack squat': 'hack' });
      expect(r.saved.history).toHaveLength(1);
      expect(r.saved.history[0]).toMatchObject({ weekStart: '2026-12-21', summary: { met: 11, targets: 15, done: 82, planned: 102 } });
      expect(r.saved.history[0].sessions[1].done).toBe(true);
    });
  }

  it('se lee como un documento: sin puntos medios y con lo hecho en palabras', () => {
    const md = planToMd(saved, 'es', new Date(2026, 11, 28, 2, 30));
    expect(md).not.toContain('·');
    expect(md).toContain('## Esta semana, del 28 de diciembre de 2026 al 3 de enero de 2027');
    expect(md).toContain('### S1 Torso A (Lunes) [hecha]');
    expect(md).toContain('- Remo Sentado Agarre Abierto: 4 series, hechas 3');
    expect(md).toContain('- Leñador en Polea: 3 series, no se hizo');
    expect(md).toContain('[extra]');
    expect(md).toContain('| Cuádriceps | 7 | sin techo |');
  });

  it('carga una semana escrita a mano, con nombres en inglés y en español', () => {
    const r = mdToPlan(`# Mi semana

## Esta semana
### Pierna (Martes)
- Sled Hack Squat: 4 series
- Hip thrust en máquina: 3
- Sentadilla en la luna: 3 series

### Torso (Jueves)
- Press Banca Inclinado con Mancuernas: 4 sets
`);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.unknown).toEqual(['Sentadilla en la luna']);
    expect(r.saved.plan.sessions.map((s) => [s.name, s.day, s.items.map((i) => [i.exerciseId, i.sets])])).toEqual([
      ['Pierna', 'Martes', [['hack', 4], ['hipThrust', 3]]],
      ['Torso', 'Jueves', [['pressInclinado', 4]]],
    ]);
    // Sin semana tipo en el archivo, la semana cargada hace de semana tipo.
    expect(r.saved.template.sessions).toHaveLength(2);
  });

  it('rechaza un texto sin semana', () => {
    expect(mdToPlan('# Hola\n\nNada que ver.')).toEqual({ ok: false, error: 'plan' });
  });
});
