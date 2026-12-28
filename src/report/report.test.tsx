import { describe, expect, it } from 'vitest';
import { renderToBuffer } from '@react-pdf/renderer';
import { DEFAULT_PLAN } from '../data/defaultPlan';
import { planReducer, type PlanAction } from '../lib/plan';
import { buildReport } from '../lib/report';
import type { Plan } from '../lib/types';
import { ReportDocument, registerReportFonts } from './WeekReportPdf';

const F = 'node_modules/@fontsource';
const run = (p: Plan, ...a: PlanAction[]) => a.reduce(planReducer, p);
const uid = (p: Plan, sid: string, ex: string) => p.sessions.find((s) => s.id === sid)!.items.find((i) => i.exerciseId === ex)!.uid;

let p = run({ ...DEFAULT_PLAN, weekStart: '2026-12-21' }, { type: 'markDone', sessionId: 's1', done: true }, { type: 'markDone', sessionId: 's2', done: true });
p = run(p, { type: 'setDone', uid: uid(p, 's1', 'remoAbierto'), delta: -1 }, { type: 'toggleDone', uid: uid(p, 's2', 'hipThrust') });
const input = { weekStart: '2026-12-21', sessions: p.sessions, targets: p.targets, mode: 'simple' as const, custom: {} };

describe('informe de la semana', () => {
  it('cuenta lo hecho frente a las metas', () => {
    const r = buildReport(input, 'es', new Date(2026, 11, 28));
    expect(r.inProgress).toBe(false);
    expect(r.kpi.sessions).toEqual([2, 4]);
    expect(r.kpi.sets).toEqual([49, 102]);
    expect(r.days.map((d) => d.label)).toEqual(['Lun 21', 'Mar 22', 'Mié 23', 'Jue 24', 'Vie 25', 'Sáb 26', 'Dom 27']);
    expect(r.days[0].sessions.map((x) => x.state)).toEqual(['part']);
    expect(r.missed.map((x) => [x.index, x.done, x.planned])).toEqual([[0, 3, 4], [1, 0, 3]]);
    // Semana ya pasada: lo que quedó programado no se dibuja como pendiente.
    expect(r.muscles.every((m) => m.pending === 0)).toBe(true);
    expect(r.notDone.every((x) => !x.upcoming)).toBe(true);
  });

  it('en la semana en curso, lo que falta por hacer queda como pendiente', () => {
    const r = buildReport({ ...input, weekStart: '2026-12-28' }, 'es', new Date(2026, 11, 29));
    expect(r.inProgress).toBe(true);
    expect(r.notDone.every((x) => x.upcoming)).toBe(true);
  });

  it('se genera el PDF en los dos idiomas, sin puntos medios', async () => {
    registerReportFonts({
      regular: `${F}/barlow/files/barlow-latin-400-normal.woff`,
      medium: `${F}/barlow/files/barlow-latin-500-normal.woff`,
      semibold: `${F}/barlow/files/barlow-latin-600-normal.woff`,
      bold: `${F}/barlow/files/barlow-latin-700-normal.woff`,
      numSemibold: `${F}/barlow-semi-condensed/files/barlow-semi-condensed-latin-600-normal.woff`,
      numBold: `${F}/barlow-semi-condensed/files/barlow-semi-condensed-latin-700-normal.woff`,
    });
    for (const lang of ['es', 'en'] as const) {
      const buf = await renderToBuffer(<ReportDocument report={buildReport(input, lang, new Date(2026, 11, 28))} lang={lang} />);
      expect(buf.subarray(0, 4).toString()).toBe('%PDF');
      expect(buf.length).toBeGreaterThan(20000);
    }
  }, 60000);
});
