import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n/I18n';
import { reportFileName } from '../lib/backup';
import { loadName } from '../lib/name';
import { useCore } from '../lib/CoreContext';
import { weekRangeShort } from '../lib/dates';
import { downloadBlob } from '../lib/download';
import type { ReportInput } from '../lib/report';
import type { Plan } from '../lib/types';
import type { Week } from '../lib/useWeek';
import { Alert, Download, Report as ReportIcon } from './Icons';

/** Descarga el informe PDF de una semana. La librería de PDF se carga la primera vez que se pide uno. */
export function useReportDownload() {
  const { lang } = useI18n();
  const { mode, custom } = useCore();
  const [busy, setBusy] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const download = async (week: Omit<ReportInput, 'mode' | 'custom'>) => {
    setBusy(week.weekStart);
    setFailed(false);
    try {
      const { renderReport } = await import('../report/renderReport');
      const name = loadName();
      const blob = await renderReport({ ...week, mode, custom, name }, lang);
      downloadBlob(blob, reportFileName(week.weekStart, lang, name));
    } catch {
      setFailed(true);
    } finally {
      setBusy(null);
    }
  };
  return { download, busy, failed };
}

export function useReport(plan: Plan, week: Week) {
  const [open, setOpen] = useState(false);
  const dialog = open ? <ReportDialog plan={plan} week={week} onClose={() => setOpen(false)} /> : null;
  return { open: () => setOpen(true), dialog };
}

/** Elegir de qué semana es el informe: esta o una anterior. */
function ReportDialog({ plan, week, onClose }: { plan: Plan; week: Week; onClose: () => void }) {
  const { t, lang } = useI18n();
  const ref = useRef<HTMLDialogElement>(null);
  const { download, busy, failed } = useReportDownload();

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    return () => {
      if (d?.open) d.close();
    };
  }, []);

  const row = (key: string, title: string, sub: string, onGo: () => void) => (
    <li key={key} className="rep__row">
      <div className="rep__text">
        <strong>{title}</strong>
        <span>{sub}</span>
      </div>
      <button type="button" className={key === week.weekStart ? 'primary-btn' : 'ghost-btn'} onClick={onGo} disabled={busy != null} aria-busy={busy === key}>
        <Download size={14} /> {busy === key ? t.reportBusy : t.reportGo}
      </button>
    </li>
  );

  return (
    <dialog
      ref={ref}
      className="confirm rep"
      aria-labelledby="rep-title"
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
          <ReportIcon size={18} />
        </div>
        <h2 id="rep-title">{t.reportTitle}</h2>
        <p>{t.reportLead}</p>
        <ul className="rep__list">
          {row(week.weekStart, t.reportThis, weekRangeShort(week.weekStart, lang), () =>
            download({ weekStart: week.weekStart, sessions: plan.sessions, targets: plan.targets, recommended: plan.recommended }),
          )}
        </ul>
        {week.history.length > 0 && (
          <>
            <h3 className="rep__h3">{t.reportPast}</h3>
            <ul className="rep__list">
              {week.history.map((h) =>
                row(h.weekStart, weekRangeShort(h.weekStart, lang), t.reportMet(h.summary.met, h.summary.targets), () =>
                  download({ weekStart: h.weekStart, sessions: h.sessions, targets: h.targets, recommended: h.recommended ?? plan.recommended }),
                ),
              )}
            </ul>
          </>
        )}
        {failed && (
          <p className="backup__msg is-error" role="alert">
            <Alert size={15} /> {t.reportErr}
          </p>
        )}
        <div className="confirm__actions">
          <button type="button" className="ghost-btn" onClick={onClose}>
            {t.close}
          </button>
        </div>
      </div>
    </dialog>
  );
}
