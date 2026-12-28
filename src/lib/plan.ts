import type { MuscleId } from '../data/muscles';
import { dayIndex } from './dates';
import type { Plan, PlanItem, Session, Target } from './types';
import { isMarked, MAX_DONE, missingOf, registerRows } from './week';

export const MAX_SESSIONS = 7;
export const MIN_SETS = 1;
export const MAX_SETS = 8;

export type PlanAction =
  | { type: 'move'; uid: string; toSessionId: string; beforeUid?: string | null }
  | { type: 'setSets'; uid: string; delta: number }
  | { type: 'add'; sessionId: string; exerciseId: string; sets: number }
  | { type: 'remove'; uid: string }
  | { type: 'addSession'; name?: string; day?: string }
  | { type: 'removeLastSession' }
  | { type: 'removeSession'; sessionId: string }
  /** Registra lo que se hizo (p. ej. desde Lyfta) en una sesión, o en una nueva (sessionId null), y la marca hecha. */
  | {
      type: 'registerSession';
      sessionId: string | null;
      items: { exerciseId: string; sets: number }[];
      name?: string;
      day?: string;
    }
  /** Marca o desmarca una sesión entera como hecha. */
  | { type: 'markDone'; sessionId: string; done: boolean }
  /** Excepción en una sesión hecha: series hechas de un ejercicio. */
  | { type: 'setDone'; uid: string; delta: number }
  /** Casilla de un ejercicio de una sesión hecha: hecho ↔ no se hizo (un parcial pasa a hecho). */
  | { type: 'toggleDone'; uid: string }
  /** Lleva lo que faltó de un ejercicio de una sesión hecha a una sesión pendiente. */
  | { type: 'passMissing'; uid: string; toSessionId: string }
  | { type: 'duplicate'; uid: string; toSessionId: string; beforeUid?: string | null }
  | { type: 'renameSession'; sessionId: string; name?: string; day?: string }
  /**
   * Cambia qué sesión va en cada día de entrenamiento: `order` son las sesiones pendientes en su nuevo orden.
   * Los días se quedan donde estaban; las sesiones hechas no se mueven.
   */
  | { type: 'reorderSessions'; order: string[] }
  | { type: 'setTarget'; muscle: MuscleId; target: Target | null }
  | { type: 'resetTargets' }
  | { type: 'reset'; plan: Plan };

/**
 * Las sesiones en el orden de la semana: por su día, lunes primero. Las del mismo día y las de día sin definir
 * (al final) conservan su orden. Así S1, S2… siguen la semana y una sesión nueva nunca queda después de una
 * de un día posterior.
 */
export function sortByDay(sessions: Session[]): Session[] {
  const key = (x: Session) => dayIndex(x.day) ?? 7;
  const sorted = sessions
    .map((x, i) => ({ x, i }))
    .sort((a, b) => key(a.x) - key(b.x) || a.i - b.i)
    .map((r) => r.x);
  return sorted.every((x, i) => x === sessions[i]) ? sessions : sorted;
}

/** Día (lunes = 0) para una sesión nueva: el primero libre después del último usado; si no queda, el primero libre. */
export function freeDay(sessions: Session[]): number | null {
  const used = new Set(sessions.map((x) => dayIndex(x.day)).filter((k): k is number => k != null));
  const last = Math.max(-1, ...used);
  for (let k = last + 1; k < 7; k++) if (!used.has(k)) return k;
  for (let k = 0; k < 7; k++) if (!used.has(k)) return k;
  return null;
}

const sorted = (plan: Plan): Plan => {
  const sessions = sortByDay(plan.sessions);
  return sessions === plan.sessions ? plan : { ...plan, sessions };
};

let counter = 0;
export const newUid = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${(counter++).toString(36)}`;

const mapSessions = (plan: Plan, fn: (s: Session) => Session): Plan => ({ ...plan, sessions: plan.sessions.map(fn) });
const sessionOf = (plan: Plan, uid: string) => plan.sessions.find((s) => s.items.some((i) => i.uid === uid));
const isDoneSession = (plan: Plan, id: string) => !!plan.sessions.find((s) => s.id === id)?.done;
/** Copia de un ejercicio como programado, sin nada de lo hecho. */
const asPlanned = (i: PlanItem, uid: string): PlanItem => ({ uid, exerciseId: i.exerciseId, sets: i.sets });
const clampSets = (n: number) => Math.min(20, Math.max(1, Math.round(n)));
/** Una sesión hecha en la que no se hizo nada vuelve a estar pendiente: sigue en plan, con todo programado. */
const settle = (s: Session): Session =>
  s.done && s.items.length > 0 && s.items.every((i) => !i.extra && i.done === 0)
    ? { ...s, done: false, items: s.items.map((i) => asPlanned(i, i.uid)) }
    : s;
/**
 * Una sesión sin marcar en la que ya se marcaron todos los ejercicios queda hecha. Lo completo deja de llevar
 * `done` (en una sesión hecha, sin `done` es completo); lo que se hizo a medias se queda como excepción.
 */
const complete = (s: Session): Session => {
  const planned = s.items.filter((i) => !i.extra);
  if (s.done || planned.length === 0 || !planned.every((i) => i.done != null)) return s;
  return { ...s, done: true, items: s.items.map((i) => (i.extra || i.done !== i.sets ? i : asPlanned(i, i.uid))) };
};

export function planReducer(plan: Plan, action: PlanAction): Plan {
  switch (action.type) {
    case 'move': {
      const item = plan.sessions.flatMap((s) => s.items).find((i) => i.uid === action.uid);
      if (!item || action.uid === action.beforeUid) return plan;
      // Lo hecho es historia: se reordena dentro de su sesión pero no sale de ella, y a una sesión hecha
      // no llega nada arrastrado.
      const from = sessionOf(plan, action.uid);
      if (from && isMarked(from, item) && from.id !== action.toSessionId) return plan;
      if (isDoneSession(plan, action.toSessionId) && from?.id !== action.toSessionId) return plan;
      const without = mapSessions(plan, (s) => ({ ...s, items: s.items.filter((i) => i.uid !== action.uid) }));
      return mapSessions(without, (s) => {
        if (s.id !== action.toSessionId) return s;
        const items = s.items.slice();
        const at = action.beforeUid ? items.findIndex((i) => i.uid === action.beforeUid) : -1;
        items.splice(at >= 0 ? at : items.length, 0, item);
        return { ...s, items };
      });
    }
    case 'setSets':
      if (sessionOf(plan, action.uid)?.done) return plan;
      return mapSessions(plan, (s) => ({
        ...s,
        items: s.items.map((i) =>
          i.uid === action.uid ? { ...i, sets: Math.min(MAX_SETS, Math.max(MIN_SETS, i.sets + action.delta)) } : i,
        ),
      }));
    case 'add':
      // En una sesión hecha, lo añadido es algo que se hizo sin estar programado.
      return mapSessions(plan, (s) =>
        s.id === action.sessionId
          ? {
              ...s,
              items: [
                ...s.items,
                s.done
                  ? { uid: newUid(s.id), exerciseId: action.exerciseId, sets: action.sets, extra: true }
                  : { uid: newUid(s.id), exerciseId: action.exerciseId, sets: action.sets },
              ],
            }
          : s,
      );
    case 'remove':
      return mapSessions(plan, (s) => ({ ...s, items: s.items.filter((i) => i.uid !== action.uid) }));
    case 'addSession': {
      const n = plan.sessions.length + 1;
      if (n > MAX_SESSIONS) return plan;
      return sorted({ ...plan, sessions: [...plan.sessions, { id: newUid('s'), name: action.name ?? `Sesión ${n}`, day: action.day ?? 'Por definir', items: [] }] });
    }
    case 'registerSession': {
      const items = action.items.filter((i) => i.sets > 0).map((i) => ({ exerciseId: i.exerciseId, sets: clampSets(i.sets) }));
      if (action.sessionId == null) {
        if (plan.sessions.length >= MAX_SESSIONS || items.length === 0) return plan;
        const id = newUid('s');
        const n = plan.sessions.length + 1;
        return sorted({
          ...plan,
          sessions: [
            ...plan.sessions,
            {
              id,
              name: action.name ?? `Sesión ${n}`,
              day: action.day ?? 'Por definir',
              done: true,
              items: items.map((i) => ({ uid: newUid(id), ...i })),
            },
          ],
        });
      }
      return mapSessions(plan, (s) => {
        if (s.id !== action.sessionId) return s;
        const rows = registerRows(s.items, items);
        const planned = s.items.filter((i) => !i.extra);
        const next: PlanItem[] = planned.map((i, k) => {
          const r = rows[k];
          return r.done === i.sets ? { uid: i.uid, exerciseId: i.exerciseId, sets: i.sets } : { uid: i.uid, exerciseId: i.exerciseId, sets: i.sets, done: r.done };
        });
        // Un ejercicio repetido en la sesión: lo hecho cubre al primero y los demás quedan en 0.
        for (const r of rows.slice(planned.length)) next.push({ uid: newUid(s.id), exerciseId: r.exerciseId, sets: r.done, extra: true });
        return { ...s, day: action.day ?? s.day, done: true, items: next };
      });
    }
    case 'markDone':
      return mapSessions(plan, (s) => {
        if (s.id !== action.sessionId) return s;
        // Marcar (también desde "hecha en parte") deja todo lo programado como hecho; lo extra se queda.
        if (action.done) return { ...s, done: true, items: s.items.map((i) => (i.extra ? i : asPlanned(i, i.uid))) };
        // Al desmarcar todo vuelve a ser programado; lo que se hizo de más deja de serlo.
        return { ...s, done: false, items: s.items.map((i) => asPlanned(i, i.uid)) };
      });
    case 'setDone':
      return mapSessions(plan, (s) => {
        const it = s.items.find((i) => i.uid === action.uid);
        if (!it) return s;
        if (!s.done) {
          // Un ejercicio marcado de una sesión en curso: sus flechas cuentan lo hecho; en 0 vuelve a estar en plan.
          if (it.done == null) return s;
          const n = Math.min(MAX_DONE, it.done + action.delta);
          return { ...s, items: s.items.map((i) => (i.uid !== it.uid ? i : n <= 0 ? asPlanned(i, i.uid) : { ...i, done: n })) };
        }
        return settle({
          ...s,
          items: s.items.map((i) => {
            if (i.uid !== action.uid) return i;
            const n = Math.min(MAX_DONE, Math.max(i.extra ? 1 : 0, (i.done ?? i.sets) + action.delta));
            if (i.extra) return { uid: i.uid, exerciseId: i.exerciseId, sets: n, extra: true };
            return n === i.sets ? asPlanned(i, i.uid) : { ...i, done: n };
          }),
        });
      });
    case 'toggleDone':
      return mapSessions(plan, (s) => {
        const it = s.items.find((i) => i.uid === action.uid);
        if (!it || it.extra) return s;
        if (!s.done) {
          // Sesión sin marcar: el ejercicio se marca hecho entero o vuelve a estar en plan. Si ya están todos, la sesión queda hecha.
          return complete({ ...s, items: s.items.map((i) => (i.uid !== it.uid ? i : i.done != null ? asPlanned(i, i.uid) : { ...asPlanned(i, i.uid), done: i.sets })) });
        }
        const full = (it.done ?? it.sets) >= it.sets;
        return settle({
          ...s,
          items: s.items.map((i) => (i.uid !== it.uid ? i : full ? { ...asPlanned(i, i.uid), done: 0 } : asPlanned(i, i.uid))),
        });
      });
    case 'passMissing': {
      const from = sessionOf(plan, action.uid);
      const item = from?.items.find((i) => i.uid === action.uid);
      if (!from || !item || isDoneSession(plan, action.toSessionId)) return plan;
      const missing = missingOf(from, item);
      if (missing <= 0) return plan;
      return mapSessions(plan, (s) => {
        if (s.id === from.id) {
          // Lo programado aquí pasa a ser lo que se hizo; si no se hizo nada, el ejercicio se va entero.
          // En una sesión sin marcar, el ejercicio sigue marcado con lo que se hizo.
          const done = item.done ?? 0;
          const kept = (i: PlanItem): PlanItem => (s.done ? asPlanned({ ...i, sets: done }, i.uid) : { ...asPlanned({ ...i, sets: done }, i.uid), done });
          return complete({
            ...s,
            items: done === 0 ? s.items.filter((i) => i.uid !== item.uid) : s.items.map((i) => (i.uid === item.uid ? kept(i) : i)),
          });
        }
        if (s.id !== action.toSessionId) return s;
        const same = s.items.find((i) => i.exerciseId === item.exerciseId);
        if (same) return { ...s, items: s.items.map((i) => (i === same ? { ...i, sets: clampSets(i.sets + missing) } : i)) };
        return { ...s, items: [...s.items, { uid: newUid(s.id), exerciseId: item.exerciseId, sets: missing }] };
      });
    }
    case 'removeSession': {
      // Siempre queda al menos una sesión; las que siguen se renumeran solas (S3 pasa a S2).
      if (plan.sessions.length <= 1) return plan;
      return { ...plan, sessions: plan.sessions.filter((s) => s.id !== action.sessionId) };
    }
    case 'removeLastSession': {
      const last = plan.sessions[plan.sessions.length - 1];
      if (plan.sessions.length <= 1 || last.items.length > 0) return plan;
      return { ...plan, sessions: plan.sessions.slice(0, -1) };
    }
    case 'renameSession': {
      const next = mapSessions(plan, (s) =>
        s.id === action.sessionId
          ? { ...s, name: action.name ?? s.name, day: action.day ?? s.day }
          : s,
      );
      // Otro día puede ser otro lugar en la semana.
      return action.day != null ? sorted(next) : next;
    }
    case 'reorderSessions': {
      const slots = plan.sessions.map((s, i) => (s.done ? -1 : i)).filter((i) => i >= 0);
      const byId = new Map(plan.sessions.map((s) => [s.id, s]));
      const moving = action.order.map((id) => byId.get(id)).filter((s): s is Session => !!s && !s.done);
      // Solo vale un orden que nombre todas las pendientes, una vez cada una.
      if (moving.length !== slots.length || new Set(moving).size !== slots.length) return plan;
      const sessions = plan.sessions.slice();
      slots.forEach((pos, k) => {
        sessions[pos] = { ...moving[k], day: plan.sessions[pos].day };
      });
      return sorted({ ...plan, sessions });
    }
    case 'duplicate': {
      const item = plan.sessions.flatMap((s) => s.items).find((i) => i.uid === action.uid);
      if (!item || isDoneSession(plan, action.toSessionId)) return plan;
      const copy = asPlanned(item, newUid(action.toSessionId));
      return mapSessions(plan, (s) => {
        if (s.id !== action.toSessionId) return s;
        const items = s.items.slice();
        // Soltada sobre otro ejercicio: antes de él. Si no, en la misma sesión justo debajo del original y en otra al final.
        const before = action.beforeUid ? items.findIndex((i) => i.uid === action.beforeUid) : -1;
        const original = items.findIndex((i) => i.uid === action.uid);
        const at = before >= 0 ? before : original >= 0 ? original + 1 : items.length;
        items.splice(at, 0, copy);
        return { ...s, items };
      });
    }
    case 'setTarget': {
      const targets = { ...(plan.targets ?? {}) };
      if (action.target) targets[action.muscle] = action.target;
      else delete targets[action.muscle];
      return { ...plan, targets };
    }
    case 'resetTargets':
      return { ...plan, targets: {} };
    case 'reset':
      return sorted(action.plan);
  }
}

/** Código visible de cada sesión: S1, S2… según su posición. */
export const sessionCode = (index: number) => `S${index + 1}`;
