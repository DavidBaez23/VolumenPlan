import { useEffect, useMemo, useState, type Dispatch } from 'react';
import { translatePlanNames } from '../data/defaultPlan';
import type { MuscleId } from '../data/muscles';
import type { Lang } from '../i18n/strings';
import { useCore } from './CoreContext';
import type { PlanAction } from './plan';
import { loadSummary, loadTemplate, saveSummary, saveTemplate } from './storage';
import type { Plan } from './types';
import type { MuscleVolume } from './volume';
import {
  plannedTotal,
  sameAsTemplate,
  startFromTemplate,
  toTemplate,
  weekProgress,
  type WeekProgress,
  type WeekSummary,
  type WeekTemplate,
} from './week';

export interface Week {
  progress: WeekProgress;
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
  /** La semana tipo y el resumen de una copia cargada. */
  restore: (tpl: WeekTemplate, summary: WeekSummary | null) => void;
  /** Para la copia: la semana tipo vigente. */
  template: WeekTemplate;
}

const EPS = 0.05;

export function useWeek(plan: Plan, dispatch: Dispatch<PlanAction>, volume: Record<MuscleId, MuscleVolume>): Week {
  const { muscles } = useCore();
  const [template, setTemplate] = useState<WeekTemplate>(() => loadTemplate(plan));
  const [summary, setSummary] = useState<WeekSummary | null>(loadSummary);

  useEffect(() => saveTemplate(template), [template]);
  useEffect(() => saveSummary(summary), [summary]);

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
    differs: !sameAsTemplate(plan.sessions, template),
    current,
    summary,
    dismissSummary: () => setSummary(null),
    saveAsTemplate: () => setTemplate(toTemplate(plan.sessions)),
    startNewWeek: (saveFirst) => {
      const tpl = saveFirst ? toTemplate(plan.sessions) : template;
      if (saveFirst) setTemplate(tpl);
      setSummary(current);
      dispatch({ type: 'reset', plan: startFromTemplate(plan, tpl) });
    },
    resetTo: (p) => {
      setTemplate(toTemplate(p.sessions));
      setSummary(null);
    },
    restore: (tpl, s) => {
      setTemplate(tpl);
      setSummary(s);
    },
    template,
    translate: (from, to) =>
      setTemplate((tpl) => toTemplate(translatePlanNames({ version: 1, title: '', sessions: tpl.sessions }, from, to).sessions)),
  };
}
