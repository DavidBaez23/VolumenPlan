import { useId, useMemo, useRef, useState } from 'react';
import type { BodyRegion } from '../data/bodyMap';
import { GROUPS, type MuscleId } from '../data/muscles';
import { useI18n } from '../i18n/I18n';
import type { BodyView } from '../lib/bodyRegions';
import { sessionColor } from '../lib/colors';
import { useCore } from '../lib/CoreContext';
import { sessionCode } from '../lib/plan';
import type { Plan } from '../lib/types';
import { useElementWidth } from '../lib/useElementWidth';
import { fmt, statusOf, targetLabel, weekStatus, type MuscleVolume } from '../lib/volume';
import {
  COVER_STEPS,
  coverPct,
  defaultMuscle,
  mapFills,
  mapRows,
  metCount,
  mostMissing,
  NO_TARGET_FILL,
  REGION_MUSCLES,
  regionCandidates,
  regionOwner,
  type MapMode,
  type MapRow,
} from '../lib/weekMap';
import { useFicha } from './FichaContext';
import { Sources } from './Sources';
import { Alert, Check } from './Icons';
import { CompactMap, LabeledMap, StatusIcon, type MuscleLabel } from './WeekMap';

interface Props {
  plan: Plan;
  volume: Record<MuscleId, MuscleVolume>;
  /** Músculo elegido (vive en la app para que "Ver en el mapa" lo traiga desde Ejercicios). */
  muscle: MuscleId | null;
  onMuscle: (id: MuscleId) => void;
  variant: 'desktop' | 'phone';
}

/** A partir de este ancho caben las etiquetas con sus líneas; por debajo, el dibujo solo y un selector. */
const LABELED_MIN = 940;

// Qué cuenta el mapa se recuerda entre visitas; por defecto, lo hecho (como el número de la Semana).
const MODE_KEY = 'volumenplan:mapa-cuenta:v1';
function loadMode(): MapMode {
  try {
    return localStorage.getItem(MODE_KEY) === 'plan' ? 'plan' : 'hecho';
  } catch {
    return 'hecho';
  }
}
function saveMode(m: MapMode) {
  try {
    localStorage.setItem(MODE_KEY, m);
  } catch {
    // En memoria.
  }
}

/** Pestaña Mapa: el cuerpo pintado por la meta cubierta, de qué sale cada músculo y lo que más falta. */
export default function MapPage({ plan, volume, muscle, onMuscle, variant }: Props) {
  const { t, lang, muscle: mName } = useI18n();
  const { muscles } = useCore();
  const openFicha = useFicha();
  const [sessionRaw, setSession] = useState<number | null>(null);
  const [hovered, setHovered] = useState<MuscleId | null>(null);
  const [mode, setModeRaw] = useState<MapMode>(loadMode);
  const setMode = (m: MapMode) => {
    setModeRaw(m);
    saveMode(m);
  };
  const cardRef = useRef<HTMLElement>(null);
  const width = useElementWidth(cardRef);
  const labeled = variant === 'desktop' && width >= LABELED_MIN;

  const session = sessionRaw != null && sessionRaw < plan.sessions.length ? sessionRaw : null;
  const ids = useMemo(() => muscles.map((m) => m.id), [muscles]);
  const visible = useMemo(() => new Set(ids), [ids]);
  const rows = useMemo(() => mapRows(volume, ids, session, mode), [volume, ids, session, mode]);
  const fills = useMemo(() => mapFills(rows, ids, mode === 'hecho'), [rows, ids, mode]);
  const selected = muscle && visible.has(muscle) ? muscle : defaultMuscle(volume, ids, mode);
  const code = session != null ? sessionCode(session) : '';

  const labelOf = (id: MuscleId): MuscleLabel => {
    const r = rows[id];
    const m = r.muscle;
    const value = `${fmt(r.total)}${m.min != null ? ` ${targetLabel(m)}` : ''}`;
    if (session == null) {
      // Con lo hecho, el estado es el de la Semana: si lo que falta ya está en plan o ni con el plan llega.
      const st = mode === 'hecho' ? weekStatus(volume[id], lang) : statusOf(m, r.total, lang);
      return { id, name: mName(id), value, status: st.label, kind: st.kind, color: fills.muscle[id]! };
    }
    const p = coverPct(r.total, m.min);
    return { id, name: mName(id), value, status: p == null ? t.noTarget : `${p} %`, kind: 'pct', color: fills.muscle[id]! };
  };
  const labels = ids.map(labelOf);

  // Texto al pasar el cursor por una región: el músculo que la pinta.
  const titles = useMemo(() => {
    const out: Record<BodyView, Partial<Record<BodyRegion, string>>> = { front: {}, back: {} };
    for (const view of ['front', 'back'] as BodyView[]) {
      for (const region of Object.keys(REGION_MUSCLES[view]) as BodyRegion[]) {
        const owner = regionOwner(view, region, visible, (id) => rows[id].muscle);
        if (!owner) continue;
        const r = rows[owner];
        out[view][region] = `${mName(owner)}: ${fmt(r.total)}${r.muscle.min != null ? ` ${targetLabel(r.muscle)}` : ''}`;
      }
    }
    return out;
  }, [rows, visible, mName]);

  // Tocar una región elige su músculo; tocarla otra vez pasa al siguiente que la comparte (hombros, oblicuos).
  const pick = (view: BodyView, region: BodyRegion) => {
    const c = regionCandidates(view, region, visible);
    if (c.length === 0) return;
    const i = c.indexOf(selected);
    onMuscle(i >= 0 ? c[(i + 1) % c.length] : c[0]);
  };

  const chips = (
    <div className="mapchips" role="group" aria-label={t.mapSessions}>
      <button type="button" className="mapchip mapchip--all" aria-pressed={session == null} onClick={() => setSession(null)}>
        {t.mapWholeWeek}
      </button>
      {plan.sessions.map((s, i) => {
        const c = sessionColor(i);
        return (
          <button
            key={s.id}
            type="button"
            className="mapchip"
            aria-pressed={session === i}
            aria-label={t.mapOnlySession(sessionCode(i), s.name)}
            onClick={() => setSession(session === i ? null : i)}
          >
            <span className="chip" style={{ background: c.fill, color: c.ink }}>{sessionCode(i)}</span>
            <span className="mapchip__name">{s.name}</span>
            {s.done && <Check size={13} className="tab__done" />}
          </button>
        );
      })}
    </div>
  );

  // Arriba del dibujo: qué cuenta el mapa y, en una línea, cuántas metas cubre.
  const met = metCount(rows, ids);
  const note =
    session != null
      ? mode === 'hecho' && !plan.sessions[session].done
        ? t.mapSessionPending(code)
        : null
      : mode === 'hecho'
        ? plan.sessions.some((s) => s.done)
          ? t.mapMetDone(met.met, met.of)
          : t.mapNothingDone
        : t.mapMetPlan(met.met, met.of);
  const modeBar = (
    <div className="mapmode">
      <div className="seg-toggle" role="group" aria-label={t.mapModeLabel}>
        <button type="button" aria-pressed={mode === 'hecho'} onClick={() => setMode('hecho')}>
          {t.mapModeDone}
        </button>
        <button type="button" aria-pressed={mode === 'plan'} onClick={() => setMode('plan')}>
          {t.mapModePlan}
        </button>
      </div>
      {note && (
        <p className="mapmode__note" role="status">
          {note}
        </p>
      )}
    </div>
  );

  const legend = (
    <div className="maplegend">
      <span className="maplegend__title">{session == null ? (mode === 'hecho' ? t.legendCoveredDone : t.legendCoveredPlan) : t.legendCoveredBy(code)}</span>
      {COVER_STEPS.map((c, i) => (
        <span key={c} className="legend__item">
          <i className="legend__swatch" style={{ background: c }} />
          {[t.legendStep0, t.legendStep1, t.legendStep2, t.legendStep3][i]}
        </span>
      ))}
      {mode === 'hecho' && (
        <span className="legend__item"><i className="legend__swatch legend__swatch--onlyplan" />{t.legendOnlyPlan}</span>
      )}
      <span className="legend__item"><i className="legend__swatch" style={{ background: NO_TARGET_FILL }} />{t.legendNoTarget}</span>
      <span className="legend__item"><i className="legend__swatch legend__swatch--off" />{t.legendNone}</span>
    </div>
  );

  const mapProps = { fills, selected, hovered, onPick: pick, titles };
  const panel = (
    <MusclePanel
      row={rows[selected]}
      mv={volume[selected]}
      session={session}
      mode={mode}
      plan={plan}
      pickable={!labeled}
      ids={ids}
      onMuscle={onMuscle}
      onOpen={(id) => openFicha(id)}
    />
  );
  const missing = <Missing volume={volume} ids={ids} selected={selected} session={session} mode={mode} onMuscle={onMuscle} />;

  if (variant === 'phone') {
    return (
      <div className="phone__page mappage--phone">
        <h2 className="sr-only">{t.mapTitle}</h2>
        {chips}
        <section className="mapcard" ref={cardRef} aria-label={t.mapTitle}>
          {modeBar}
          <CompactMap {...mapProps} />
          {legend}
        </section>
        {panel}
        {missing}
      </div>
    );
  }

  return (
    <main className="mappage">
      <div className="mappage__head">
        <div className="mappage__intro">
          <h2>{t.mapTitle}</h2>
          <p>{session == null ? t.mapIntro : t.mapIntroSession(code, plan.sessions[session].name)}</p>
        </div>
        {chips}
      </div>
      {/* A la derecha del mapa: el músculo elegido y, debajo, lo que falta trabajar. */}
      <div className="mappage__main">
        <section className={`mapcard${labeled ? '' : ' mapcard--compact'}`} ref={cardRef} aria-label={t.mapTitle}>
          {modeBar}
          {labeled ? (
            <LabeledMap {...mapProps} labels={labels} onHover={setHovered} onSelect={onMuscle} />
          ) : (
            <CompactMap {...mapProps} />
          )}
          {legend}
        </section>
        <div className="mappage__side">
          {panel}
          {missing}
        </div>
      </div>
    </main>
  );
}

function MusclePanel({ row, mv, session, mode, plan, pickable, ids, onMuscle, onOpen }: {
  row: MapRow;
  mv: MuscleVolume;
  session: number | null;
  mode: MapMode;
  plan: Plan;
  pickable: boolean;
  ids: MuscleId[];
  onMuscle: (id: MuscleId) => void;
  onOpen: (exerciseId: string) => void;
}) {
  const { t, lang, muscle: mName, group } = useI18n();
  const { muscles } = useCore();
  const selectId = useId();
  const m = row.muscle;
  const id = m.id;
  const st = mode === 'hecho' ? weekStatus(mv, lang) : statusOf(m, row.total, lang);
  const pct = coverPct(row.total, m.min);
  // La barra es la de la Semana: lo hecho sólido primero y lo que sigue en plan, rayado.
  const ordered = [...row.all].sort((a, b) => Number(b.done) - Number(a.done) || a.sessionIndex - b.sessionIndex);
  const allTotal = row.all.reduce((a, p) => a + p.value, 0);
  const scale = Math.max(1, allTotal, m.max ?? 0, m.min ?? 0) * 1.15;
  const w = (v: number) => `${(v / scale) * 100}%`;
  const counts = mv.freq.sessions.filter((s) => s.state === 'cuenta');
  const codesOf = (list: typeof counts) => list.map((s) => sessionCode(s.index)).join(', ');
  const freqText =
    mode === 'hecho'
      ? t.freqSummaryDone(mv.freq.countDone, m.freq, codesOf(counts.filter((s) => s.done)), codesOf(counts.filter((s) => !s.done)))
      : t.freqSummary(mv.freq.count, m.freq, codesOf(counts));
  // "Todo sale de S1" mira lo hecho y lo programado: si S3 suma en plan, no todo sale de S1.
  const fromSessions = [...new Set(row.all.map((p) => p.sessionIndex))];
  const code = session != null ? sessionCode(session) : '';

  return (
    <section className="mpanel" aria-label={mName(id)}>
      <div className="mpanel__head">
        {pickable ? (
          <>
            <label className="sr-only" htmlFor={selectId}>{t.mapMuscle}</label>
            <select id={selectId} className="mpanel__select" value={id} onChange={(e) => onMuscle(e.target.value as MuscleId)}>
              {GROUPS.map((g) => (
                <optgroup key={g} label={group(g)}>
                  {muscles.filter((x) => x.group === g && ids.includes(x.id)).map((x) => (
                    <option key={x.id} value={x.id}>{mName(x.id)}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </>
        ) : (
          <h2>{mName(id)}</h2>
        )}
        <p className="mpanel__num">
          {session != null && <span className="mpanel__from">{t.mapSessionAdds(code)}</span>}
          <strong>{fmt(row.total)}</strong>
          {m.min != null && <span className="mpanel__target"> {targetLabel(m)}</span>}
        </p>
        <p className="mpanel__status">
          {session == null ? (
            <>
              <StatusIcon kind={st.kind} /> {st.label}
            </>
          ) : (
            pct == null ? t.noTarget : t.mapPct(pct)
          )}
        </p>
      </div>

      <div className="mpanel__bar mrow__bar" aria-hidden="true">
        {m.min != null && m.max != null && <span className="mrow__band" style={{ left: w(m.min), width: w(m.max - m.min) }} />}
        <span className="mrow__fill">
          {ordered.map((p) => (
            <span
              key={`${p.uid}-${id}`}
              className={p.done ? 'seg' : 'seg seg--plan'}
              style={{ width: w(p.value), backgroundColor: sessionColor(p.sessionIndex).fill }}
            />
          ))}
        </span>
        {m.min != null && <span className="mrow__min" style={{ left: w(m.min) }} />}
      </div>

      <p className="mpanel__freq">{freqText}</p>

      <h3 className="mpanel__sub">{t.mapSources}</h3>
      <Sources
        muscle={id}
        parts={ordered}
        markPlan
        onOpen={onOpen}
        empty={session != null ? t.mapNoneFromSession(code, mName(id)) : undefined}
      />
      {session == null && fromSessions.length === 1 && (
        <p className="mpanel__hint">{t.mapAllFrom(sessionCode(fromSessions[0]), plan.sessions[fromSessions[0]].name)}</p>
      )}
      {pickable && <p className="mpanel__hint">{t.mapPickHint}</p>}
    </section>
  );
}

function Missing({ volume, ids, selected, session, mode, onMuscle }: {
  volume: Record<MuscleId, MuscleVolume>;
  ids: MuscleId[];
  selected: MuscleId;
  session: number | null;
  mode: MapMode;
  onMuscle: (id: MuscleId) => void;
}) {
  const { t, lang, muscle: mName } = useI18n();
  const list = mostMissing(volume, ids, 5, mode);
  return (
    <section className="missing" aria-label={t.mapNeedsWork}>
      <div className="missing__head">
        <h2>
          <Alert size={17} className="ico-falta" /> {t.mapNeedsWork}
        </h2>
        {session != null && <p className="missing__note">{t.mapMissingWeek}</p>}
      </div>
      {list.length === 0 ? (
        <p className="missing__note">{mode === 'hecho' ? t.mapAllMetDone : t.mapAllMet}</p>
      ) : (
        <ol>
          {list.map((r) => (
            <li key={r.id}>
              <button type="button" aria-pressed={r.id === selected} onClick={() => onMuscle(r.id)}>
                <span>{mName(r.id)}</span>
                <span className="missing__gap">
                  <StatusIcon kind={r.kind} />{' '}
                  {mode === 'hecho' ? weekStatus(volume[r.id], lang).label : statusOf(volume[r.id].muscle, volume[r.id].total, lang).label}
                </span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
