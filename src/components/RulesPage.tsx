import { useEffect, useId, useMemo, useState } from 'react';
import type { Exercise } from '../data/exercises';
import { MUSCLE_BY_ID, type MuscleGroup, type MuscleId } from '../data/muscles';
import { useI18n } from '../i18n/I18n';
import { levelOf } from '../lib/bodyRegions';
import { sessionColor } from '../lib/colors';
import { CORE_MODES } from '../lib/core';
import { useCore } from '../lib/CoreContext';
import { addableMuscles, CREDIT_STEPS, EDITABLE, principalOf, rawCredits } from '../lib/credits';
import { sessionCode } from '../lib/plan';
import { searchCatalog } from '../lib/search';
import type { Plan } from '../lib/types';
import { creditText } from '../lib/volume';
import { exerciseFromHash, viewHref } from '../lib/view';
import { weekUse, type WeekUse } from '../lib/weekMap';
import { CreditMark } from './CreditMark';
import { ChevronDown, Lock, Reset, Search } from './Icons';

const EDITABLE_IDS: ReadonlySet<string> = new Set(EDITABLE.map((e) => e.id));
const rowId = (exerciseId: string) => `reglas-${exerciseId}`;
const pct = (v: number) => Math.round(v * 100);

/**
 * Pestaña Reglas: cómo se cuentan las series, el modo de core y los créditos que la persona puede ajustar.
 * Los ajustes valen para el ejercicio en toda la semana; el músculo principal no se cambia.
 */
export default function RulesPage({ plan, variant }: { plan: Plan; variant: 'desktop' | 'phone' }) {
  const { t, lang, ex: exLabel, group } = useI18n();
  const { custom, credits, resetAllCredits } = useCore();
  const [q, setQ] = useState('');
  const [onlyAdjusted, setOnlyAdjusted] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const uses = useMemo(() => weekUse(plan.sessions), [plan.sessions]);
  const adjustedCount = Object.keys(custom).length;
  const filterId = useId();

  // "Ajustar créditos" desde una ficha llega como #reglas/<id>: abre ese ejercicio y deja la dirección en #reglas.
  useEffect(() => {
    const fromHash = () => {
      const id = exerciseFromHash(window.location.hash, 'reglas');
      if (!id) return;
      history.replaceState(null, '', viewHref('reglas'));
      if (!EDITABLE_IDS.has(id)) return;
      setQ('');
      setOnlyAdjusted(false);
      setOpen(id);
      requestAnimationFrame(() => document.getElementById(rowId(id))?.scrollIntoView({ block: 'start' }));
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  }, []);

  const list = useMemo(() => {
    const only = onlyAdjusted ? new Set(Object.keys(custom)) : EDITABLE_IDS;
    const { common, more } = searchCatalog({ q, muscle: '', equip: '', credits, label: exLabel, lang, only });
    return [...common, ...more];
  }, [q, onlyAdjusted, custom, credits, exLabel, lang]);

  // Sin búsqueda, agrupados por la zona de su músculo principal, en el orden del sistema.
  const sections = useMemo(() => {
    if (q.trim()) return [{ key: 'q', title: null as string | null, items: list }];
    const byGroup = new Map<MuscleGroup, Exercise[]>();
    for (const ex of [...list].sort((a, b) => MUSCLE_ORDER[principalOf(a)] - MUSCLE_ORDER[principalOf(b)])) {
      const g = MUSCLE_BY_ID[principalOf(ex)].group;
      byGroup.set(g, [...(byGroup.get(g) ?? []), ex]);
    }
    return [...byGroup].map(([g, items]) => ({ key: g, title: group(g), items }));
  }, [list, q, group]);

  const resetAll = () => {
    if (window.confirm(t.confirmResetCredits)) {
      resetAllCredits();
      setOnlyAdjusted(false);
    }
  };

  const credBlock = (
    <section className="rcard rules__credits" aria-labelledby={`${filterId}-t`}>
      <h3 id={`${filterId}-t`}>{t.creditsTitle}</h3>
      <p className="rules__p">{t.creditsWho(EDITABLE.length)}</p>
      <p className="rules__p rules__p--soft">{t.creditsWhen}</p>
      <p className="rules__note">{t.creditsFreqNote}</p>

      <div className="rules__tools">
        <label className="rules__search">
          <Search size={15} />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.searchExercise} aria-label={t.searchExercise} />
        </label>
        <div className="seg-toggle" role="group" aria-label={t.creditsTitle}>
          <button type="button" aria-pressed={!onlyAdjusted} onClick={() => setOnlyAdjusted(false)}>{t.creditsAll}</button>
          <button type="button" aria-pressed={onlyAdjusted} disabled={adjustedCount === 0 && !onlyAdjusted} onClick={() => setOnlyAdjusted(true)}>
            {t.creditsAdjusted(adjustedCount)}
          </button>
        </div>
        {adjustedCount > 0 && (
          <button type="button" className="link-btn" onClick={resetAll}>
            <Reset size={12} /> {t.creditsResetAll}
          </button>
        )}
      </div>

      {list.length === 0 ? (
        <p className="rules__empty">{t.creditsNone}</p>
      ) : (
        sections.map((s) => (
          <div key={s.key} className="rules__group">
            {s.title && <h4 className="rules__gtitle">{s.title}</h4>}
            <ul className="crows">
              {s.items.map((ex) => (
                <CreditRow
                  key={ex.id}
                  ex={ex}
                  uses={uses.get(ex.id)}
                  open={open === ex.id}
                  onToggle={() => setOpen(open === ex.id ? null : ex.id)}
                />
              ))}
            </ul>
          </div>
        ))
      )}
    </section>
  );

  const how = <HowItCounts />;
  const core = <CoreMode />;

  if (variant === 'phone') {
    return (
      <div className="phone__page rules--phone">
        <header className="rules__head">
          <h2>{t.rulesTitle}</h2>
          <p>{t.rulesLead}</p>
        </header>
        {how}
        {core}
        {credBlock}
      </div>
    );
  }
  return (
    <main className="rules">
      <header className="rules__head">
        <h2>{t.rulesTitle}</h2>
        <p>{t.rulesLead}</p>
      </header>
      <div className="rules__grid">
        <div className="rules__side">
          {how}
          {core}
        </div>
        {credBlock}
      </div>
    </main>
  );
}

const MUSCLE_ORDER = Object.fromEntries(Object.keys(MUSCLE_BY_ID).map((id, i) => [id, i])) as Record<MuscleId, number>;

function HowItCounts() {
  const { t } = useI18n();
  const levels = [
    { lv: 3, name: t.levelMain, range: '100' },
    { lv: 2, name: t.levelSecondary, range: '50–60' },
    { lv: 1, name: t.levelAssist, range: '20–30' },
  ];
  return (
    <section className="rcard">
      <h3>{t.howTitle}</h3>
      <p className="rules__p">{t.howCredits}</p>
      <ul className="rules__levels">
        {levels.map((l) => (
          <li key={l.lv}>
            <span className={`ficha__swatch bm-l${l.lv}`} aria-hidden="true" />
            <strong>{l.name}</strong> <span className="rules__range">{l.range}</span>
          </li>
        ))}
      </ul>
      <p className="rules__example">{t.howExample}</p>
      <p className="rules__p rules__p--soft">{t.howOrigin}</p>
      <ul className="rules__list">
        <li>{t.howUnilateral}</li>
        <li>{t.howFreq}</li>
        <li>{t.howEstimated}</li>
        <li>{t.howDone}</li>
      </ul>
    </section>
  );
}

function CoreMode() {
  const { t } = useI18n();
  const { mode, setMode } = useCore();
  const id = useId();
  return (
    <section className="rcard" aria-labelledby={id}>
      <h3 id={id}>{t.coreTitle}</h3>
      <div className="seg-toggle rules__core" role="group" aria-labelledby={id}>
        {CORE_MODES.map((m) => (
          <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}>
            {m === 'simple' ? t.coreSimple : t.coreDetail}
          </button>
        ))}
      </div>
      <p className="rules__p rules__p--soft">{mode === 'simple' ? t.coreSimpleHint : t.coreDetailHint}</p>
    </section>
  );
}

function CreditRow({ ex, uses, open, onToggle }: { ex: Exercise; uses?: WeekUse[]; open: boolean; onToggle: () => void }) {
  const { t, lang, ex: exLabel } = useI18n();
  const { mode, custom } = useCore();
  const panelId = useId();
  return (
    <li className={`crow${open ? ' is-open' : ''}${custom[ex.id] ? ' is-own' : ''}`} id={rowId(ex.id)}>
      <button type="button" className="crow__head" aria-expanded={open} aria-controls={panelId} onClick={onToggle}>
        <span className="crow__name" lang={lang}>{exLabel(ex)}</span>
        <span className="crow__cr">
          {creditText(ex.id, lang, mode, custom)}
          <CreditMark ex={ex} />
        </span>
        {uses && (
          <span className="crow__week">
            <span className="sr-only">{t.inYourWeek}: </span>
            {uses.map((u) => {
              const c = sessionColor(u.sessionIndex);
              return (
                <span key={u.sessionIndex} className="lcard__chip" style={{ background: c.fill, color: c.ink }}>
                  {sessionCode(u.sessionIndex)}
                </span>
              );
            })}
          </span>
        )}
        <ChevronDown size={16} className="crow__chev" />
      </button>
      {open && <CreditEditor ex={ex} id={panelId} />}
    </li>
  );
}

function CreditEditor({ ex, id }: { ex: Exercise; id: string }) {
  const { t, lang, muscle: muscleLabel, ex: exLabel } = useI18n();
  const { mode, muscles, custom, setExerciseCredit, resetExercise } = useCore();
  const principal = principalOf(ex);
  const now = rawCredits(ex, custom);
  const system = ex.credits;
  // Primero el principal; después los del sistema, de mayor a menor; al final los que añadió la persona.
  const rows = [
    ...(Object.entries(system) as [MuscleId, number][]).sort((a, b) => b[1] - a[1]).map(([m]) => m),
    ...(Object.keys(now) as MuscleId[]).filter((m) => !(m in system)),
  ];
  const visible = new Set(muscles.map((m) => m.id));
  const addable = addableMuscles(ex, custom).filter((m) => visible.has(m));
  const own = !!custom[ex.id];

  return (
    <div className="cedit" id={id}>
      <ul className="cedit__rows">
        {rows.map((m) => {
          const value = now[m] ?? 0;
          const sys = system[m] ?? 0;
          const name = muscleLabel(m);
          if (m === principal) {
            return (
              <li key={m} className="cedit__row cedit__row--locked">
                <span className="ficha__swatch bm-l3" aria-hidden="true" />
                <span className="cedit__name">{name}</span>
                <span className="cedit__lock">
                  <Lock size={13} /> 100
                </span>
                <span className="cedit__hint">{t.creditsLocked}</span>
              </li>
            );
          }
          return (
            <li key={m} className="cedit__row">
              <span className={`ficha__swatch${value > 0 ? ` bm-l${levelOf(value)}` : ' ficha__swatch--off'}`} aria-hidden="true" />
              <span className="cedit__name">{name}</span>
              <span className="cedit__steps" role="group" aria-label={t.creditOf(name)}>
                {CREDIT_STEPS.map((s) => (
                  <button key={s} type="button" aria-pressed={Math.abs(value - s) < 0.005} onClick={() => setExerciseCredit(ex.id, m, s)}>
                    {pct(s)}
                  </button>
                ))}
              </span>
              {Math.abs(value - sys) > 0.005 && <span className="cedit__hint">{t.creditsSystem(String(pct(sys)))}</span>}
            </li>
          );
        })}
      </ul>
      <div className="cedit__foot">
        {addable.length > 0 && (
          <select
            className="cedit__add"
            value=""
            aria-label={t.creditsAddLabel(exLabel(ex))}
            onChange={(e) => e.target.value && setExerciseCredit(ex.id, e.target.value as MuscleId, 0.3)}
          >
            <option value="">{t.creditsAdd}</option>
            {addable.map((m) => (
              <option key={m} value={m}>{muscleLabel(m)}</option>
            ))}
          </select>
        )}
        {own && (
          <>
            <span className="cedit__sys">{t.creditsSystem(creditText(ex.id, lang, mode))}</span>
            <button type="button" className="link-btn" onClick={() => resetExercise(ex.id)}>
              <Reset size={12} /> {t.creditsReset}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
