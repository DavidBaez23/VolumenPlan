import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n/I18n';

const REPO = 'https://github.com/DavidBaez23/VolumenPlan';

/** Enlace "Créditos y licencias" y su ventana; cada vista pone el enlace donde le queda bien. */
export function useCredits() {
  const [open, setOpen] = useState(false);
  return { open: () => setOpen(true), dialog: open ? <CreditsDialog onClose={() => setOpen(false)} /> : null };
}

/** Pie de página: una línea con el carácter del proyecto y el enlace a los créditos. */
export function CreditsFoot({ onOpen, className = '' }: { onOpen: () => void; className?: string }) {
  const { t } = useI18n();
  return (
    <footer className={`appfoot ${className}`}>
      <span>{t.creditsFoot}</span>
      <button type="button" className="link-btn" onClick={onOpen}>
        {t.creditsOpen}
      </button>
    </footer>
  );
}

/**
 * Quién hizo qué y con qué permiso: el código (no comercial), las animaciones de StrengthLog (no comerciales,
 * con enlace), las claves, las siluetas (MIT), las tipografías (OFL) y la nota de marcas.
 */
function CreditsDialog({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    return () => {
      if (d?.open) d.close();
    };
  }, []);

  const rows: [string, string][] = [
    [t.creditsCodeT, t.creditsCode],
    [t.creditsAnimT, t.creditsAnim],
    [t.creditsCuesT, t.creditsCues],
    [t.creditsBodyT, t.creditsBody],
    [t.creditsFontT, t.creditsFont],
    [t.creditsBrandT, t.creditsBrand],
  ];

  return (
    <dialog
      ref={ref}
      className="confirm credits"
      aria-labelledby="credits-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="confirm__box">
        <h2 id="credits-title">{t.aboutTitle}</h2>
        <p>{t.creditsLead}</p>
        <dl className="credits__list">
          {rows.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <p className="credits__links">
          <a href={`${REPO}/blob/main/LICENSE.md`} target="_blank" rel="noreferrer">{t.creditsLicense}</a>
          <a href={`${import.meta.env.BASE_URL}THIRD-PARTY-NOTICES.txt`} target="_blank" rel="noreferrer">{t.creditsNotices}</a>
          <a href={REPO} target="_blank" rel="noreferrer">{t.creditsRepo}</a>
        </p>
        <div className="confirm__actions">
          <button type="button" className="primary-btn" onClick={onClose}>
            {t.close}
          </button>
        </div>
      </div>
    </dialog>
  );
}
