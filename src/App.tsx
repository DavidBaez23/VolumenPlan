import { lazy, Suspense, useEffect, useMemo, useReducer, useState, type Dispatch } from 'react';
import { useWeeks } from './components/WeeksDialog';
import { viewableWeeks, weekSteps, type WeekNav } from './lib/history';
import { UpdatePrompt } from './components/Pwa';
import { Tour } from './components/Tour';
import { keepData } from './lib/install';
import { Welcome } from './components/Welcome';
import { DesktopView } from './components/DesktopView';
import { PhoneView } from './components/PhoneView';
import { translatePlanNames } from './data/defaultPlan';
import type { MuscleId } from './data/muscles';
import { useI18n } from './i18n/I18n';
import { useCore } from './lib/CoreContext';
import type { Lang } from './i18n/strings';
import type { Plan } from './lib/types';
import { planReducer, type PlanAction } from './lib/plan';
import { isFirstVisit, loadPlan, markTourSeen, markWelcomeSeen, savePlan, tourSeen } from './lib/storage';
import { useMediaQuery } from './lib/useMediaQuery';
import { useView } from './lib/view';
import { pastWeekOf, useWeek } from './lib/useWeek';
import { computeVolume } from './lib/volume';

// En una semana anterior nada se cambia: las acciones del tablero no hacen nada.
const noDispatch: Dispatch<PlanAction> = () => {};

// Las pestañas Mapa, Ejercicios y Reglas se cargan aparte la primera vez que se abren: la Semana no paga por ellas.
const MapPage = lazy(() => import('./components/MapPage'));
const LibraryPage = lazy(() => import('./components/LibraryPage'));
const RulesPage = lazy(() => import('./components/RulesPage'));

export default function App() {
  const { lang, setLang, t } = useI18n();
  const [plan, dispatch] = useReducer(planReducer, lang, loadPlan);
  const { mode, custom } = useCore();
  const isPhone = useMediaQuery('(max-width: 760px)');
  const volume = useMemo(
    () => computeVolume(plan.sessions, plan.targets, mode, custom, plan.recommended),
    [plan.sessions, plan.targets, mode, custom, plan.recommended],
  );
  const [view, setView] = useView();
  // Músculo elegido en el mapa: lo guarda la app para que "Ver en el mapa" lo traiga desde Ejercicios.
  const [mapMuscle, setMapMuscle] = useState<MuscleId | null>(null);
  // Esta semana frente a la semana tipo, y el resumen de la anterior.
  const week = useWeek(plan, dispatch, volume);

  useEffect(() => savePlan(plan), [plan]);

  // Que el navegador no borre los datos si le falta espacio: en la app instalada, y en cuanto hay semanas guardadas.
  const hasHistory = week.history.length > 0;
  useEffect(() => keepData(hasHistory), [hasHistory]);

  // Semana anterior abierta para consultarla (su lunes); null es esta semana.
  const [viewing, setViewing] = useState<string | null>(null);
  const viewable = useMemo(() => viewableWeeks(week.history, week.weekStart), [week.history, week.weekStart]);
  const past = viewing ? viewable.find((h) => h.weekStart === viewing) ?? null : null;
  const go = (ws: string | null) => {
    setViewing(ws);
    window.scrollTo(0, 0);
  };
  const weeks = useWeeks(plan, week, { viewing: past?.weekStart ?? null, steps: weekSteps(viewable, null), go });
  const nav: WeekNav = { viewing: past?.weekStart ?? null, steps: weekSteps(viewable, past?.weekStart ?? null), go, openWeeks: weeks.open };
  // Lo que se ve: esta semana o la anterior abierta, con su volumen de entonces.
  const shown: Plan = useMemo(
    () =>
      past
        ? { version: 1, title: plan.title, weekStart: past.weekStart, sessions: past.sessions, targets: past.targets, ...(past.recommended ? { recommended: past.recommended } : {}) }
        : plan,
    [past, plan],
  );
  const shownVolume = useMemo(
    () => (past ? computeVolume(shown.sessions, shown.targets, mode, custom, shown.recommended) : volume),
    [past, shown, mode, custom, volume],
  );
  const shownWeek = past ? pastWeekOf(week, past) : week;
  const shownDispatch = past ? noDispatch : dispatch;

  // Bienvenida: sola la primera vez; después, desde "Crear rutina". El recorrido sigue a la primera semana creada.
  const [welcome, setWelcome] = useState<'first' | 'again' | null>(() => (isFirstVisit() ? 'first' : null));
  const [touring, setTouring] = useState(false);
  const closeWelcome = (next?: Plan) => {
    if (next) {
      setViewing(null);
      dispatch({ type: 'reset', plan: next });
      week.resetTo(next);
      setView('semana');
      if (!tourSeen()) setTouring(true);
    }
    markWelcomeSeen();
    setWelcome(null);
  };
  const startTour = () => {
    setView('semana');
    setTouring(true);
  };
  const endTour = () => {
    markTourSeen();
    setTouring(false);
  };

  // Cambiar de idioma traduce también los nombres que escribió la app (los del ejemplo, los días, "Sesión N").
  const onLang = (next: Lang) => {
    if (next === lang) return;
    dispatch({ type: 'reset', plan: translatePlanNames(plan, lang, next) });
    week.translate(lang, next);
    setLang(next);
  };

  const variant = isPhone ? 'phone' : 'desktop';
  const page =
    view === 'semana' ? null : (
      <Suspense fallback={<div className={isPhone ? 'phone__page' : 'page-loading'}><p className="page-loading__text">{t.loading}</p></div>}>
        {view === 'mapa' ? (
          <MapPage plan={shown} volume={shownVolume} muscle={mapMuscle} onMuscle={setMapMuscle} variant={variant} />
        ) : view === 'reglas' ? (
          <RulesPage plan={plan} variant={variant} />
        ) : (
          <LibraryPage
            plan={shown}
            volume={shownVolume}
            dispatch={shownDispatch}
            readOnly={past != null}
            variant={variant}
            onShowInMap={(m) => {
              setMapMuscle(m);
              setView('mapa');
            }}
          />
        )}
      </Suspense>
    );

  const props = { plan: shown, volume: shownVolume, dispatch: shownDispatch, onWelcome: () => setWelcome('again'), onTour: startTour, onLang, view, page, week: shownWeek, nav };
  // Al cambiar de semana el tablero se monta de nuevo: empieza en su primera sesión y sin selección.
  const key = past?.weekStart ?? 'now';
  return (
    <>
      {isPhone ? <PhoneView key={key} {...props} /> : <DesktopView key={key} {...props} />}
      {weeks.dialog}
      {welcome && (
        <Welcome
          plan={plan}
          first={welcome === 'first'}
          variant={variant}
          onCreate={closeWelcome}
          onExample={closeWelcome}
          onClose={() => closeWelcome()}
        />
      )}
      {touring && !welcome && view === 'semana' && <Tour key={variant} variant={variant} onEnd={endTour} />}
      <UpdatePrompt variant={variant} />
    </>
  );
}
