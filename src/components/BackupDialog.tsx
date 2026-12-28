import { useEffect, useRef, useState, type ChangeEvent, type Dispatch } from 'react';
import { useI18n } from '../i18n/I18n';
import { backupFileName, backupInfo, loadLastBackup, readSaved, saveLastBackup, type BackupError } from '../lib/backup';
import { useCore } from '../lib/CoreContext';
import { downloadBlob } from '../lib/download';
import { loadLearned, replaceLearned } from '../lib/lyftaMatch';
import type { PlanAction } from '../lib/plan';
import { planToMd, type SavedPlan } from '../lib/planMd';
import { saveName, useName } from '../lib/name';
import type { Plan } from '../lib/types';
import type { Week } from '../lib/useWeek';
import { Alert, Backup as BackupIcon, Check, Download, Report as ReportIcon, Upload } from './Icons';
import { useReportDownload } from './ReportDialog';

/** Botón que abre la ventana; cada vista lo pone donde le queda bien. */
export function useBackup(plan: Plan, dispatch: Dispatch<PlanAction>, week: Week) {
  const [open, setOpen] = useState(false);
  const dialog = open ? <BackupDialog plan={plan} dispatch={dispatch} week={week} onClose={() => setOpen(false)} /> : null;
  return { open: () => setOpen(true), dialog };
}

/**
 * Descargar "Mi plan" (.md) con todo lo de este navegador: la semana, la semana tipo, las reglas y el historial.
 * Lo usan la ventana de copia, "Tus semanas" y "Empezar semana nueva".
 */
export function useSavePlan(plan: Plan, week: Week) {
  const { lang } = useI18n();
  const core = useCore();
  const name = useName();
  const [last, setLast] = useState(loadLastBackup);
  const current: SavedPlan = { plan, template: week.template, core: core.mode, credits: core.custom, lyftaNames: loadLearned(), history: week.history, name };
  const save = () => {
    const now = new Date();
    downloadBlob(new Blob([planToMd(current, lang, now)], { type: 'text/markdown;charset=utf-8' }), backupFileName(now, lang, name));
    saveLastBackup(now.toISOString());
    setLast(now.toISOString());
  };
  return { current, save, last };
}

/**
 * Guardar y cargar "Mi plan" (un .md legible y editable) y, de paso, el informe PDF de la semana.
 * Al cargar se ve primero qué trae el archivo; nada se reemplaza sin confirmar.
 */
function BackupDialog({ plan, dispatch, week, onClose }: { plan: Plan; dispatch: Dispatch<PlanAction>; week: Week; onClose: () => void }) {
  const { t, lang } = useI18n();
  const core = useCore();
  const report = useReportDownload();
  const ref = useRef<HTMLDialogElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const { current, save: download, last } = useSavePlan(plan, week);
  const [savedNow, setSavedNow] = useState(false);
  const [pending, setPending] = useState<{ saved: SavedPlan; unknown: string[]; file: string } | null>(null);
  const [error, setError] = useState<BackupError | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    return () => {
      if (d?.open) d.close();
    };
  }, []);

  const when = (iso: string) =>
    new Intl.DateTimeFormat(lang === 'es' ? 'es-CO' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso));
  const what = (b: Pick<SavedPlan, 'plan' | 'credits' | 'history'>) => {
    const i = backupInfo(b);
    return t.backupWhat(i.sessions, i.sessionsDone, i.sets, i.targets, i.credits, i.weeks);
  };

  const save = () => {
    download();
    setSavedNow(true);
  };

  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setLoaded(false);
    let text = '';
    try {
      text = await file.text();
    } catch {
      setPending(null);
      setError('json');
      return;
    }
    const read = readSaved(text);
    if (read.ok) {
      setPending({ saved: read.saved, unknown: read.unknown, file: file.name });
      setError(null);
    } else {
      setPending(null);
      setError(read.error);
    }
  };

  const apply = () => {
    if (!pending) return;
    const s = pending.saved;
    dispatch({ type: 'reset', plan: s.plan });
    week.restore(s.template, null, s.history);
    if (s.name) saveName(s.name);
    core.replaceRules(s.core, s.credits);
    replaceLearned(s.lyftaNames);
    setPending(null);
    setLoaded(true);
  };

  const errorText = error === 'json' ? t.backupErrJson : error === 'app' ? t.backupErrApp : error === 'plan' ? t.backupErrPlan : '';

  return (
    <dialog
      ref={ref}
      className="confirm backup"
      aria-labelledby="backup-title"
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
          <BackupIcon size={18} />
        </div>
        <h2 id="backup-title">{t.backup}</h2>
        <p>{t.backupLead}</p>

        <section className="backup__card">
          <div className="backup__text">
            <strong>{t.backupSave}</strong>
            <span>{t.backupSaveNote}</span>
            <span className="backup__what">{what(current)}</span>
            <span className={savedNow ? 'backup__note is-ok' : 'backup__note'} role={savedNow ? 'status' : undefined}>
              {savedNow ? t.backupSavedNow : last ? t.backupLast(when(last)) : t.backupNever}
            </span>
          </div>
          <button type="button" className="primary-btn" onClick={save}>
            <Download size={14} /> {t.backupSaveBtn}
          </button>
        </section>

        <section className="backup__card">
          <div className="backup__text">
            <strong>{t.backupLoad}</strong>
            <span>{t.backupLoadNote}</span>
          </div>
          <button type="button" className="ghost-btn" onClick={() => fileRef.current?.click()}>
            <Upload size={14} /> {t.backupPick}
          </button>
          <input ref={fileRef} type="file" accept=".md,.markdown,.txt,.json,text/markdown,text/plain,application/json" hidden onChange={pick} />
        </section>

        {pending && (
          <div className="backup__preview">
            <strong>{t.backupFile(pending.file)}</strong>
            <span>{what(pending.saved)}</span>
            {pending.unknown.length > 0 && (
              <span className="backup__warn">
                <Alert size={14} /> {t.backupUnknown(pending.unknown)}
              </span>
            )}
            <div className="backup__previewActions">
              <button type="button" className="ghost-btn" onClick={() => setPending(null)}>
                {t.cancel}
              </button>
              <button type="button" className="primary-btn" onClick={apply}>
                {t.backupConfirm}
              </button>
            </div>
          </div>
        )}
        {error && (
          <p className="backup__msg is-error" role="alert">
            <Alert size={15} /> {errorText}
          </p>
        )}
        {loaded && (
          <p className="backup__msg is-ok" role="status">
            <Check size={15} /> {t.backupLoaded}
          </p>
        )}

        <section className="backup__card">
          <div className="backup__text">
            <strong>{t.reportTitle}</strong>
            <span>{t.reportLead}</span>
          </div>
          <button
            type="button"
            className="ghost-btn"
            disabled={report.busy != null}
            onClick={() => report.download({ weekStart: week.weekStart, sessions: plan.sessions, targets: plan.targets, recommended: plan.recommended })}
          >
            <ReportIcon size={14} /> {report.busy ? t.reportBusy : t.reportGo}
          </button>
        </section>
        {report.failed && (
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
