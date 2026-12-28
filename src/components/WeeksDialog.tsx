import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n/I18n';
import { shortDate, weekRangeLong, weekRangeShort } from '../lib/dates';
import { backupIsOld, chartWeeks, daysSince, type ChartWeek, type WeekNav } from '../lib/history';
import type { Plan } from '../lib/types';
import type { Week } from '../lib/useWeek';
import type { HistoryWeek, WeekSummary } from '../lib/week';
import { useSavePlan } from './BackupDialog';
import { Alert, Backup as BackupIcon, Calendar, Check, Download, Report as ReportIcon } from './Icons';
import { useReportDownload } from './ReportDialog';

/** "Tus semanas": se abre al tocar el título de la semana. */
export function useWeeks(plan: Plan, week: Week, nav: Omit<WeekNav, 'openWeeks'>) {
  const [open, setOpen] = useState(false);
  const dialog = open ? <WeeksDialog plan={plan} week={week} go={nav.go} viewing={nav.viewing} onClose={() => setOpen(false)} /> : null;
  return { open: () => setOpen(true), dialog };
}

/**
 * Cómo van las semanas: lo hecho en las últimas doce, una fila por semana (se abre en el tablero, solo para ver)
 * y, al final, cuándo se guardó la última copia del plan, que es lo que de verdad protege el historial.
 */
function WeeksDialog({ plan, week, go, viewing, onClose }: { plan: Plan; week: Week; go: (ws: string | null) => void; viewing: string | null; onClose: () => void }) {
  const { t } = useI18n();
  const ref = useRef<HTMLDialogElement>(null);
  const headRef = useRef<HTMLHeadingElement>(null);
  const report = useReportDownload();
  const copy = useSavePlan(plan, week);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    // El foco empieza en el título, no en la primera barra de la gráfica (que cambiaría el dato que se lee).
    headRef.current?.focus();
    return () => {
      if (d?.open) d.close();
    };
  }, []);

  // La semana en curso con lo hecho antes de cambiar de rutina, si se cambió; esa parte no se lista aparte.
  const past = week.history.filter((h) => h.weekStart < week.weekStart);
  const open = (ws: string | null) => {
    go(ws);
    onClose();
  };
  const days = daysSince(copy.last);
  const old = backupIsOld(copy.last);

  return (
    <dialog
      ref={ref}
      className="confirm weeks"
      aria-labelledby="weeks-title"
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
        <h2 id="weeks-title" ref={headRef} tabIndex={-1}>{t.yourWeeks}</h2>

        <WeeksChart
          weeks={chartWeeks(past, { weekStart: week.weekStart, done: week.current.done, planned: week.current.planned })}
          canOpen={(ws) => past.some((h) => h.weekStart === ws && h.sessions.length > 0)}
          onOpen={(ws, isNow) => open(isNow ? null : ws)}
        />

        <ul className="weeks__list">
          <WeekRow
            title={t.thisWeek}
            weekStart={week.weekStart}
            summary={week.current}
            current={viewing == null}
            busy={report.busy === week.weekStart}
            onOpen={() => open(null)}
            onPdf={() => report.download({ weekStart: week.weekStart, sessions: plan.sessions, targets: plan.targets, recommended: plan.recommended })}
          />
          {past.map((h) => (
            <WeekRow
              key={h.weekStart}
              weekStart={h.weekStart}
              summary={h.summary}
              current={viewing === h.weekStart}
              busy={report.busy === h.weekStart}
              onOpen={h.sessions.length > 0 ? () => open(h.weekStart) : undefined}
              onPdf={h.sessions.length > 0 ? () => report.download(reportOf(h)) : undefined}
            />
          ))}
        </ul>
        {past.length === 0 && <p className="weeks__empty">{t.weeksEmpty}</p>}
        {report.failed && (
          <p className="backup__msg is-error" role="alert">
            <Alert size={15} /> {t.reportErr}
          </p>
        )}

        <section className={old ? 'weeks__backup is-old' : 'weeks__backup'}>
          <BackupIcon size={18} />
          <div className="weeks__backupText">
            <strong>{copied ? t.weeksBackupDone : t.weeksBackup(days)}</strong>
            <span>{t.weeksBackupWhy}</span>
          </div>
          <button
            type="button"
            className={old && !copied ? 'primary-btn' : 'ghost-btn'}
            onClick={() => {
              copy.save();
              setCopied(true);
            }}
          >
            {copied ? <Check size={14} /> : <Download size={14} />} {t.weeksBackupNow}
          </button>
        </section>

        <div className="confirm__actions">
          <button type="button" className="ghost-btn" onClick={onClose}>
            {t.close}
          </button>
        </div>
      </div>
    </dialog>
  );
}

const reportOf = (h: HistoryWeek) => ({ weekStart: h.weekStart, sessions: h.sessions, targets: h.targets, recommended: h.recommended });

/** Una semana de la lista: se abre al tocarla; el informe PDF va aparte. */
function WeekRow({ title, weekStart, summary, current, busy, onOpen, onPdf }: {
  title?: string;
  weekStart: string;
  summary: WeekSummary;
  /** Es la que se ve ahora en el tablero. */
  current: boolean;
  busy: boolean;
  onOpen?: () => void;
  onPdf?: () => void;
}) {
  const { t, lang } = useI18n();
  const range = weekRangeShort(weekStart, lang);
  const pct = summary.planned > 0 ? Math.min(100, (summary.done / summary.planned) * 100) : summary.done > 0 ? 100 : 0;
  const body = (
    <>
      <span className="weeks__when">
        <strong>{title ?? range}</strong>
        {title && <span>{range}</span>}
      </span>
      <span className="weeks__bar" aria-hidden="true">
        <span style={{ width: `${pct}%` }} />
      </span>
      <span className="weeks__nums">
        <span>{t.weeksSets(summary.done, summary.planned)}</span>
        <span>{t.weeksMet(summary.met, summary.targets)}</span>
      </span>
    </>
  );
  return (
    <li className={current ? 'weeks__row is-current' : 'weeks__row'}>
      {onOpen ? (
        <button type="button" className="weeks__open" onClick={onOpen} aria-current={current ? 'true' : undefined} aria-label={`${title ? `${title}, ` : ''}${t.weeksOpen(weekRangeLong(weekStart, lang))}. ${t.weeksSets(summary.done, summary.planned)}, ${t.weeksMet(summary.met, summary.targets)}`}>
          {body}
        </button>
      ) : (
        <div className="weeks__open is-static" title={t.weeksSummaryOnly}>
          {body}
        </div>
      )}
      {onPdf && (
        <button type="button" className="ghost-btn weeks__pdf" onClick={onPdf} disabled={busy} aria-label={t.weeksPdf(weekRangeLong(weekStart, lang))} title={t.weeksPdf(weekRangeLong(weekStart, lang))}>
          <ReportIcon size={14} /> {busy ? '…' : 'PDF'}
        </button>
      )}
    </li>
  );
}

/**
 * Series hechas en las últimas doce semanas: una barra por semana, la de ahora rayada porque aún puede crecer.
 * Las semanas sin registro quedan como un punto en la base. Pasar el puntero (o enfocar) muestra el dato.
 */
function WeeksChart({ weeks, canOpen, onOpen }: { weeks: ChartWeek[]; canOpen: (ws: string) => boolean; onOpen: (ws: string, isNow: boolean) => void }) {
  const { t, lang } = useI18n();
  const max = Math.max(1, ...weeks.map((w) => w.done ?? 0));
  const now = weeks[weeks.length - 1];
  const [focus, setFocus] = useState<ChartWeek | null>(null);
  const label = (w: ChartWeek) => {
    const range = weekRangeShort(w.weekStart, lang);
    if (w.done == null) return t.weeksChartNone(range);
    return w.current ? t.weeksChartNow(range, w.done, w.planned ?? 0) : t.weeksChartBar(range, w.done, w.planned ?? 0);
  };
  const shown = focus ?? now;
  const peak = weeks.reduce<ChartWeek | null>((a, w) => (w.done != null && w.done > 0 && (!a || w.done > (a.done ?? 0)) ? w : a), null);
  return (
    <figure className="wchart" aria-label={t.weeksChart}>
      <figcaption className="wchart__head">
        <span>{t.weeksChart}</span>
        <span className="wchart__key">
          <span className="wchart__sw is-now" aria-hidden="true" /> {t.weeksNowLegend}
        </span>
      </figcaption>
      <div className="wchart__plot" onPointerLeave={() => setFocus(null)}>
        {weeks.map((w, i) => {
          const h = w.done == null ? 0 : (w.done / max) * 100;
          const clickable = w.current || canOpen(w.weekStart);
          // Etiquetas de fecha cada tres semanas, contando desde la de ahora, para que quepan en el teléfono.
          const tick = (weeks.length - 1 - i) % 3 === 0;
          // Solo dos valores escritos: el más alto y el de esta semana; el resto, al pasar el puntero.
          const bar =
            w.done == null ? (
              <span className="wchart__none" />
            ) : (
              <span className={w.current ? 'wchart__bar is-now' : 'wchart__bar'} style={{ height: `${Math.max(h, w.done > 0 ? 3 : 0)}%` }}>
                {(w === peak || w.current) && <span className="wchart__val">{w.done}</span>}
              </span>
            );
          return (
            <div key={w.weekStart} className="wchart__col">
              {clickable ? (
                <button
                  type="button"
                  className="wchart__hit"
                  aria-label={label(w)}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setFocus(w)}
                  onFocus={() => setFocus(w)}
                  onBlur={() => setFocus(null)}
                  onClick={() => onOpen(w.weekStart, w.current)}
                >
                  {bar}
                </button>
              ) : (
                <div className="wchart__hit is-static" aria-label={label(w)} role="img" onPointerEnter={(e) => e.pointerType === 'mouse' && setFocus(w)}>
                  {bar}
                </div>
              )}
              <span className="wchart__x" aria-hidden="true">{tick ? shortDate(w.weekStart, lang) : ''}</span>
            </div>
          );
        })}
      </div>
      <p className="wchart__read" aria-live="polite">{label(shown)}</p>
    </figure>
  );
}
