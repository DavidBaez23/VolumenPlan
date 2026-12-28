import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n/I18n';
import { sessionColor } from '../lib/colors';
import { sessionCode } from '../lib/plan';
import type { Plan } from '../lib/types';
import type { Week } from '../lib/useWeek';
import { sessionDone, sessionSets } from '../lib/volume';
import { weekRangeLong, weekRangeShort } from '../lib/dates';
import { Calendar, Check, Close, Download, Report } from './Icons';
import { useReportDownload } from './ReportDialog';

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

/** "Esta semana", "Próxima semana" o "Semana pasada", según dónde caen sus fechas. */
function weekTitle(week: Week, t: ReturnType<typeof useI18n>['t']) {
  return week.when === 'current' ? t.thisWeek : week.when === 'future' ? t.nextWeekTitle : t.pastWeekTitle;
}

/** Computador: la cabecera de las sesiones es la semana en curso. */
export function WeekBar({ plan, week, onNewWeek, onReport }: { plan: Plan; week: Week; onNewWeek: () => void; onReport: () => void }) {
  const { t, lang } = useI18n();
  const { done, total, sessionsDone, sessions } = week.progress;
  return (
    <div className="week">
      <div className="week__title">
        <h2>{weekTitle(week, t)}</h2>
        <span className="week__range">{weekRangeShort(week.weekStart, lang)}</span>
      </div>
      <div className="week__progress">
        <WeekMeter plan={plan} week={week} />
        <span className="week__count">
          {t.weekDone(done, total)}
          <span className="week__sessions">{t.weekSessions(sessionsDone, sessions)}</span>
        </span>
      </div>
      <div className="week__actions">
        <SaveTemplate week={week} className="link-btn" />
        <button type="button" className="ghost-btn ghost-btn--sm" onClick={onReport}>
          <Report size={14} /> {t.report}
        </button>
        <button type="button" className="ghost-btn ghost-btn--sm" onClick={onNewWeek}>
          <Calendar size={14} /> {t.newWeek}
        </button>
      </div>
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

/** Teléfono: la barra de la semana va bajo las pestañas de sesión. */
export function PhoneWeek({ plan, week }: { plan: Plan; week: Week }) {
  const { t, lang } = useI18n();
  const { done, total } = week.progress;
  return (
    <div className="pweek">
      <span className="pweek__range">{weekRangeShort(week.weekStart, lang)}</span>
      <WeekMeter plan={plan} week={week} />
      <span className="pweek__count">{t.weekDoneShort(done, total)}</span>
    </div>
  );
}

/** Acciones de la semana en el teléfono, junto a Importar de Lyfta. */
export function PhoneWeekActions({ week, onNewWeek, onReport }: { week: Week; onNewWeek: () => void; onReport: () => void }) {
  const { t } = useI18n();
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
        <div className="confirm__actions">
          <button ref={cancelRef} type="button" className="ghost-btn" onClick={onClose}>
            {t.cancel}
          </button>
          <button
            type="button"
            className="primary-btn primary-btn--lg"
            onClick={() => {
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
