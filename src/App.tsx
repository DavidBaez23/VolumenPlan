import { useEffect, useMemo, useReducer } from 'react';
import { DesktopView } from './components/DesktopView';
import { PhoneView } from './components/PhoneView';
import { DEFAULT_PLAN } from './data/defaultPlan';
import { planReducer } from './lib/plan';
import { loadPlan, savePlan } from './lib/storage';
import { useMediaQuery } from './lib/useMediaQuery';
import { computeVolume } from './lib/volume';

export default function App() {
  const [plan, dispatch] = useReducer(planReducer, undefined, loadPlan);
  const isPhone = useMediaQuery('(max-width: 760px)');
  const volume = useMemo(() => computeVolume(plan.sessions, plan.targets), [plan.sessions, plan.targets]);

  useEffect(() => savePlan(plan), [plan]);

  const onReset = () => {
    if (window.confirm('¿Volver a la semana de ejemplo? Se pierden los cambios que hayas hecho.')) {
      dispatch({ type: 'reset', plan: DEFAULT_PLAN });
    }
  };

  const props = { plan, volume, dispatch, onReset };
  return isPhone ? <PhoneView {...props} /> : <DesktopView {...props} />;
}
