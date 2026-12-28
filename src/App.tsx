import { lazy, Suspense, useEffect, useMemo, useReducer, useState } from 'react';
import { DesktopView } from './components/DesktopView';
import { PhoneView } from './components/PhoneView';
import { defaultPlan, translatePlanNames } from './data/defaultPlan';
import type { MuscleId } from './data/muscles';
import { useI18n } from './i18n/I18n';
import { useCore } from './lib/CoreContext';
import type { Lang } from './i18n/strings';
import { planReducer } from './lib/plan';
import { loadPlan, savePlan } from './lib/storage';
import { useMediaQuery } from './lib/useMediaQuery';
import { useView } from './lib/view';
import { computeVolume } from './lib/volume';

// Las pestañas Mapa, Ejercicios y Reglas se cargan aparte la primera vez que se abren: la Semana no paga por ellas.
const MapPage = lazy(() => import('./components/MapPage'));
const LibraryPage = lazy(() => import('./components/LibraryPage'));
const RulesPage = lazy(() => import('./components/RulesPage'));

export default function App() {
  const { lang, setLang, t } = useI18n();
  const [plan, dispatch] = useReducer(planReducer, lang, loadPlan);
  const { mode, custom } = useCore();
  const isPhone = useMediaQuery('(max-width: 760px)');
  const volume = useMemo(() => computeVolume(plan.sessions, plan.targets, mode, custom), [plan.sessions, plan.targets, mode, custom]);
  const [view, setView] = useView();
  // Músculo elegido en el mapa: lo guarda la app para que "Ver en el mapa" lo traiga desde Ejercicios.
  const [mapMuscle, setMapMuscle] = useState<MuscleId | null>(null);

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

  const variant = isPhone ? 'phone' : 'desktop';
  const page =
    view === 'semana' ? null : (
      <Suspense fallback={<div className={isPhone ? 'phone__page' : 'page-loading'}><p className="page-loading__text">{t.loading}</p></div>}>
        {view === 'mapa' ? (
          <MapPage plan={plan} volume={volume} muscle={mapMuscle} onMuscle={setMapMuscle} variant={variant} />
        ) : view === 'reglas' ? (
          <RulesPage plan={plan} variant={variant} />
        ) : (
          <LibraryPage
            plan={plan}
            volume={volume}
            dispatch={dispatch}
            variant={variant}
            onShowInMap={(m) => {
              setMapMuscle(m);
              setView('mapa');
            }}
          />
        )}
      </Suspense>
    );

  const props = { plan, volume, dispatch, onReset, onLang, view, page };
  return isPhone ? <PhoneView {...props} /> : <DesktopView {...props} />;
}
