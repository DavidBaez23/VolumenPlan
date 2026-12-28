import type { ReactNode } from 'react';
import { equipmentText } from '../data/equipment';
import { EXERCISE_BY_ID, type Exercise } from '../data/exercises';
import { DEMANDING, FICHAS } from '../data/fichas';
import type { MuscleId } from '../data/muscles';
import { useI18n } from '../i18n/I18n';
import { levelOf, type Level } from '../lib/bodyRegions';
import { useCore } from '../lib/CoreContext';
import { BodyMap } from './BodyMap';
import { ExerciseImage } from './ExerciseImage';
import { Alert } from './Icons';
import { isEditable } from '../lib/credits';
import { rulesHref } from '../lib/view';

const LEVELS: Level[] = [3, 2, 1];

/** Nombre del ejercicio y, en español, cómo se llama en Lyfta. */
export function FichaTitle({ ex, titleId }: { ex: Exercise; titleId: string }) {
  const { t, lang, ex: exLabel } = useI18n();
  return (
    <div className="ficha__titles">
      <h2 id={titleId} lang={lang}>{exLabel(ex)}</h2>
      {lang === 'es' && (
        <p className="ficha__lyfta">
          {t.fichaInLyfta}: <span lang="en">{ex.name}</span>
        </p>
      )}
    </div>
  );
}

/**
 * Contenido de la ficha: animación de StrengthLog, mapa muscular, equipo, qué trabaja y claves de la técnica.
 * `extra` va después de "Qué trabaja" (en la biblioteca, lo que el ejercicio hace en tu semana).
 * `stacked`: una sola columna, para el panel lateral.
 */
export function FichaBody({ exerciseId, extra, stacked }: { exerciseId: string; extra?: ReactNode; stacked?: boolean }) {
  const { t, lang, muscle, ex: exLabel } = useI18n();
  const { credits, custom } = useCore();
  const ex = EXERCISE_BY_ID[exerciseId];
  if (!ex) return null;
  const info = FICHAS[exerciseId];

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

  return (
    <div className={`ficha__body${stacked ? ' ficha__body--stacked' : ''}`}>
      <div className="ficha__side">
        <ExerciseImage key={ex.id} exerciseId={ex.id} name={exLabel(ex)} />
        <div className="ficha__map">
          <BodyMap credits={c} label={t.bodyMapLabel(summary)} />
        </div>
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
          {isEditable(ex) && (
            <a
              className="ficha__adjust"
              href={rulesHref(ex.id)}
              // Desde un diálogo, se cierra al ir a Reglas.
              onClick={(e) => e.currentTarget.closest('dialog')?.close()}
            >
              {custom[ex.id] ? t.fichaAdjusted : t.fichaAdjust}
            </a>
          )}
        </section>

        {extra}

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
  );
}
