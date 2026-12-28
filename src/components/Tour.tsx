import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { useI18n } from '../i18n/I18n';
import type { Strings } from '../i18n/strings';

interface Step {
  sel: string;
  title: (t: Strings) => string;
  text: (t: Strings) => string;
}

const DESKTOP: Step[] = [
  { sel: '.sessions__row .col', title: (t) => t.tourSessionsT, text: (t) => t.tourSessions },
  { sel: 'aside.panel', title: (t) => t.tourVolumeT, text: (t) => t.tourVolume },
  { sel: '.sessions__row .donebtn', title: (t) => t.tourDoneT, text: (t) => t.tourDoneText },
  { sel: '.week', title: (t) => t.tourWeekT, text: (t) => t.tourWeek },
  { sel: '.viewnav--shell', title: (t) => t.tourViewsT, text: (t) => t.tourViews },
];

const PHONE: Step[] = [
  { sel: 'nav.tabs', title: (t) => t.tourSessionsPhoneT, text: (t) => t.tourSessionsPhone },
  { sel: '.sheet', title: (t) => t.tourVolumeT, text: (t) => t.tourVolumePhone },
  { sel: '.donepill', title: (t) => t.tourDoneT, text: (t) => t.tourDoneText },
  { sel: '.pweek', title: (t) => t.tourWeekT, text: (t) => t.tourWeek },
  { sel: '.viewnav--phone', title: (t) => t.tourViewsT, text: (t) => t.tourViews },
];

const PAD = 6;
const GAP = 12;
const CARD_W = 320;

interface Box {
  top: number;
  left: number;
  width: number;
  height: number;
}

/** La parte visible de un elemento, con un margen; null si no está en pantalla. */
function boxOf(el: Element): Box | null {
  const r = el.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const top = Math.max(r.top - PAD, 4);
  const left = Math.max(r.left - PAD, 4);
  const bottom = Math.min(r.bottom + PAD, vh - 4);
  const right = Math.min(r.right + PAD, vw - 4);
  if (bottom - top < 8 || right - left < 8) return null;
  return { top, left, width: right - left, height: bottom - top };
}

/** Dónde va la tarjeta: debajo, arriba, a la izquierda o a la derecha del foco, la primera que quepa. */
function cardPlace(b: Box | null, cardH: number, phone: boolean): CSSProperties {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  if (phone || !b) {
    // En el teléfono la tarjeta ocupa el ancho, en la mitad de la pantalla donde no está el foco.
    const centre = b ? b.top + b.height / 2 : vh;
    return centre > vh / 2 ? { top: 12, left: 12, right: 12 } : { bottom: 16, left: 12, right: 12 };
  }
  const w = Math.min(CARD_W, vw - 24);
  const clampX = (x: number) => Math.min(Math.max(x, 12), vw - w - 12);
  const clampY = (y: number) => Math.min(Math.max(y, 12), vh - cardH - 12);
  if (b.top + b.height + GAP + cardH <= vh - 12) return { top: b.top + b.height + GAP, left: clampX(b.left), width: w };
  if (b.top - GAP - cardH >= 12) return { top: b.top - GAP - cardH, left: clampX(b.left), width: w };
  if (b.left - GAP - w >= 12) return { top: clampY(b.top), left: b.left - GAP - w, width: w };
  if (b.left + b.width + GAP + w <= vw - 12) return { top: clampY(b.top), left: b.left + b.width + GAP, width: w };
  return { bottom: 16, left: clampX((vw - w) / 2), width: w };
}

/**
 * Recorrido de cinco pasos por la Semana: un foco sobre cada parte y una tarjeta con lo que hace.
 * Se puede saltar en cualquier momento (botón, Esc) y volver a ver desde "Cómo se usa".
 */
export function Tour({ variant, onEnd }: { variant: 'desktop' | 'phone'; onEnd: () => void }) {
  const { t } = useI18n();
  const phone = variant === 'phone';
  const all = phone ? PHONE : DESKTOP;
  const [steps, setSteps] = useState<Step[]>([]);
  const [i, setI] = useState(0);
  const [box, setBox] = useState<Box | null>(null);
  const [cardH, setCardH] = useState(180);
  const cardRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  // Solo los pasos cuyo elemento existe (la Semana puede tardar un cuadro en montarse tras volver de otra pestaña).
  useEffect(() => {
    let tries = 0;
    let raf = 0;
    const find = () => {
      const found = all.filter((s) => document.querySelector(s.sel));
      if (found.length >= 3 || tries++ > 30) setSteps(found);
      else raf = requestAnimationFrame(find);
    };
    find();
    return () => cancelAnimationFrame(raf);
  }, [all]);

  const step = steps[i];

  const measure = useCallback(() => {
    if (!step) return;
    const el = document.querySelector(step.sel);
    setBox(el ? boxOf(el) : null);
  }, [step]);

  // Al cambiar de paso: trae el elemento a la vista y mide.
  useLayoutEffect(() => {
    if (!step) return;
    const el = document.querySelector(step.sel);
    if (el && !phone) {
      // Solo se desplaza si el comienzo del elemento no está a la vista; uno alto se ve desde arriba.
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      if (r.top < 0 || r.top > vh * 0.7 || (r.height < vh * 0.6 && r.bottom > vh)) el.scrollIntoView({ block: r.height > vh * 0.6 ? 'start' : 'center' });
    }
    measure();
  }, [step, phone, measure]);

  useLayoutEffect(() => {
    if (cardRef.current) setCardH(cardRef.current.offsetHeight);
  }, [step, box]);

  useEffect(() => {
    if (!step) return;
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    window.addEventListener('resize', on);
    window.addEventListener('scroll', on, true);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', on);
      window.removeEventListener('scroll', on, true);
    };
  }, [step, measure]);

  useEffect(() => {
    nextRef.current?.focus({ preventScroll: true });
  }, [i, steps.length]);

  if (!steps.length || !step) return null;
  const last = i === steps.length - 1;

  // El foco se queda dentro de la tarjeta; Esc cierra.
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onEnd();
    } else if (e.key === 'ArrowRight' && !last) setI(i + 1);
    else if (e.key === 'ArrowLeft' && i > 0) setI(i - 1);
    else if (e.key === 'Tab') {
      const items = cardRef.current?.querySelectorAll<HTMLButtonElement>('button');
      if (!items?.length) return;
      const first = items[0];
      const end = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        end.focus();
      } else if (!e.shiftKey && document.activeElement === end) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  return (
    <div className={`tour tour--${variant}${box ? '' : ' tour--nospot'}`} onKeyDown={onKey}>
      <div className="tour__shade" aria-hidden="true" />
      <div className={`tour__spot${box ? '' : ' is-off'}`} aria-hidden="true" style={box ?? undefined} />
      <div
        ref={cardRef}
        className="tour__card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        aria-describedby="tour-text"
        style={cardPlace(box, cardH, phone)}
      >
        <div className="tour__head">
          <span className="tour__count">{t.tourCount(i + 1, steps.length)}</span>
          <span className="tour__dots" aria-hidden="true">
            {steps.map((s, k) => (
              <i key={s.sel} className={k === i ? 'is-on' : k < i ? 'is-past' : ''} />
            ))}
          </span>
        </div>
        <h2 id="tour-title" key={`t${i}`}>
          {step.title(t)}
        </h2>
        <p id="tour-text">{step.text(t)}</p>
        <div className="tour__actions">
          {!last && (
            <button type="button" className="welcome__link tour__skip" onClick={onEnd}>
              {t.tourSkip}
            </button>
          )}
          <span className="tour__grow" />
          {i > 0 && (
            <button type="button" className="ghost-btn" onClick={() => setI(i - 1)}>
              {t.tourPrev}
            </button>
          )}
          <button ref={nextRef} type="button" className="primary-btn" onClick={() => (last ? onEnd() : setI(i + 1))}>
            {last ? t.tourDone : t.tourNext}
          </button>
        </div>
      </div>
    </div>
  );
}
