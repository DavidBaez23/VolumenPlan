import { describe, expect, it } from 'vitest';
import { freeDay, planReducer, sortByDay } from './plan';
import { planFrom } from './storage';
import type { Plan, Session } from './types';

const s = (id: string, day: string, done = false): Session => ({ id, name: id.toUpperCase(), day, items: [{ uid: `${id}-1`, exerciseId: 'jalon', sets: 3 }], ...(done ? { done: true } : {}) });
const plan = (sessions: Session[]): Plan => ({ version: 1, title: '', weekStart: '2026-12-28', sessions, targets: {} });
const days = (p: Plan) => p.sessions.map((x) => `${x.id} ${x.day}`);

describe('orden de las sesiones', () => {
  it('siguen la semana: por día, y las de día sin definir al final', () => {
    const list = [s('a', 'Jueves'), s('b', 'Por definir'), s('c', 'Lunes'), s('d', 'jueves')];
    expect(sortByDay(list).map((x) => x.id)).toEqual(['c', 'a', 'd', 'b']);
    // Ya ordenadas: la misma lista, sin copiar.
    const ok = [s('a', 'Lunes'), s('b', 'Martes')];
    expect(sortByDay(ok)).toBe(ok);
  });

  it('cambiar el día lleva la sesión a su lugar (S6 el martes pasa a S2)', () => {
    const p = plan([s('a', 'Lunes'), s('b', 'Miércoles'), s('c', 'Jueves'), s('d', 'Sábado'), s('e', 'Jueves'), s('f', 'Domingo')]);
    const next = planReducer(p, { type: 'renameSession', sessionId: 'f', day: 'Martes' });
    expect(days(next)).toEqual(['a Lunes', 'f Martes', 'b Miércoles', 'c Jueves', 'e Jueves', 'd Sábado']);
    // Cambiar solo el nombre no reordena.
    expect(planReducer(p, { type: 'renameSession', sessionId: 'f', name: 'Extra' }).sessions.map((x) => x.id)).toEqual(['a', 'b', 'c', 'd', 'e', 'f']);
  });

  it('una sesión nueva toma el primer día libre después del último, y si no queda, el primero libre', () => {
    expect(freeDay([s('a', 'Lunes'), s('b', 'Miércoles'), s('c', 'Jueves'), s('d', 'Sábado')])).toBe(6);
    expect(freeDay([s('a', 'Lunes'), s('b', 'Miércoles'), s('c', 'Domingo')])).toBe(1);
    expect(freeDay(['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'].map((d, i) => s(`x${i}`, d)))).toBeNull();
    const p = planReducer(plan([s('a', 'Lunes'), s('b', 'Miércoles'), s('c', 'Domingo')]), { type: 'addSession', name: 'Nueva', day: 'Martes' });
    expect(p.sessions.map((x) => x.day)).toEqual(['Lunes', 'Martes', 'Miércoles', 'Domingo']);
  });

  it('reordenar cambia qué sesión va en cada día; los días y las hechas se quedan', () => {
    const p = plan([s('a', 'Lunes', true), s('b', 'Miércoles'), s('c', 'Jueves'), s('d', 'Sábado')]);
    const next = planReducer(p, { type: 'reorderSessions', order: ['d', 'b', 'c'] });
    expect(days(next)).toEqual(['a Lunes', 'd Miércoles', 'b Jueves', 'c Sábado']);
    // Un orden incompleto o con una hecha no hace nada.
    expect(planReducer(p, { type: 'reorderSessions', order: ['d', 'b'] })).toBe(p);
    expect(planReducer(p, { type: 'reorderSessions', order: ['a', 'b', 'c'] })).toBe(p);
    expect(planReducer(p, { type: 'reorderSessions', order: ['b', 'b', 'c'] })).toBe(p);
  });

  it('un plan guardado o cargado desordenado se ordena al leerlo', () => {
    const loaded = planFrom(plan([s('a', 'Viernes'), s('b', 'Lunes')]));
    expect(loaded?.sessions.map((x) => x.id)).toEqual(['b', 'a']);
    const reset = planReducer(plan([]), { type: 'reset', plan: plan([s('a', 'Sunday'), s('b', 'Monday')]) });
    expect(reset.sessions.map((x) => x.id)).toEqual(['b', 'a']);
  });
});
