import { useEffect, useMemo, useState, type Dispatch } from 'react';
import { translatePlanNames } from '../data/defaultPlan';
import type { MuscleId } from '../data/muscles';
import type { Lang } from '../i18n/strings';
import { useCore } from './CoreContext';
import type { PlanAction } from './plan';
import { loadHistory, loadSummary, loadTemplate, saveHistory, saveSummary, saveTemplate } from './storage';
import { mondayOf, nextWeekStart, weekWhen } from './dates';
import type { Plan } from './types';
import { computeVolume, type MuscleVolume } from './volume';
import { joinSessions } from './history';
import {
  addToHistory,
  mergeHistory,
  plannedTotal,
  sameAsTemplate,
  startFromTemplate,
  toTemplate,
  weekProgress,
  type HistoryWeek,
  type WeekProgress,
  type WeekSummary,
  type WeekTemplate,
} from './week';

export interface Week {
  progress: WeekProgress;
  /** Lunes de esta semana ('AAAA-MM-DD'). */
  weekStart: string;
  /** Si la semana guardada ya pasó, es la de hoy o es una que viene. */
  when: 'past' | 'current' | 'future';
  /** Lunes de la semana que empezaría con "Empezar semana nueva". */
  nextStart: string;
  /** Semanas anteriores, la más reciente primero. */
  history: HistoryWeek[];
  /** Esta semana ya no está organizada como la semana tipo. */
  differs: boolean;
  /** Cómo va esta semana, en el formato del resumen (con lo hecho antes de cambiar de rutina, si se cambió). */
  current: WeekSummary;
  /** Resumen de la semana anterior, hasta que se cierre. */
  summary: WeekSummary | null;
  dismissSummary: () => void;
  saveAsTemplate: () => void;
  startNewWeek: (saveFirst: boolean) => void;
  /**
   * Al crear una rutina o cargar el ejemplo: la semana tipo pasa a ser la nueva. Antes, si en esta semana se hizo
   * algo, se guarda en el historial: crear una rutina nunca borra lo hecho.
   */
  resetTo: (plan: Plan) => void;
  translate: (from: Lang, to: Lang) => void;
  /** La semana tipo, el resumen y el historial de una copia cargada (el historial se junta con el de aquí). */
  restore: (tpl: WeekTemplate, summary: WeekSummary | null, history: HistoryWeek[]) => void;
  /** Para la copia: la semana tipo vigente. */
  template: WeekTemplate;
}

const EPS = 0.05;

export function useWeek(plan: Plan, dispatch: Dispatch<PlanAction>, volume: Record<MuscleId, MuscleVolume>): Week {
  const { muscles, mode, custom } = useCore();
  const [template, setTemplate] = useState<WeekTemplate>(() => loadTemplate(plan));
  const [summary, setSummary] = useState<WeekSummary | null>(loadSummary);
  const [history, setHistory] = useState<HistoryWeek[]>(loadHistory);

  useEffect(() => saveTemplate(template), [template]);
  useEffect(() => saveSummary(summary), [summary]);
  useEffect(() => saveHistory(history), [history]);
  const weekStart = plan.weekStart ?? mondayOf(new Date());

  const progress = useMemo(() => weekProgress(plan.sessions), [plan.sessions]);
  // Si a mitad de semana se creó otra rutina, lo hecho con la anterior ya está en el historial con esta misma fecha:
  // la semana completa es esa parte más la rutina de ahora.
  const earlier = history.find((h) => h.weekStart === weekStart && h.sessions.length > 0);
  const joined = useMemo(() => (earlier ? joinSessions(earlier.sessions, plan.sessions) : null), [earlier, plan.sessions]);
  const current = useMemo((): WeekSummary => {
    const sessions = joined ?? plan.sessions;
    const vol = joined ? computeVolume(joined, plan.targets, mode, custom, plan.recommended) : volume;
    const withMin = muscles.map((m) => vol[m.id]).filter((mv) => mv.muscle.min != null);
    return {
      met: withMin.filter((mv) => mv.done >= mv.muscle.min! - EPS).length,
      targets: withMin.length,
      done: weekProgress(sessions).done,
      planned: plannedTotal(sessions),
    };
  }, [joined, plan.sessions, plan.targets, plan.recommended, mode, custom, volume, muscles]);
  // Al historial va la semana tal como quedó, si se hizo algo en ella (una sesión o un ejercicio marcado).
  const archive = () => {
    if (progress.done <= 0) return;
    const week = { weekStart, sessions: joined ?? plan.sessions, targets: plan.targets, recommended: plan.recommended, summary: current };
    setHistory((h) => addToHistory(h, week));
  };

  return {
    progress,
    weekStart,
    when: weekWhen(weekStart),
    nextStart: nextWeekStart(weekStart),
    history,
    differs: !sameAsTemplate(plan.sessions, template),
    current,
    summary,
    dismissSummary: () => setSummary(null),
    saveAsTemplate: () => setTemplate(toTemplate(plan.sessions)),
    startNewWeek: (saveFirst) => {
      const tpl = saveFirst ? toTemplate(plan.sessions) : template;
      if (saveFirst) setTemplate(tpl);
      setSummary(current);
      archive();
      dispatch({ type: 'reset', plan: startFromTemplate(plan, tpl, nextWeekStart(weekStart)) });
    },
    resetTo: (p) => {
      archive();
      setTemplate(toTemplate(p.sessions));
      setSummary(null);
    },

    restore: (tpl, s, h) => {
      setTemplate(tpl);
      setSummary(s);
      setHistory((mine) => mergeHistory(mine, h));
    },
    template,
    translate: (from, to) =>
      setTemplate((tpl) => toTemplate(translatePlanNames({ version: 1, title: '', sessions: tpl.sessions }, from, to).sessions)),
  };
}

const noop = () => {};

/**
 * Una semana anterior presentada como la semana del tablero, para verla sin cambiarla: su avance y su resumen
 * son los de entonces, y nada de lo que hace "Week" (empezar semana, guardar semana tipo...) tiene efecto.
 */
export function pastWeekOf(week: Week, h: HistoryWeek): Week {
  return {
    ...week,
    progress: weekProgress(h.sessions),
    weekStart: h.weekStart,
    when: 'past',
    differs: false,
    current: h.summary,
    summary: null,
    dismissSummary: noop,
    saveAsTemplate: noop,
    startNewWeek: noop,
    resetTo: noop,
    translate: noop,
    restore: noop,
  };
}
