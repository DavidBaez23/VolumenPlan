import type { MuscleId } from '../data/muscles';
import type { Plan, PlanItem, Session, Target } from './types';
import { MAX_DONE, missingOf, registerRows } from './week';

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
  | { type: 'setTarget'; muscle: MuscleId; target: Target | null }
  | { type: 'resetTargets' }
  | { type: 'reset'; plan: Plan };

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

export function planReducer(plan: Plan, action: PlanAction): Plan {
  switch (action.type) {
    case 'move': {
      const item = plan.sessions.flatMap((s) => s.items).find((i) => i.uid === action.uid);
      if (!item || action.uid === action.beforeUid) return plan;
      // Lo hecho es historia: no sale de su sesión, y a una sesión hecha no llega nada arrastrado.
      const from = sessionOf(plan, action.uid);
      if (from?.done && from.id !== action.toSessionId) return plan;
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
      return { ...plan, sessions: [...plan.sessions, { id: newUid('s'), name: action.name ?? `Sesión ${n}`, day: action.day ?? 'Por definir', items: [] }] };
    }
    case 'registerSession': {
      const items = action.items.filter((i) => i.sets > 0).map((i) => ({ exerciseId: i.exerciseId, sets: clampSets(i.sets) }));
      if (action.sessionId == null) {
        if (plan.sessions.length >= MAX_SESSIONS || items.length === 0) return plan;
        const id = newUid('s');
        const n = plan.sessions.length + 1;
        return {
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
        };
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
        if (!s.done || !s.items.some((i) => i.uid === action.uid)) return s;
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
        if (!s.done || !it || it.extra) return s;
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
          const done = item.done ?? 0;
          return {
            ...s,
            items: done === 0 ? s.items.filter((i) => i.uid !== item.uid) : s.items.map((i) => (i.uid === item.uid ? asPlanned({ ...i, sets: done }, i.uid) : i)),
          };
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
    case 'renameSession':
      return mapSessions(plan, (s) =>
        s.id === action.sessionId
          ? { ...s, name: action.name ?? s.name, day: action.day ?? s.day }
          : s,
      );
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
      return action.plan;
  }
}

/** Código visible de cada sesión: S1, S2… según su posición. */
export const sessionCode = (index: number) => `S${index + 1}`;
