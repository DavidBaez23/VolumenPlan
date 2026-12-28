import { Fragment, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { Credits } from '../data/exercises';
import { defaultPlan } from '../data/defaultPlan';
import { useI18n } from '../i18n/I18n';
import { muscleName as nameOf } from '../i18n/names';
import { musclesFor } from '../lib/core';
import { useCore } from '../lib/CoreContext';
import { computeVolume } from '../lib/volume';
import { cleanName, loadName, MAX_NAME, saveName } from '../lib/name';
import {
  buildWelcomePlan,
  GOAL_ZONES,
  GOALS,
  goalOf,
  PRIORITY_EXAMPLE,
  sessionNames,
  splitsFor,
  ZONE_MUSCLES,
  ZONES,
  type Goal,
  type SplitId,
  type Zone,
} from '../lib/onboarding';
import type { Plan } from '../lib/types';
import { Alert, Check, Close, Tick } from './Icons';
import { BodySprite, MiniBody } from './MiniBody';

const MAX_DAYS = 6;
const DEFAULT_DAYS = [0, 2, 4];

/** Mapa de una elección: lo prioritario en el tono más oscuro, lo demás en el más claro. */
function creditsFor(zones: Zone[]): Credits {
  const c: Credits = {};
  for (const z of ZONES) for (const m of ZONE_MUSCLES[z]) c[m] = zones.includes(z) ? 1 : 0.25;
  return c;
}

const BODY: Record<Goal, Credits> = {
  equilibrado: creditsFor(GOAL_ZONES.equilibrado),
  salto: creditsFor(GOAL_ZONES.salto),
  superior: creditsFor(GOAL_ZONES.superior),
  inferior: creditsFor(GOAL_ZONES.inferior),
};

interface Props {
  plan: Plan;
  /** La primera vez no hay X: la salida es "Ver un ejemplo". */
  first: boolean;
  variant: 'desktop' | 'phone';
  onCreate: (plan: Plan) => void;
  onExample: (plan: Plan) => void;
  onClose: () => void;
}

/**
 * Dos preguntas y una semana armada. Paso 1: qué priorizar (cuatro objetivos o las zonas sueltas). Paso 2: qué días,
 * con la rutina recomendada para ese número de días a la vista y las otras debajo. Todo trae una respuesta ya elegida,
 * así que se puede crear la semana con dos clics.
 */
export function Welcome({ plan, first, variant, onCreate, onExample, onClose }: Props) {
  const { t, lang } = useI18n();
  const { mode, custom } = useCore();
  const ref = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const prev = plan.profile;
  const [step, setStep] = useState<1 | 2>(1);
  const [zones, setZones] = useState<Zone[]>(() => (prev ? (prev.zones.filter((z) => ZONES.includes(z as Zone)) as Zone[]) : GOAL_ZONES.equilibrado));
  const [days, setDays] = useState<number[]>(() => (prev && prev.days.length ? prev.days : DEFAULT_DAYS));
  const [split, setSplit] = useState<SplitId>(() => (prev?.split as SplitId) ?? splitsFor(DEFAULT_DAYS.length)[0].id);
  const [dayHint, setDayHint] = useState<'max' | 'min' | null>(null);
  const [name, setName] = useState(loadName);
  const keepName = () => saveName(cleanName(name));

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    return () => {
      if (d?.open) d.close();
    };
  }, []);

  // Al cambiar de paso, el foco va al título: el lector de pantalla anuncia la pregunta nueva.
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
    ref.current?.querySelector('.welcome__body')?.scrollTo({ top: 0 });
  }, [step]);

  const goal = goalOf(zones);
  const options = splitsFor(days.length);
  const chosen = options.find((o) => o.id === split) ?? options[0];
  const preview = useMemo(
    () => buildWelcomePlan({ zones, days, split: chosen.id }, lang, mode),
    [zones, days, chosen.id, lang, mode],
  );
  // Cuántos músculos llegan a su meta mínima con esta semana: dice al momento si faltan días.
  const cover = useMemo(() => {
    const ids = new Set(musclesFor(mode).map((m) => m.id));
    const v = Object.values(computeVolume(preview.sessions, {}, mode, custom, preview.recommended)).filter((mv) => mv.muscle.min != null && ids.has(mv.muscle.id));
    return { hit: v.filter((mv) => mv.total >= (mv.muscle.min ?? 0) - 0.05).length, of: v.length };
  }, [preview, mode, custom]);
  const replacing = !first && plan.sessions.some((s) => s.items.length > 0);

  const toggleZone = (z: Zone) => setZones((cur) => (cur.includes(z) ? cur.filter((x) => x !== z) : ZONES.filter((x) => x === z || cur.includes(x))));

  const toggleDay = (d: number) => {
    const on = days.includes(d);
    if (!on && days.length >= MAX_DAYS) return setDayHint('max');
    if (on && days.length <= 1) return setDayHint('min');
    const next = on ? days.filter((x) => x !== d) : [...days, d].sort((a, b) => a - b);
    setDayHint(null);
    setDays(next);
    // Otro número de días, otra rutina recomendada: se elige sola.
    if (next.length !== days.length) setSplit(splitsFor(next.length)[0].id);
  };

  const [muscle, normal, high] = PRIORITY_EXAMPLE;
  const muscleName = nameOf(muscle, lang);
  const shortNames = sessionNames(chosen.kinds.slice(0, days.length), lang);
  const phone = variant === 'phone';

  return (
    <dialog
      ref={ref}
      className={`welcome welcome--${variant}`}
      aria-labelledby="welcome-title"
      onCancel={(e) => {
        e.preventDefault();
        if (step === 2) setStep(1);
        else onClose();
      }}
    >
      <BodySprite />
      <div className="welcome__top">
        <div className="welcome__progress" aria-hidden="true">
          <span className="is-on" />
          <span className={step === 2 ? 'is-on' : ''} />
        </div>
        <span className="welcome__step">{t.welcomeStep(step, 2)}</span>
        {!first && (
          <button type="button" className="icon-btn welcome__x" onClick={onClose} aria-label={t.welcomeClose} title={t.welcomeClose}>
            <Close size={16} />
          </button>
        )}
      </div>

      <div className="welcome__body">
        <div key={step} className="welcome__pane">
          {step === 1 ? (
            <>
              {/* El nombre va primero y es opcional: el plan es de alguien, sin cuentas ni inicio de sesión. */}
              <div className="wname">
                <label htmlFor="welcome-name">{t.nameLabel}</label>
                <input
                  id="welcome-name"
                  type="text"
                  value={name}
                  maxLength={MAX_NAME}
                  autoComplete="given-name"
                  autoCapitalize="words"
                  enterKeyHint="next"
                  placeholder={t.namePlaceholder}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      setStep(2);
                    }
                  }}
                />
                <span className="wname__hint">{t.nameHint}</span>
              </div>
              <h2 id="welcome-title" ref={titleRef} tabIndex={-1}>
                {t.welcomeTitle1}
              </h2>
              <p className="welcome__lead">{t.welcomeLead1}</p>

              <div className="goals" role="radiogroup" aria-label={t.welcomeTitle1}>
                {GOALS.map((g) => (
                  <button
                    key={g}
                    type="button"
                    role="radio"
                    aria-checked={goal === g}
                    className={`goal${goal === g ? ' is-on' : ''}`}
                    onClick={() => setZones(GOAL_ZONES[g])}
                  >
                    <MiniBody credits={BODY[g]} />
                    <span className="goal__name">
                      {goal === g && <Tick size={14} />} {t.goalName[g]}
                    </span>
                    <span className="goal__what">{t.goalWhat[g]}</span>
                  </button>
                ))}
              </div>

              <div className="zones">
                <p className="zones__label" id="zones-label">
                  {t.zonesLabel}
                  {goal == null && <span className="zones__custom">{t.zonesCustom}</span>}
                </p>
                <div className="zones__chips" role="group" aria-labelledby="zones-label">
                  {ZONES.map((z) => (
                    <button key={z} type="button" className="zchip" aria-pressed={zones.includes(z)} onClick={() => toggleZone(z)}>
                      {zones.includes(z) && <Tick size={13} />}
                      {t.zoneName[z]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="prio" aria-label={t.priorityNote(muscleName)}>
                <div className="prio__row">
                  <span className="prio__label">
                    <i className="prio__dot prio__dot--normal" aria-hidden="true" />
                    {t.priorityNormal}
                  </span>
                  <span className="prio__track" aria-hidden="true">
                    <span className="prio__fill prio__fill--normal" style={{ width: `${(normal / 16) * 100}%` }} />
                  </span>
                  <span className="prio__n">{t.prioritySets(normal)}</span>
                </div>
                <div className="prio__row">
                  <span className="prio__label">
                    <i className="prio__dot prio__dot--high" aria-hidden="true" />
                    {t.priorityHigh}
                  </span>
                  <span className="prio__track" aria-hidden="true">
                    <span className="prio__fill prio__fill--high" style={{ width: `${(high / 16) * 100}%` }} />
                  </span>
                  <span className="prio__n">{t.prioritySets(high)}</span>
                </div>
                <p className="prio__note">{t.priorityNote(muscleName)}</p>
              </div>
            </>
          ) : (
            <>
              <h2 id="welcome-title" ref={titleRef} tabIndex={-1}>
                {t.welcomeTitle2}
              </h2>
              <p className="welcome__lead">{t.welcomeLead2}</p>

              <div className="wdays" role="group" aria-label={t.welcomeTitle2}>
                {t.dayShortNames.map((d, i) => (
                  <button key={d} type="button" className="wday" aria-pressed={days.includes(i)} onClick={() => toggleDay(i)}>
                    {d}
                  </button>
                ))}
              </div>
              <p className={`wdays__count${dayHint ? ' is-hint' : ''}`} role="status">
                {dayHint === 'max' ? t.daysMax : dayHint === 'min' ? t.daysMin : t.daysCount(days.length)}
              </p>
              <p className={`wcover${cover.hit === cover.of ? ' is-all' : ''}`} role="status">
                {cover.hit === cover.of ? <Check size={15} /> : <Alert size={15} />}
                <span>
                  {cover.hit === cover.of ? t.coverAll(cover.of) : t.coverSome(cover.hit, cover.of)}
                  {cover.hit < cover.of && <> {days.length < MAX_DAYS ? t.coverMore : t.coverFewer}</>}
                </span>
              </p>

              <div className="splits" role="radiogroup" aria-label={t.splitOthers}>
                {options.map((o, i) => (
                  <Fragment key={o.id}>
                    {i === 1 && <p className="splits__others">{t.splitOthers}</p>}
                    <button
                      type="button"
                      role="radio"
                      aria-checked={chosen.id === o.id}
                      className={`split${i === 0 ? ' split--rec' : ''}${chosen.id === o.id ? ' is-on' : ''}`}
                      onClick={() => setSplit(o.id)}
                    >
                      <span className="split__radio" aria-hidden="true" />
                      <span className="split__text">
                        {i === 0 && <span className="split__badge">{t.splitRecommended(days.length)}</span>}
                        <strong>{t.splitName[o.id]}</strong>
                        <span>
                          {t.splitWhy[o.id]} {t.splitFreq(o.freq)}.
                        </span>
                      </span>
                    </button>
                  </Fragment>
                ))}
              </div>

              <p className="wweek__label">{t.welcomeWeekLabel}</p>
              <ol className="wweek" style={{ '--cols': phone ? Math.min(days.length, 3) : days.length } as CSSProperties}>
                {preview.sessions.map((s, i) => (
                  <li key={s.id} className="wweek__day">
                    <span className="wweek__d">{t.dayShortNames[days[i]]}</span>
                    <strong>{shortNames[i]}</strong>
                    <span className="wweek__n">{t.prioritySets(s.items.reduce((a, it) => a + it.sets, 0))}</span>
                  </li>
                ))}
              </ol>
              {replacing && <p className="welcome__note">{t.welcomeReplaces}</p>}
            </>
          )}
        </div>
      </div>

      <div className="welcome__foot">
        {step === 1 ? (
          <>
            {first ? (
              <button type="button" className="welcome__link" onClick={() => {
                  keepName();
                  onExample(defaultPlan(lang));
                }}
              >
                {t.welcomeExample}
              </button>
            ) : (
              <span />
            )}
            <button type="button" className="primary-btn primary-btn--lg" onClick={() => setStep(2)}>
              {t.welcomeNext}
            </button>
          </>
        ) : (
          <>
            <button type="button" className="ghost-btn welcome__back" onClick={() => setStep(1)}>
              {t.welcomeBack}
            </button>
            <button type="button" className="primary-btn primary-btn--lg" onClick={() => {
                keepName();
                onCreate(preview);
              }}
            >
              {t.welcomeCreate}
            </button>
          </>
        )}
      </div>
    </dialog>
  );
}
