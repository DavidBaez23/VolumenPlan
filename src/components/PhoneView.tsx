import { useEffect, useRef, useState, type CSSProperties, type Dispatch } from 'react';
import { EXERCISE_BY_ID } from '../data/exercises';
import { MUSCLES, MUSCLE_BY_ID, type MuscleId } from '../data/muscles';
import { sessionColor } from '../lib/colors';
import { MAX_SESSIONS, sessionCode, type PlanAction } from '../lib/plan';
import type { Plan } from '../lib/types';
import { barScale, creditText, fmt, sessionSets, statusOf, urgency, type MuscleVolume } from '../lib/volume';
import { AddExercise } from './AddExercise';
import { useBottomSheet, type SheetState } from '../lib/useBottomSheet';
import { ChevronDown, ChevronUp, Minus, Plus, Reset } from './Icons';
import { MuscleRow } from './MuscleRow';
import { TargetEditor } from './TargetEditor';
import { SortToggle, TargetsToolbar, useSortedGroups, type SortMode } from './VolumePanel';

interface Props {
  plan: Plan;
  volume: Record<MuscleId, MuscleVolume>;
  dispatch: Dispatch<PlanAction>;
  onReset: () => void;
}

export function PhoneView({ plan, volume, dispatch, onReset }: Props) {
  const [tab, setTab] = useState(plan.sessions[0].id);
  const [selUid, setSelUid] = useState<string | null>(null);
  const [sheet, setSheetRaw] = useState<SheetState>('peek');
  const [selM, setSelM] = useState<MuscleId | null>(null);
  const [sort, setSort] = useState<SortMode>('grupo');
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(false);
  const [rev, setRev] = useState(0);

  const curIndex = Math.max(0, plan.sessions.findIndex((s) => s.id === tab));
  const cur = plan.sessions[curIndex];
  const color = sessionColor(curIndex);
  const selItem = selUid ? cur.items.find((i) => i.uid === selUid) ?? null : null;
  const scale = barScale(volume);
  const groups = useSortedGroups(volume, sort);
  const total = plan.sessions.reduce((a, s) => a + sessionSets(s), 0);

  const listRef = useRef<HTMLDivElement>(null);
  const addRef = useRef<HTMLDivElement>(null);
  // La hoja subió sola al tocar un ejercicio: al soltar la selección vuelve a bajar.
  const autoRaised = useRef(false);
  const setSheet = (s: SheetState) => {
    autoRaised.current = false;
    setSheetRaw(s);
  };
  const bs = useBottomSheet(sheet, setSheet, !adding);

  const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const selectItem = (uid: string | null) => {
    setSelUid(uid);
    if (uid && sheet === 'hidden') {
      setSheetRaw('peek');
      autoRaised.current = true;
    }
  };

  useEffect(() => {
    if (selUid || !autoRaised.current) return;
    autoRaised.current = false;
    setSheetRaw('hidden');
  }, [selUid]);

  // Que la tarjeta tocada quede a la vista por encima de la hoja, con sus acciones.
  useEffect(() => {
    if (!selUid) return;
    const raf = requestAnimationFrame(() => {
      const list = listRef.current;
      const sheetEl = bs.sheetRef.current;
      const card = list?.querySelector<HTMLElement>(`[data-uid="${selUid}"]`);
      if (!list || !sheetEl || !card) return;
      const safe = parseFloat(getComputedStyle(sheetEl).paddingBottom) || 0;
      const sheetTop = list.getBoundingClientRect().bottom - bs.dims.peek - safe;
      const r = card.getBoundingClientRect();
      const listTop = list.getBoundingClientRect().top;
      const delta = r.bottom > sheetTop - 12 ? Math.min(r.bottom - (sheetTop - 12), r.top - listTop - 8) : 0;
      if (delta > 0) list.scrollBy({ top: delta, behavior: reduceMotion() ? 'auto' : 'smooth' });
    });
    return () => cancelAnimationFrame(raf);
  }, [selUid, bs.dims.peek, bs.sheetRef]);

  // Al abrir el buscador la hoja se aparta y el formulario sube al principio de la lista.
  useEffect(() => {
    if (!adding) return;
    const raf = requestAnimationFrame(() =>
      addRef.current?.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' }),
    );
    return () => cancelAnimationFrame(raf);
  }, [adding]);

  const pickTab = (id: string) => {
    setTab(id);
    setSelUid(null);
    setAdding(false);
  };

  const startAdding = () => {
    setSelUid(null);
    setAdding(true);
  };

  const [followNew, setFollowNew] = useState(false);
  useEffect(() => {
    if (!followNew) return;
    setTab(plan.sessions[plan.sessions.length - 1].id);
    setFollowNew(false);
  }, [followNew, plan.sessions]);

  const addSession = () => {
    if (plan.sessions.length >= MAX_SESSIONS) return;
    dispatch({ type: 'addSession' });
    setSelUid(null);
    setFollowNew(true);
  };

  // Hoja inferior, versión corta: el aporte del ejercicio tocado o lo que más falta.
  let peekTitle: string;
  let peekSub: string;
  let peekRows: MuscleVolume[];
  if (selItem) {
    const ex = EXERCISE_BY_ID[selItem.exerciseId];
    peekTitle = ex.name;
    peekSub = `${selItem.sets} series en ${sessionCode(curIndex)} ${cur.name} · así suma`;
    peekRows = (Object.entries(ex.credits) as [MuscleId, number][])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([id]) => volume[id]);
  } else {
    const withMin = MUSCLES.map((m) => volume[m.id]).filter((r) => r.muscle.min != null);
    const falta = withMin.filter((r) => statusOf(r.muscle, r.total).kind === 'falta');
    peekTitle = 'Lo que más falta';
    peekSub = `${falta.length} de ${withMin.length} metas por debajo`;
    peekRows = MUSCLES.map((m) => volume[m.id])
      .sort((a, b) => urgency(statusOf(b.muscle, b.total)) - urgency(statusOf(a.muscle, a.total)))
      .slice(0, 3);
  }

  return (
    <div
      className="phone"
      style={{ '--sheet-space': adding ? '60dvh' : `${(sheet === 'hidden' ? bs.dims.bar : bs.dims.peek) + 12}px` } as CSSProperties}
    >
      <header className="phone__head">
        <h1>{plan.title}</h1>
        <div className="phone__total">
          <strong>{total}</strong>
          <span>series en la semana</span>
        </div>
      </header>

      <nav className="tabs" aria-label="Sesiones">
        {plan.sessions.map((s, i) => {
          const c = sessionColor(i);
          return (
            <button
              key={s.id}
              type="button"
              className="tab"
              aria-pressed={s.id === cur.id}
              aria-label={`${sessionCode(i)} ${s.name}, ${sessionSets(s)} series`}
              onClick={() => pickTab(s.id)}
            >
              <span className="chip" style={{ background: c.fill, color: c.ink }}>{sessionCode(i)}</span>
              {sessionSets(s)}
            </button>
          );
        })}
        <button type="button" className="tab tab--add" onClick={addSession} disabled={plan.sessions.length >= MAX_SESSIONS} aria-label="Añadir una sesión">
          <Plus size={16} />
        </button>
      </nav>

      <div className="phone__list" ref={listRef}>
        <div className="phone__title">
          <input
            className="col__name phone__name"
            value={cur.name}
            onChange={(e) => dispatch({ type: 'renameSession', sessionId: cur.id, name: e.target.value })}
            aria-label={`Nombre de la ${sessionCode(curIndex)}`}
          />
          <p>
            {cur.day} · {sessionSets(cur)} series · toca un ejercicio para ver qué aporta
          </p>
        </div>

        {cur.items.map((item) => {
          const ex = EXERCISE_BY_ID[item.exerciseId];
          const selected = selItem?.uid === item.uid;
          return (
            <div key={item.uid} data-uid={item.uid} className={`pcard${selected ? ' is-selected' : ''}`} style={selected ? { borderColor: color.fill, boxShadow: `0 0 0 1px ${color.fill}` } : undefined}>
              <div className="pcard__main">
                <button type="button" className="pcard__info" aria-expanded={selected} onClick={() => selectItem(selected ? null : item.uid)}>
                  <span className="pcard__name">{ex.name}</span>
                  <span className="pcard__credits">
                    {creditText(ex.id)}
                    {ex.status === 'estimado' && <span className="est"> · estimado</span>}
                  </span>
                </button>
                <div className="hstep">
                  <button type="button" onClick={() => dispatch({ type: 'setSets', uid: item.uid, delta: -1 })} aria-label="Quitar una serie"><Minus /></button>
                  <span className="hstep__n">{item.sets}</span>
                  <button type="button" onClick={() => dispatch({ type: 'setSets', uid: item.uid, delta: 1 })} aria-label="Sumar una serie"><Plus /></button>
                </div>
              </div>
              {selected && (
                <div className="pcard__actions">
                  <span>Mover a</span>
                  {plan.sessions.map((s, i) =>
                    s.id === cur.id ? null : (
                      <button
                        key={s.id}
                        type="button"
                        className="move-btn"
                        style={{ background: sessionColor(i).fill, color: sessionColor(i).ink }}
                        aria-label={`Mover a ${sessionCode(i)} ${s.name}`}
                        onClick={() => {
                          dispatch({ type: 'move', uid: item.uid, toSessionId: s.id });
                          setSelUid(null);
                        }}
                      >
                        {sessionCode(i)}
                      </button>
                    ),
                  )}
                  <button
                    type="button"
                    className="ghost-btn"
                    onClick={() => {
                      dispatch({ type: 'remove', uid: item.uid });
                      setSelUid(null);
                    }}
                  >
                    Quitar
                  </button>
                </div>
              )}
              {selected && (
                <div className="pcard__actions pcard__actions--dup">
                  <span>Duplicar en</span>
                  {plan.sessions.map((s, i) => (
                    <button
                      key={s.id}
                      type="button"
                      className="move-btn"
                      style={{ background: sessionColor(i).fill, color: sessionColor(i).ink }}
                      aria-label={`Duplicar en ${sessionCode(i)} ${s.name}`}
                      onClick={() => dispatch({ type: 'duplicate', uid: item.uid, toSessionId: s.id })}
                    >
                      {sessionCode(i)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {cur.items.length === 0 && !adding && (
          <div className="col__empty">Sesión vacía. Mueve ejercicios desde otra sesión o añade uno.</div>
        )}

        {adding ? (
          <div className="phone__addwrap" ref={addRef}>
            <AddExercise
              onAdd={(exerciseId) => {
                dispatch({ type: 'add', sessionId: cur.id, exerciseId, sets: 3 });
                setAdding(false);
              }}
              onClose={() => setAdding(false)}
            />
          </div>
        ) : (
          <button type="button" className="col__add phone__add" onClick={startAdding}>
            <Plus /> Añadir ejercicio
          </button>
        )}

        <button type="button" className="ghost-btn phone__reset" onClick={onReset}>
          <Reset size={13} /> Restablecer ejemplo
        </button>
      </div>

      <section
        ref={bs.sheetRef}
        className={`sheet sheet--${adding ? 'away' : sheet}${bs.dragging ? ' is-dragging' : ''}`}
        style={{ '--peek-v': `${bs.dims.peek}px`, '--bar-v': `${bs.dims.bar}px` } as CSSProperties}
        aria-label="Volumen por músculo"
        inert={adding || undefined}
        onPointerDown={bs.onPointerDown}
        onClickCapture={bs.onClickCapture}
      >
        {bs.view === 'peek' ? (
          <div key="peek" className="sheet__view">
            <div className="sheet__grab" ref={bs.grabRef}>
              <div className="sheet__handle" aria-hidden="true" onClick={() => setSheet(sheet === 'hidden' ? 'peek' : 'full')}>
                <span />
              </div>
              <div className="sheet__bar" ref={bs.barRef}>
                <button type="button" className="sheet__title" onClick={() => setSheet(sheet === 'hidden' ? 'peek' : 'full')}>
                  <strong>{peekTitle}</strong>
                  <span>{peekSub}</span>
                </button>
                <button
                  type="button"
                  className="icon-btn icon-btn--soft"
                  aria-expanded={sheet !== 'hidden'}
                  aria-label={sheet === 'hidden' ? 'Mostrar el volumen' : 'Ocultar el volumen'}
                  onClick={() => setSheet(sheet === 'hidden' ? 'peek' : 'hidden')}
                >
                  {sheet === 'hidden' ? <ChevronUp size={16} strokeWidth={2.4} /> : <ChevronDown size={16} strokeWidth={2.4} />}
                </button>
              </div>
            </div>
            <div className="sheet__peek" ref={bs.peekRef}>
              <div className="sheet__rows">
                {peekRows.map((mv) => {
                  const credit = selItem ? EXERCISE_BY_ID[selItem.exerciseId].credits[mv.muscle.id] : undefined;
                  return (
                    <MuscleRow
                      key={mv.muscle.id}
                      as="button"
                      mv={mv}
                      scale={scale}
                      highlight={selItem && credit != null ? { focusUid: selItem.uid, note: `+${fmt(selItem.sets * credit)} de este` } : {}}
                      onClick={() => {
                        setSheet('full');
                        setSelM(mv.muscle.id);
                      }}
                    />
                  );
                })}
              </div>
              <button type="button" className="sheet__more" onClick={() => setSheet('full')}>
                Ver los {MUSCLES.length} músculos
              </button>
            </div>
          </div>
        ) : (
          <div key="full" className="sheet__view sheet__view--full">
            <div className="sheet__grab" ref={bs.grabRef}>
              <div className="sheet__handle" aria-hidden="true" onClick={() => setSheet('peek')}>
                <span />
              </div>
              <div className="sheet__fullhead">
                <h2>Volumen por músculo</h2>
                <button type="button" className="icon-btn icon-btn--soft" onClick={() => setSheet('peek')} aria-label="Bajar el volumen">
                  <ChevronDown size={16} strokeWidth={2.4} />
                </button>
              </div>
            </div>
            <div className="sheet__tools">
              <SortToggle sort={sort} onChange={setSort} />
              {!editing && <span>Toca un músculo para ver de dónde sale</span>}
            </div>
            <div className="sheet__targets">
              <TargetsToolbar
                editing={editing}
                setEditing={(v) => {
                  setEditing(v);
                  setSelM(null);
                }}
                volume={volume}
                dispatch={dispatch}
                onReset={() => setRev((r) => r + 1)}
              />
            </div>
            <div className="sheet__scroll">
              {groups.map((g) => (
                <section key={g.name} className="mgroup">
                  <h3 className="mgroup__head">
                    <span>{g.name}</span>
                    {g.total != null && <span className="mgroup__total">{fmt(g.total)} series</span>}
                  </h3>
                  {g.rows.map((mv) => {
                    const open = !editing && selM === mv.muscle.id;
                    if (editing) {
                      return (
                        <MuscleRow
                          key={mv.muscle.id}
                          mv={mv}
                          scale={scale}
                          editor={
                            <TargetEditor
                              key={`${mv.muscle.id}-${rev}`}
                              muscle={mv.muscle}
                              onChange={(target) => dispatch({ type: 'setTarget', muscle: mv.muscle.id, target })}
                            />
                          }
                        />
                      );
                    }
                    return (
                      <div key={mv.muscle.id}>
                        <MuscleRow
                          as="button"
                          mv={mv}
                          scale={scale}
                          expanded={open}
                          highlight={{ active: open }}
                          onClick={() => setSelM(open ? null : mv.muscle.id)}
                        />
                        {open && <Sources mv={mv} />}
                      </div>
                    );
                  })}
                </section>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function Sources({ mv }: { mv: MuscleVolume }) {
  if (mv.parts.length === 0) {
    return <div className="sources"><p>Ningún ejercicio de la semana suma a {MUSCLE_BY_ID[mv.muscle.id].name}.</p></div>;
  }
  return (
    <div className="sources">
      {mv.parts.map((p) => {
        const c = sessionColor(p.sessionIndex);
        return (
          <div key={`${p.uid}-${mv.muscle.id}`} className="sources__row">
            <span className="chip" style={{ background: c.fill, color: c.ink }}>{sessionCode(p.sessionIndex)}</span>
            <span className="sources__name">{p.exerciseName}</span>
            <span className="sources__calc">{p.credit < 1 ? `${p.sets} × ${Math.round(p.credit * 100)}%` : `${p.sets} series`}</span>
            <span className="sources__val">+{fmt(p.value)}</span>
          </div>
        );
      })}
    </div>
  );
}
