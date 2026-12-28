import { useEffect, useRef, useState, type ChangeEvent, type Dispatch } from 'react';
import { useI18n } from '../i18n/I18n';
import { backupFileName, backupInfo, loadLastBackup, makeBackup, readBackup, saveLastBackup, type Backup, type BackupError } from '../lib/backup';
import { useCore } from '../lib/CoreContext';
import { loadLearned, replaceLearned } from '../lib/lyftaMatch';
import type { PlanAction } from '../lib/plan';
import type { Plan } from '../lib/types';
import type { Week } from '../lib/useWeek';
import { Alert, Backup as BackupIcon, Check, Download, Upload } from './Icons';

/** Botón que abre la ventana; cada vista lo pone donde le queda bien. */
export function useBackup(plan: Plan, dispatch: Dispatch<PlanAction>, week: Week) {
  const [open, setOpen] = useState(false);
  const dialog = open ? <BackupDialog plan={plan} dispatch={dispatch} week={week} onClose={() => setOpen(false)} /> : null;
  return { open: () => setOpen(true), dialog };
}

function BackupDialog({ plan, dispatch, week, onClose }: { plan: Plan; dispatch: Dispatch<PlanAction>; week: Week; onClose: () => void }) {
  const { t, lang } = useI18n();
  const core = useCore();
  const ref = useRef<HTMLDialogElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [last, setLast] = useState(loadLastBackup);
  const [savedNow, setSavedNow] = useState(false);
  const [pending, setPending] = useState<Backup | null>(null);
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
  const what = (b: Pick<Backup, 'plan' | 'credits'>) => {
    const i = backupInfo(b);
    return t.backupWhat(i.sessions, i.sessionsDone, i.sets, i.targets, i.credits);
  };

  const download = () => {
    const data = makeBackup({
      plan,
      template: week.template,
      core: core.mode,
      credits: core.custom,
      lyftaNames: loadLearned(),
      summary: week.summary,
    });
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = backupFileName();
    document.body.append(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    saveLastBackup(data.savedAt);
    setLast(data.savedAt);
    setSavedNow(true);
  };

  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setLoaded(false);
    const read = readBackup(await file.text());
    if (read.ok) {
      setPending(read.backup);
      setError(null);
    } else {
      setPending(null);
      setError(read.error);
    }
  };

  const apply = () => {
    if (!pending) return;
    dispatch({ type: 'reset', plan: pending.plan });
    week.restore(pending.template, pending.summary);
    core.replaceRules(pending.core, pending.credits);
    replaceLearned(pending.lyftaNames);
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
            <span>{what({ plan, credits: core.custom })}</span>
            <span className={savedNow ? 'backup__note is-ok' : 'backup__note'} role={savedNow ? 'status' : undefined}>
              {savedNow ? t.backupSavedNow : last ? t.backupLast(when(last)) : t.backupNever}
            </span>
          </div>
          <button type="button" className="primary-btn" onClick={download}>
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
          <input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={pick} />
        </section>

        {pending && (
          <div className="backup__preview">
            <strong>{pending.savedAt ? t.backupFrom(when(pending.savedAt)) : t.backupNoDate}</strong>
            <span>{what(pending)}</span>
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

        <div className="confirm__actions">
          <button type="button" className="ghost-btn" onClick={onClose}>
            {t.close}
          </button>
        </div>
      </div>
    </dialog>
  );
}
