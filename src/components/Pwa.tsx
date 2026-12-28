import { useEffect, useRef, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { useI18n } from '../i18n/I18n';
import { useInstall } from '../lib/install';
import { AddSquare, Close, Download, Share } from './Icons';

const HOUR = 60 * 60 * 1000;

/**
 * Avisos de la app instalable: "ya funciona sin conexión" (la primera vez, se va solo) y "hay una versión nueva"
 * (se queda hasta que se actualiza o se pospone). La página no se recarga sola en medio de un cambio.
 */
export function UpdatePrompt({ variant }: { variant: 'desktop' | 'phone' }) {
  const { t } = useI18n();
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, reg) {
      if (!reg) return;
      // Busca versiones nuevas cada hora y al volver a la app.
      const check = () => {
        if (document.visibilityState === 'visible' && navigator.onLine) void reg.update();
      };
      setInterval(check, HOUR);
      document.addEventListener('visibilitychange', check);
    },
  });

  useEffect(() => {
    if (!offlineReady) return;
    const id = setTimeout(() => setOfflineReady(false), 5000);
    return () => clearTimeout(id);
  }, [offlineReady, setOfflineReady]);

  if (needRefresh) {
    return (
      <div className={`toast toast--${variant}`} role="alert">
        <span>{t.updateReady}</span>
        <button type="button" className="toast__btn" onClick={() => void updateServiceWorker(true)}>
          {t.updateNow}
        </button>
        <button type="button" className="toast__later" onClick={() => setNeedRefresh(false)}>
          {t.updateLater}
        </button>
      </div>
    );
  }
  if (offlineReady) {
    return (
      <div className={`toast toast--${variant}`} role="status">
        <span>{t.offlineReady}</span>
        <button type="button" className="toast__x" onClick={() => setOfflineReady(false)} aria-label={t.close}>
          <Close size={14} />
        </button>
      </div>
    );
  }
  return null;
}

/**
 * Botón "Instalar app": en Chrome y Edge lanza el aviso del navegador; en iPhone abre los pasos de Safari.
 * `can` es false si ya está instalada o el navegador no deja instalarla (entonces no se muestra).
 */
export function useInstallApp(onBackup: () => void) {
  const { mode, install } = useInstall();
  const [ios, setIos] = useState(false);
  const open = () => {
    if (mode === 'prompt') void install();
    else if (mode === 'ios') setIos(true);
  };
  const dialog = ios ? (
    <IosInstall
      onClose={() => setIos(false)}
      onBackup={() => {
        setIos(false);
        onBackup();
      }}
    />
  ) : null;
  return { can: mode != null, open, dialog };
}

function IosInstall({ onClose, onBackup }: { onClose: () => void; onBackup: () => void }) {
  const { t } = useI18n();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    return () => {
      if (d?.open) d.close();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="confirm install"
      aria-labelledby="install-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="confirm__box">
        <h2 id="install-title">{t.installIosTitle}</h2>
        <p>{t.installIosLead}</p>
        <div className="install__data">
          <p>{t.installIosData}</p>
          <button type="button" className="ghost-btn" onClick={onBackup}>
            <Download size={14} /> {t.installIosBackup}
          </button>
        </div>
        <ol className="install__steps">
          <li>
            <span className="install__ico" aria-hidden="true"><Share size={18} /></span>
            {t.installIosStep1}
          </li>
          <li>
            <span className="install__ico" aria-hidden="true"><AddSquare size={18} /></span>
            {t.installIosStep2}
          </li>
          <li>
            <span className="install__ico install__ico--text" aria-hidden="true">3</span>
            {t.installIosStep3}
          </li>
        </ol>
        <div className="confirm__actions">
          <button type="button" className="primary-btn" onClick={onClose}>
            {t.close}
          </button>
        </div>
      </div>
    </dialog>
  );
}
