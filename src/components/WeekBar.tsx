import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n/I18n';
import { sessionColor } from '../lib/colors';
import { sessionCode } from '../lib/plan';
import type { Plan } from '../lib/types';
import type { Week } from '../lib/useWeek';
import { sessionDone, sessionSets } from '../lib/volume';
import { weekRangeLong, weekRangeShort } from '../lib/dates';
import { backupIsOld, weeksAgo, type WeekNav } from '../lib/history';
import { Calendar, Check, ChevronDown, ChevronLeft, ChevronRight, Close, Download, Lock, Report } from './Icons';
import { useReportDownload } from './ReportDialog';
import { useSavePlan } from './BackupDialog';

/**
 * La semana en una barra: un tramo por sesión, del tamaño de sus series.
 * Sólido si ya se hizo, rayado si sigue en plan: el mismo código que las barras de cada músculo.
 */
export function WeekMeter({ plan, week }: { plan: Plan; week: Week }) {
  const { t } = useI18n();
  const { done, total, sessionsDone, sessions } = week.progress;
  return (
    <span className="wmeter" role="img" aria-label={`${t.weekDone(done, total)}. ${t.weekSessions(sessionsDone, sessions)}.`}>
      {plan.sessions.map((s, i) => {
        const sets = sessionSets(s);
        if (sets <= 0) return null;
        const code = sessionCode(i);
        const doneNow = sessionDone(s);
        if (!s.done && doneNow > 0) {
          // A medio hacer: lo marcado sólido y lo que falta rayado, en un solo tramo de la sesión.
          return (
            <span key={s.id} className="wmeter__split" style={{ flexGrow: sets }} title={t.weekSegDone(code, s.name, doneNow)}>
              <span className="wmeter__seg is-done" style={{ flexGrow: doneNow, backgroundColor: sessionColor(i).fill }} />
              <span className="wmeter__seg seg--plan" style={{ flexGrow: Math.max(0, sets - doneNow), backgroundColor: sessionColor(i).fill }} />
            </span>
          );
        }
        return (
          <span
            key={s.id}
            className={`wmeter__seg${s.done ? ' is-done' : ' seg--plan'}`}
            style={{ flexGrow: sets, backgroundColor: sessionColor(i).fill }}
            title={s.done ? t.weekSegDone(code, s.name, doneNow) : t.weekSegPlan(code, s.name, sets)}
          />
        );
      })}
    </span>
  );
}

/** "Guardar como semana tipo" con un aviso breve de que se guardó. */
function SaveTemplate({ week, className }: { week: Week; className: string }) {
  const { t } = useI18n();
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    if (!saved) return;
    const id = window.setTimeout(() => setSaved(false), 2400);
    return () => window.clearTimeout(id);
  }, [saved]);
  if (saved) {
    return (
      <span className="week__saved" role="status">
        <Check size={13} /> {t.templateSaved}
      </span>
    );
  }
  if (!week.differs) return null;
  return (
    <button
      type="button"
      className={className}
      title={t.templateHint}
      onClick={() => {
        week.saveAsTemplate();
        setSaved(true);
      }}
    >
      {t.saveTemplate}
    </button>
  );
}

/** "Esta semana", "Próxima semana" o "Semana pasada", según dónde caen sus fechas; una anterior, "Hace N semanas". */
function weekTitle(week: Week, nav: WeekNav, t: ReturnType<typeof useI18n>['t']) {
  if (nav.viewing) {
    // Si se empezó la semana siguiente antes de tiempo, la de hoy ya está en el historial: sigue siendo "Esta semana".
    const n = weeksAgo(nav.viewing);
    return n === 0 ? t.thisWeek : t.weeksAgoTitle(n);
  }
  return week.when === 'current' ? t.thisWeek : week.when === 'future' ? t.nextWeekTitle : t.pastWeekTitle;
}

/** Flecha a la semana anterior o a la siguiente. */
function WeekStep({ nav, dir, className = 'wstep' }: { nav: WeekNav; dir: 'older' | 'newer'; className?: string }) {
  const { t } = useI18n();
  const older = dir === 'older';
  const can = older ? nav.steps.older != null : nav.steps.canNewer;
  const label = older ? t.weekOlder : nav.steps.newer ? t.weekNewer : t.backToThisWeek;
  return (
    <button
      type="button"
      className={className}
      disabled={!can}
      aria-label={label}
      title={can ? label : undefined}
      onClick={() => nav.go(older ? nav.steps.older : nav.steps.newer)}
    >
      {older ? <ChevronLeft size={16} strokeWidth={2.4} /> : <ChevronRight size={16} strokeWidth={2.4} />}
    </button>
  );
}

/** El informe PDF de la semana anterior que se está viendo, sin pasar por la ventana. */
function PastReport({ plan, className }: { plan: Plan; className: string }) {
  const { t, lang } = useI18n();
  const report = useReportDownload();
  const ws = plan.weekStart ?? '';
  return (
    <button
      type="button"
      className={className}
      disabled={report.busy != null}
      title={report.failed ? t.reportErr : t.weeksPdf(weekRangeLong(ws, lang))}
      onClick={() => report.download({ weekStart: ws, sessions: plan.sessions, targets: plan.targets, recommended: plan.recommended })}
    >
      <Report size={14} /> {report.busy ? t.reportBusy : report.failed ? t.reportErr : t.report}
    </button>
  );
}

/** Computador: la cabecera de las sesiones es la semana en curso, con flechas a las anteriores. */
export function WeekBar({ plan, week, nav, onNewWeek, onReport }: { plan: Plan; week: Week; nav: WeekNav; onNewWeek: () => void; onReport: () => void }) {
  const { t, lang } = useI18n();
  const { done, total, sessionsDone, sessions } = week.progress;
  const title = weekTitle(week, nav, t);
  const range = weekRangeShort(week.weekStart, lang);
  return (
    <div className="week">
      <div className="week__title">
        <WeekStep nav={nav} dir="older" />
        <h2 className="week__h">
          <button type="button" className="week__name" onClick={nav.openWeeks} aria-label={`${title}, ${range}. ${t.yourWeeksOpen}`} title={t.yourWeeksOpen}>
            <span className="week__label">{title}</span>
            <span className="week__range">{range}</span>
            <ChevronDown size={14} strokeWidth={2.4} className="week__caret" />
          </button>
        </h2>
        <WeekStep nav={nav} dir="newer" />
      </div>
      <div className="week__progress">
        <WeekMeter plan={plan} week={week} />
        <span className="week__count">
          {t.weekDone(done, total)}
          <span className="week__sessions">{t.weekSessions(sessionsDone, sessions)}</span>
        </span>
      </div>
      <div className="week__actions">
        {nav.viewing ? (
          <PastReport plan={plan} className="ghost-btn ghost-btn--sm" />
        ) : (
          <>
            <SaveTemplate week={week} className="link-btn" />
            <button type="button" className="ghost-btn ghost-btn--sm" onClick={onReport}>
              <Report size={14} /> {t.report}
            </button>
            <button type="button" className="ghost-btn ghost-btn--sm" onClick={onNewWeek}>
              <Calendar size={14} /> {t.newWeek}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/** Aviso de que se está viendo una semana anterior, en todas las pestañas, con el camino de vuelta. */
export function PastBanner({ nav, variant }: { nav: WeekNav; variant: 'desktop' | 'phone' }) {
  const { t, lang } = useI18n();
  if (!nav.viewing) return null;
  return (
    <div className={`pastbar pastbar--${variant}`} role="status">
      <Lock size={15} />
      <p>{variant === 'phone' ? t.viewingPastShort(weekRangeShort(nav.viewing, lang)) : t.viewingPast(weekRangeLong(nav.viewing, lang))}</p>
      <button type="button" className="primary-btn" onClick={() => nav.go(null)}>
        {t.backToThisWeek}
      </button>
    </div>
  );
}

/** Si la semana guardada ya pasó, un aviso para empezar la de hoy. */
export function StaleWeek({ week, onNewWeek }: { week: Week; onNewWeek: () => void }) {
  const { t, lang } = useI18n();
  if (week.when !== 'past') return null;
  return (
    <div className="stale" role="status">
      <Calendar size={16} />
      <p>{t.staleWeek(weekRangeShort(week.nextStart, lang))}</p>
      <button type="button" className="primary-btn" onClick={onNewWeek}>
        {t.newWeek}
      </button>
    </div>
  );
}

/** Teléfono: la barra de la semana va bajo las pestañas de sesión, con flechas a las anteriores. */
export function PhoneWeek({ plan, week, nav }: { plan: Plan; week: Week; nav: WeekNav }) {
  const { t, lang } = useI18n();
  const { done, total } = week.progress;
  const range = weekRangeShort(week.weekStart, lang);
  return (
    <div className="pweek">
      <span className="pweek__nav">
        <WeekStep nav={nav} dir="older" className="wstep wstep--phone" />
        <button type="button" className="pweek__range" onClick={nav.openWeeks} aria-label={`${weekTitle(week, nav, t)}, ${range}. ${t.yourWeeksOpen}`}>
          {range}
        </button>
        <WeekStep nav={nav} dir="newer" className="wstep wstep--phone" />
      </span>
      <WeekMeter plan={plan} week={week} />
      <span className="pweek__count">{t.weekDoneShort(done, total)}</span>
    </div>
  );
}

/** Acciones de la semana en el teléfono, junto a Importar de Lyfta. En una semana anterior, solo su informe. */
export function PhoneWeekActions({ plan, week, nav, onNewWeek, onReport }: { plan: Plan; week: Week; nav: WeekNav; onNewWeek: () => void; onReport: () => void }) {
  const { t } = useI18n();
  if (nav.viewing) return <PastReport plan={plan} className="ghost-btn" />;
  return (
    <>
      <button type="button" className="ghost-btn" onClick={onReport}>
        <Report size={14} /> {t.report}
      </button>
      <button type="button" className="ghost-btn" onClick={onNewWeek}>
        <Calendar size={14} /> {t.newWeek}
      </button>
      <SaveTemplate week={week} className="ghost-btn" />
    </>
  );
}

/** Una línea con cómo fue la semana anterior, hasta que se cierra. */
export function LastWeek({ week }: { week: Week }) {
  const { t } = useI18n();
  const s = week.summary;
  if (!s) return null;
  return (
    <div className="lastweek" role="status">
      <Check size={15} />
      <p>{t.lastWeek(s.met, s.targets, s.done, s.planned)}</p>
      <button type="button" className="icon-btn" onClick={week.dismissSummary} aria-label={t.close}>
        <Close size={14} />
      </button>
    </div>
  );
}

/** Ventana de "Empezar semana nueva": qué se cumplió, qué se borra y si guardar antes esta organización. */
export function useNewWeek(plan: Plan, week: Week) {
  const [open, setOpen] = useState(false);
  const dialog = open ? <NewWeekDialog plan={plan} week={week} onClose={() => setOpen(false)} /> : null;
  return { open: () => setOpen(true), dialog };
}

function NewWeekDialog({ plan, week, onClose }: { plan: Plan; week: Week; onClose: () => void }) {
  const { t, lang } = useI18n();
  const report = useReportDownload();
  const ref = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const [keep, setKeep] = useState(false);
  const copy = useSavePlan(plan, week);
  // Si la última copia del plan tiene más de 4 semanas (o nunca se hizo), se ofrece descargarla antes, ya marcada.
  const [backup, setBackup] = useState(() => backupIsOld(copy.last));
  const c = week.current;

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (!d.open) d.showModal();
    cancelRef.current?.focus();
    return () => {
      if (d.open) d.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className="confirm"
      aria-labelledby="newweek-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="confirm__box">
        <div className="confirm__icon confirm__icon--info" aria-hidden="true">
          <Calendar size={18} />
        </div>
        <h2 id="newweek-title">{t.newWeek}</h2>
        <p className="newweek__stat">{t.newWeekThis(c.met, c.targets, c.done, c.planned)}</p>
        <p>{t.newWeekBody}</p>
        <p>{t.newWeekRange(weekRangeLong(week.nextStart, lang))}</p>
        {week.progress.sessionsDone > 0 && (
          <button
            type="button"
            className="ghost-btn newweek__report"
            disabled={report.busy != null}
            onClick={() => report.download({ weekStart: week.weekStart, sessions: plan.sessions, targets: plan.targets })}
          >
            <Download size={14} /> {report.busy ? t.reportBusy : t.reportBeforeNew}
          </button>
        )}
        {report.failed && <p className="backup__msg is-error">{t.reportErr}</p>}
        {week.differs && (
          <label className="newweek__keep">
            <input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} /> {t.newWeekKeep}
          </label>
        )}
        <label className="newweek__keep">
          <input type="checkbox" checked={backup} onChange={(e) => setBackup(e.target.checked)} /> {t.newWeekBackup}
        </label>
        <div className="confirm__actions">
          <button ref={cancelRef} type="button" className="ghost-btn" onClick={onClose}>
            {t.cancel}
          </button>
          <button
            type="button"
            className="primary-btn primary-btn--lg"
            onClick={() => {
              if (backup) copy.save();
              week.startNewWeek(keep);
              onClose();
            }}
          >
            {t.newWeekGo}
          </button>
        </div>
      </div>
    </dialog>
  );
}
