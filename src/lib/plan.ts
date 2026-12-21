import type { MuscleId } from '../data/muscles';
import type { Plan, Session, Target } from './types';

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
  /** Escribe una sesión real importada: reemplaza o añade a una sesión, o crea una nueva (sessionId null). */
  | {
      type: 'importSession';
      sessionId: string | null;
      mode: 'replace' | 'append';
      items: { exerciseId: string; sets: number }[];
      name?: string;
      day?: string;
    }
  | { type: 'duplicate'; uid: string; toSessionId: string; beforeUid?: string | null }
  | { type: 'renameSession'; sessionId: string; name?: string; day?: string }
  | { type: 'setTarget'; muscle: MuscleId; target: Target | null }
  | { type: 'resetTargets' }
  | { type: 'reset'; plan: Plan };

let counter = 0;
export const newUid = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${(counter++).toString(36)}`;

const mapSessions = (plan: Plan, fn: (s: Session) => Session): Plan => ({ ...plan, sessions: plan.sessions.map(fn) });

export function planReducer(plan: Plan, action: PlanAction): Plan {
  switch (action.type) {
    case 'move': {
      const item = plan.sessions.flatMap((s) => s.items).find((i) => i.uid === action.uid);
      if (!item || action.uid === action.beforeUid) return plan;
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
      return mapSessions(plan, (s) => ({
        ...s,
        items: s.items.map((i) =>
          i.uid === action.uid ? { ...i, sets: Math.min(MAX_SETS, Math.max(MIN_SETS, i.sets + action.delta)) } : i,
        ),
      }));
    case 'add':
      return mapSessions(plan, (s) =>
        s.id === action.sessionId
          ? { ...s, items: [...s.items, { uid: newUid(s.id), exerciseId: action.exerciseId, sets: action.sets }] }
          : s,
      );
    case 'remove':
      return mapSessions(plan, (s) => ({ ...s, items: s.items.filter((i) => i.uid !== action.uid) }));
    case 'addSession': {
      const n = plan.sessions.length + 1;
      if (n > MAX_SESSIONS) return plan;
      return { ...plan, sessions: [...plan.sessions, { id: newUid('s'), name: action.name ?? `Sesión ${n}`, day: action.day ?? 'Por definir', items: [] }] };
    }
    case 'importSession': {
      const items = action.items
        .filter((i) => i.sets > 0)
        .map((i) => ({ exerciseId: i.exerciseId, sets: Math.min(20, Math.max(1, Math.round(i.sets))) }));
      if (action.sessionId == null) {
        if (plan.sessions.length >= MAX_SESSIONS) return plan;
        const id = newUid('s');
        const n = plan.sessions.length + 1;
        return {
          ...plan,
          sessions: [
            ...plan.sessions,
            { id, name: action.name ?? `Sesión ${n}`, day: action.day ?? 'Por definir', items: items.map((i) => ({ uid: newUid(id), ...i })) },
          ],
        };
      }
      return mapSessions(plan, (s) =>
        s.id !== action.sessionId
          ? s
          : {
              ...s,
              day: action.day ?? s.day,
              items: [...(action.mode === 'replace' ? [] : s.items), ...items.map((i) => ({ uid: newUid(s.id), ...i }))],
            },
      );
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
      if (!item) return plan;
      const copy = { ...item, uid: newUid(action.toSessionId) };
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
