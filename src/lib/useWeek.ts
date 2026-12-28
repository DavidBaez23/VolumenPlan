import { useEffect, useMemo, useState, type Dispatch } from 'react';
import { translatePlanNames } from '../data/defaultPlan';
import type { MuscleId } from '../data/muscles';
import type { Lang } from '../i18n/strings';
import { useCore } from './CoreContext';
import type { PlanAction } from './plan';
import { loadHistory, loadSummary, loadTemplate, MAX_HISTORY, saveHistory, saveSummary, saveTemplate } from './storage';
import { mondayOf, nextWeekStart, weekWhen } from './dates';
import type { Plan } from './types';
import type { MuscleVolume } from './volume';
import {
  addToHistory,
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
  /** Cómo va esta semana, en el formato del resumen. */
  current: WeekSummary;
  /** Resumen de la semana anterior, hasta que se cierre. */
  summary: WeekSummary | null;
  dismissSummary: () => void;
  saveAsTemplate: () => void;
  startNewWeek: (saveFirst: boolean) => void;
  /** Al restablecer el ejemplo: la semana tipo pasa a ser el ejemplo. */
  resetTo: (plan: Plan) => void;
  translate: (from: Lang, to: Lang) => void;
  /** La semana tipo, el resumen y el historial de una copia cargada. */
  restore: (tpl: WeekTemplate, summary: WeekSummary | null, history: HistoryWeek[]) => void;
  /** Para la copia: la semana tipo vigente. */
  template: WeekTemplate;
}

const EPS = 0.05;

export function useWeek(plan: Plan, dispatch: Dispatch<PlanAction>, volume: Record<MuscleId, MuscleVolume>): Week {
  const { muscles } = useCore();
  const [template, setTemplate] = useState<WeekTemplate>(() => loadTemplate(plan));
  const [summary, setSummary] = useState<WeekSummary | null>(loadSummary);
  const [history, setHistory] = useState<HistoryWeek[]>(loadHistory);

  useEffect(() => saveTemplate(template), [template]);
  useEffect(() => saveSummary(summary), [summary]);
  useEffect(() => saveHistory(history), [history]);
  const weekStart = plan.weekStart ?? mondayOf(new Date());

  const progress = useMemo(() => weekProgress(plan.sessions), [plan.sessions]);
  const current = useMemo((): WeekSummary => {
    const withMin = muscles.map((m) => volume[m.id]).filter((mv) => mv.muscle.min != null);
    return {
      met: withMin.filter((mv) => mv.done >= mv.muscle.min! - EPS).length,
      targets: withMin.length,
      done: progress.done,
      planned: plannedTotal(plan.sessions),
    };
  }, [muscles, volume, progress.done, plan.sessions]);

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
      // Al historial va la semana tal como quedó, si se hizo algo en ella.
      if (progress.sessionsDone > 0) {
        setHistory((h) => addToHistory(h, { weekStart, sessions: plan.sessions, targets: plan.targets, recommended: plan.recommended, summary: current }, MAX_HISTORY));
      }
      dispatch({ type: 'reset', plan: startFromTemplate(plan, tpl, nextWeekStart(weekStart)) });
    },
    resetTo: (p) => {
      setTemplate(toTemplate(p.sessions));
      setSummary(null);
    },

    restore: (tpl, s, h) => {
      setTemplate(tpl);
      setSummary(s);
      setHistory(h);
    },
    template,
    translate: (from, to) =>
      setTemplate((tpl) => toTemplate(translatePlanNames({ version: 1, title: '', sessions: tpl.sessions }, from, to).sessions)),
  };
}
