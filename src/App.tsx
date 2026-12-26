import { useEffect, useMemo, useReducer } from 'react';
import { DesktopView } from './components/DesktopView';
import { PhoneView } from './components/PhoneView';
import { defaultPlan, translatePlanNames } from './data/defaultPlan';
import { useI18n } from './i18n/I18n';
import { useCore } from './lib/CoreContext';
import type { Lang } from './i18n/strings';
import { planReducer } from './lib/plan';
import { loadPlan, savePlan } from './lib/storage';
import { useMediaQuery } from './lib/useMediaQuery';
import { computeVolume } from './lib/volume';

export default function App() {
  const { lang, setLang, t } = useI18n();
  const [plan, dispatch] = useReducer(planReducer, lang, loadPlan);
  const { mode } = useCore();
  const isPhone = useMediaQuery('(max-width: 760px)');
  const volume = useMemo(() => computeVolume(plan.sessions, plan.targets, mode), [plan.sessions, plan.targets, mode]);

  useEffect(() => savePlan(plan), [plan]);

  const onReset = () => {
    if (window.confirm(t.confirmReset)) {
      dispatch({ type: 'reset', plan: defaultPlan(lang) });
    }
  };

  // Cambiar de idioma traduce también los nombres que escribió la app (los del ejemplo, los días, "Sesión N").
  const onLang = (next: Lang) => {
    if (next === lang) return;
    dispatch({ type: 'reset', plan: translatePlanNames(plan, lang, next) });
    setLang(next);
  };

  const props = { plan, volume, dispatch, onReset, onLang };
  return isPhone ? <PhoneView {...props} /> : <DesktopView {...props} />;
}
