import { describe, expect, it } from 'vitest';
import { DEFAULT_PLAN } from '../data/defaultPlan';
import { addDays } from './dates';
import { backupIsOld, chartWeeks, daysSince, joinSessions, viewableWeeks, weeksAgo, weekSteps } from './history';
import { planReducer } from './plan';
import { mdToPlan, planToMd } from './planMd';
import { historyFrom } from './storage';
import { addToHistory, compactHistory, DETAILED_WEEKS, mergeHistory, type HistoryWeek } from './week';

const sum = (done: number, planned = 100) => ({ met: 0, targets: 0, done, planned });
const wk = (weekStart: string, done: number, sessions = DEFAULT_PLAN.sessions): HistoryWeek => ({ weekStart, sessions, targets: {}, summary: sum(done) });
/** Lunes desde el 28 de diciembre de 2026, hacia atrás. */
const monday = (k: number) => addDays('2026-12-28', -7 * k);

describe('historial que no se pierde', () => {
  it('pasadas las 52 semanas, las viejas se quedan con su resumen, sin borrarse', () => {
    let h: HistoryWeek[] = [];
    for (let k = 60; k >= 1; k--) h = addToHistory(h, wk(monday(k), k));
    expect(h).toHaveLength(60);
    expect(h[0].weekStart).toBe(monday(1));
    expect(h.slice(0, DETAILED_WEEKS).every((x) => x.sessions.length > 0)).toBe(true);
    expect(h.slice(DETAILED_WEEKS).every((x) => x.sessions.length === 0)).toBe(true);
    expect(h[59].summary.done).toBe(60);
  });

  it('cargar una copia junta los historiales y, en la misma semana, gana la de más series hechas', () => {
    const mine = [wk(monday(1), 50), wk(monday(3), 10)];
    const theirs = [wk(monday(1), 30), wk(monday(2), 40), wk(monday(3), 20)];
    const m = mergeHistory(mine, theirs);
    expect(m.map((x) => [x.weekStart, x.summary.done])).toEqual([
      [monday(1), 50],
      [monday(2), 40],
      [monday(3), 20],
    ]);
  });

  it('una semana compacta no le gana a la misma semana con detalle', () => {
    const compact = { ...wk(monday(2), 40), sessions: [] };
    expect(mergeHistory([compact], [wk(monday(2), 40)])[0].sessions.length).toBeGreaterThan(0);
  });

  it('el historial guardado se lee compactado y ordenado', () => {
    const raw = [wk(monday(70), 1), ...Array.from({ length: 55 }, (_, k) => wk(monday(k + 1), k))];
    const h = historyFrom(raw);
    expect(h).toHaveLength(56);
    expect(h[0].weekStart).toBe(monday(1));
    expect(h[55].sessions).toEqual([]);
  });

  it('la copia en .md trae las semanas compactas y las de dos rutinas', () => {
    const joined = joinSessions(planReducer(DEFAULT_PLAN, { type: 'markDone', sessionId: 's1', done: true }).sessions, DEFAULT_PLAN.sessions);
    const history = compactHistory([{ ...wk(monday(1), 29), sessions: joined }, { ...wk(monday(60), 12), sessions: [] }]);
    const md = planToMd({ plan: DEFAULT_PLAN, template: { version: 1, sessions: [] }, core: 'simple', credits: {}, lyftaNames: {}, history }, 'es', new Date(2026, 11, 28));
    const back = mdToPlan(md);
    expect(back.ok).toBe(true);
    if (!back.ok) return;
    expect(back.saved.history[0].sessions).toHaveLength(5);
    expect(back.saved.history[0].summary.done).toBe(29);
    expect(back.saved.history[1]).toMatchObject({ weekStart: monday(60), sessions: [], summary: { done: 12 } });
  });
});

describe('cambiar de rutina a mitad de semana', () => {
  it('lo hecho con la rutina anterior se junta con la nueva; lo que no se tocó, no', () => {
    const before = planReducer(DEFAULT_PLAN, { type: 'markDone', sessionId: 's1', done: true });
    const joined = joinSessions(before.sessions, DEFAULT_PLAN.sessions);
    expect(joined).toHaveLength(DEFAULT_PLAN.sessions.length + 1);
    expect(new Set(joined.map((s) => s.id)).size).toBe(joined.length);
    expect(joined.filter((s) => s.done)).toHaveLength(1);
  });

  it('un ejercicio marcado en una sesión sin cerrar también cuenta como hecho', () => {
    const uid = DEFAULT_PLAN.sessions[1].items[0].uid;
    const before = planReducer(DEFAULT_PLAN, { type: 'toggleDone', uid });
    expect(joinSessions(before.sessions, [])).toHaveLength(1);
  });
});

describe('navegar entre semanas', () => {
  const history = [wk(monday(1), 5), { ...wk(monday(2), 4), sessions: [] }, wk(monday(3), 3), wk(monday(0), 9)];
  const viewable = viewableWeeks(history, monday(0));

  it('solo se abren las anteriores a esta que aún tienen sus sesiones', () => {
    expect(viewable.map((h) => h.weekStart)).toEqual([monday(1), monday(3)]);
  });

  it('las flechas van a la anterior, a la siguiente y de vuelta a esta semana', () => {
    expect(weekSteps(viewable, null)).toEqual({ older: monday(1), newer: null, canNewer: false });
    expect(weekSteps(viewable, monday(1))).toEqual({ older: monday(3), newer: null, canNewer: true });
    expect(weekSteps(viewable, monday(3))).toEqual({ older: null, newer: monday(1), canNewer: true });
    expect(weekSteps([], null).older).toBeNull();
  });

  it('cuenta las semanas desde la de hoy', () => {
    const now = new Date(2026, 11, 30);
    expect(weeksAgo(monday(1), now)).toBe(1);
    expect(weeksAgo(monday(5), now)).toBe(5);
  });

  it('la gráfica tiene doce semanas seguidas y deja vacías las que no tienen registro', () => {
    const c = chartWeeks(history, { weekStart: monday(0), done: 7, planned: 50 });
    expect(c).toHaveLength(12);
    expect(c[11]).toMatchObject({ weekStart: monday(0), done: 7, current: true });
    expect(c[10]).toMatchObject({ weekStart: monday(1), done: 5, current: false });
    expect(c[9].done).toBe(4);
    expect(c[7].done).toBeNull();
  });
});

describe('copia del plan', () => {
  it('se ofrece si nunca se hizo o tiene más de 4 semanas', () => {
    const now = new Date(2026, 11, 28, 12);
    expect(backupIsOld(null, now)).toBe(true);
    expect(backupIsOld(new Date(2026, 11, 1).toISOString(), now)).toBe(false);
    expect(backupIsOld(new Date(2026, 10, 20).toISOString(), now)).toBe(true);
    expect(daysSince(new Date(2026, 11, 27, 23).toISOString(), now)).toBe(1);
    expect(daysSince('no es fecha', now)).toBeNull();
  });
});
