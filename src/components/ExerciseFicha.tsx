import { useEffect, useId, useRef } from 'react';
import { equipmentText } from '../data/equipment';
import { EXERCISE_BY_ID } from '../data/exercises';
import { DEMANDING, FICHAS } from '../data/fichas';
import type { MuscleId } from '../data/muscles';
import { useI18n } from '../i18n/I18n';
import { useCore } from '../lib/CoreContext';
import { BodyMap, levelOf, type Level } from './BodyMap';
import { Alert, Close } from './Icons';

interface Props {
  exerciseId: string;
  onClose: () => void;
  onAdd?: () => void;
}

const LEVELS: Level[] = [3, 2, 1];

/** Ficha de un ejercicio: qué trabaja, con qué equipo y cómo se hace. Se abre como diálogo modal. */
export default function ExerciseFicha({ exerciseId, onClose, onAdd }: Props) {
  const { t, lang, ex: exLabel, muscle } = useI18n();
  const { credits } = useCore();
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const ex = EXERCISE_BY_ID[exerciseId];
  const info = FICHAS[exerciseId];

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    return () => d?.close();
  }, []);

  if (!ex) return null;

  const c = credits(ex);
  const byLevel = LEVELS.map((lv) => ({
    lv,
    rows: (Object.entries(c) as [MuscleId, number][])
      .filter(([, v]) => levelOf(v) === lv)
      .sort((a, b) => b[1] - a[1]),
  })).filter((g) => g.rows.length > 0);
  const levelName = (lv: Level) => (lv === 3 ? t.levelMain : lv === 2 ? t.levelSecondary : t.levelAssist);
  const rowText = (lv: Level, rows: [MuscleId, number][]) =>
    rows.map(([id, v]) => (lv === 3 ? muscle(id) : `${muscle(id)} ${Math.round(v * 100)} %`)).join(', ');
  const summary = byLevel.map((g) => `${levelName(g.lv)}: ${rowText(g.lv, g.rows)}`).join('. ');
  const equip = equipmentText(ex.id, lang);
  const close = () => ref.current?.close();

  return (
    <dialog
      ref={ref}
      className="ficha"
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => {
        // Clic en el fondo (fuera de la caja): cierra.
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="ficha__head">
        <div className="ficha__titles">
          <h2 id={titleId} lang={lang}>{exLabel(ex)}</h2>
          {lang === 'es' && (
            <p className="ficha__lyfta">
              {t.fichaInLyfta}: <span lang="en">{ex.name}</span>
            </p>
          )}
        </div>
        <button type="button" className="icon-btn" onClick={close} aria-label={t.close}>
          <Close size={18} />
        </button>
      </div>

      <div className="ficha__body">
        <div className="ficha__map">
          <BodyMap credits={c} label={t.bodyMapLabel(summary)} />
        </div>

        <div className="ficha__info">
          {equip && (
            <p className="ficha__equip">
              <span className="ficha__label">{t.fichaEquipment}</span> {equip}
            </p>
          )}
          {DEMANDING.has(ex.id) && (
            <p className="ficha__warn">
              <Alert size={14} /> {t.fichaDemanding}
            </p>
          )}

          <section className="ficha__section" aria-label={t.fichaMuscles}>
            <h3>{t.fichaMuscles}</h3>
            <ul className="ficha__levels">
              {byLevel.map((g) => (
                <li key={g.lv}>
                  <span className={`ficha__swatch bm-l${g.lv}`} aria-hidden="true" />
                  <span>
                    <strong>{levelName(g.lv)}</strong> {rowText(g.lv, g.rows)}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {info && (
            <section className="ficha__section">
              <h3>{t.fichaCues}</h3>
              <ol className="ficha__cues">
                {info.cues[lang].map((cue) => (
                  <li key={cue}>{cue}</li>
                ))}
              </ol>
              <p className="ficha__mistake">
                <strong>{t.fichaMistake}:</strong> {info.mistake[lang]}
              </p>
            </section>
          )}

          {info && (
            <p className="ficha__source">
              {t.fichaSource}:{' '}
              <a href={info.source.url} target="_blank" rel="noopener noreferrer">
                {info.source.name}
              </a>
              . {t.fichaNote}
            </p>
          )}
        </div>
      </div>

      {onAdd && (
        <div className="ficha__foot">
          <button type="button" className="ghost-btn" onClick={close}>{t.close}</button>
          <button
            type="button"
            className="primary-btn primary-btn--lg"
            onClick={() => {
              onAdd();
              close();
            }}
          >
            {t.fichaAdd}
          </button>
        </div>
      )}
    </dialog>
  );
}
