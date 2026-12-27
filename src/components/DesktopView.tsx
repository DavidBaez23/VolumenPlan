import { useEffect, useState, type Dispatch, type DragEvent, type KeyboardEvent, type ReactNode } from 'react';
import { EXERCISE_BY_ID } from '../data/exercises';
import { MUSCLE_BY_ID, type MuscleId } from '../data/muscles';
import { sessionColor } from '../lib/colors';
import { useCore } from '../lib/CoreContext';
import { contribution, type Hover } from '../lib/hover';
import { MAX_SESSIONS, sessionCode, type PlanAction } from '../lib/plan';
import type { Plan, PlanItem, Session } from '../lib/types';
import { creditText, fmt, sessionSets, type MuscleVolume } from '../lib/volume';
import { AddExercise } from './AddExercise';
import { useI18n } from '../i18n/I18n';
import type { Lang } from '../i18n/strings';
import { ChevronDown, ChevronUp, Clipboard, Close, Copy, Info, Minus, Plus, Reset, Trash } from './Icons';
import { AlsoIn } from './AlsoIn';
import { useFicha } from './FichaContext';
import { useImportLyfta } from './ImportLyfta';
import { useRemoveSession } from './RemoveSession';
import { LangToggle } from './LangToggle';
import { ViewNav } from './ViewNav';
import { VolumePanel } from './VolumePanel';
import type { View } from '../lib/view';

interface Props {
  plan: Plan;
  volume: Record<MuscleId, MuscleVolume>;
  dispatch: Dispatch<PlanAction>;
  onReset: () => void;
  onLang: (l: Lang) => void;
  view: View;
  /** Pestaña Mapa o Ejercicios; con null se ve la Semana. */
  page: ReactNode;
}

type Over = { sessionId: string; beforeUid: string | null } | null;

export function DesktopView({ plan, volume, dispatch, onReset, onLang, view, page }: Props) {
  const { t } = useI18n();
  const [hover, setHover] = useState<Hover>(null);
  const [dragUid, setDragUid] = useState<string | null>(null);
  const [over, setOver] = useState<Over>(null);
  const [adding, setAdding] = useState<string | null>(null);

  const n = plan.sessions.length;
  const last = plan.sessions[n - 1];
  const removal = useRemoveSession(plan, dispatch);
  const importer = useImportLyfta(plan, dispatch);
  const total = plan.sessions.reduce((a, s) => a + sessionSets(s), 0);

  // Cada pestaña empieza arriba. (scrollTo devuelve una promesa en los navegadores nuevos: no se devuelve al efecto.)
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  const endDrag = () => {
    setDragUid(null);
    setOver(null);
    setHover(null);
  };

  const drop = (e: DragEvent) => {
    e.preventDefault();
    const uid = dragUid ?? e.dataTransfer.getData('text/plain');
    // Ctrl (Windows/Linux) u Option/Alt (Mac) al soltar: duplica en lugar de mover.
    const copy = e.ctrlKey || e.altKey;
    if (uid && over) {
      dispatch(
        copy
          ? { type: 'duplicate', uid, toSessionId: over.sessionId, beforeUid: over.beforeUid }
          : { type: 'move', uid, toSessionId: over.sessionId, beforeUid: over.beforeUid },
      );
    }
    endDrag();
  };

  const targets = plan.sessions.map((s, i) => ({ id: s.id, code: sessionCode(i), name: s.name, ...sessionColor(i) }));

  return (
    <div className="app">
      <header className="shell">
        <div className="shell__title">
          <span className="brand">VolumenPlan</span>
          <h1>{plan.title}</h1>
        </div>
        {view === 'semana' && (
        <div className="shell__count">
          <span>{t.sessions}</span>
          <button
            type="button"
            className="shell-btn"
            onClick={() => removal.ask(last.id)}
            disabled={!removal.canRemove}
            aria-label={t.removeLastSession}
            title={removal.canRemove ? t.removeLastSession : t.lastSessionStays}
          >
            <Minus />
          </button>
          <span className="shell__n">{n}</span>
          <button
            type="button"
            className="shell-btn"
            onClick={() => dispatch({ type: 'addSession', name: t.newSessionName(n + 1), day: t.newSessionDay })}
            disabled={n >= MAX_SESSIONS}
            aria-label={t.addSession}
          >
            <Plus />
          </button>
        </div>
        )}
        <span className="shell__total">{t.setsInWeek(total)}</span>
        <button type="button" className="shell-link" onClick={importer.open}>
          <Clipboard size={13} /> {t.importLyfta}
        </button>
        <button type="button" className="shell-link" onClick={onReset}>
          <Reset size={13} /> {t.resetExample}
        </button>
        <LangToggle onChange={onLang} />
        <ViewNav view={view} variant="shell" />
      </header>

      <main className="board" hidden={view !== 'semana'}>
        <section className="sessions" aria-label={t.sessions}>
          <div className="sessions__head">
            <h2>{t.sessions}</h2>
            <p>{t.sessionsHint}</p>
          </div>
          <div className="sessions__row">
            {plan.sessions.map((s, i) => (
              <SessionColumn
                key={s.id}
                session={s}
                index={i}
                plan={plan}
                targets={targets}
                onRemove={removal.canRemove ? () => removal.ask(s.id) : undefined}
                hover={hover}
                setHover={setHover}
                dragUid={dragUid}
                over={over}
                adding={adding === s.id}
                onAddToggle={(open) => setAdding(open ? s.id : null)}
                dispatch={dispatch}
                onDragStart={(uid) => {
                  setDragUid(uid);
                  setHover({ kind: 'exercise', uid });
                }}
                onDragEnd={endDrag}
                setOver={setOver}
                onDrop={drop}
              />
            ))}
          </div>
        </section>
        <VolumePanel plan={plan} volume={volume} hover={hover} setHover={setHover} dragging={!!dragUid} dispatch={dispatch} />
      </main>
      {page}
      {removal.dialog}
      {importer.dialog}
    </div>
  );
}

type DupTarget = { id: string; code: string; name: string; fill: string; ink: string };

interface ColumnProps {
  session: Session;
  index: number;
  plan: Plan;
  targets: DupTarget[];
  onRemove?: () => void;
  hover: Hover;
  setHover: (h: Hover) => void;
  dragUid: string | null;
  over: Over;
  adding: boolean;
  onAddToggle: (open: boolean) => void;
  dispatch: Dispatch<PlanAction>;
  onDragStart: (uid: string) => void;
  onDragEnd: () => void;
  setOver: (o: Over) => void;
  onDrop: (e: DragEvent) => void;
}

function SessionColumn(props: ColumnProps) {
  const { session: s, index, plan, targets, onRemove, hover, setHover, dragUid, over, adding, onAddToggle, dispatch, setOver, onDrop } = props;
  const { t, muscle: muscleLabel } = useI18n();
  const { mode } = useCore();
  const color = sessionColor(index);
  const isOver = over?.sessionId === s.id;
  const muscle = hover?.kind === 'muscle' ? MUSCLE_BY_ID[hover.id] : null;
  const fromThis = muscle
    ? s.items.reduce((a, it) => a + (contribution(plan.sessions, it.uid, muscle.id, mode) ?? 0), 0)
    : 0;

  const moveBy = (item: PlanItem, step: number) => {
    const target = plan.sessions[index + step];
    if (target) dispatch({ type: 'move', uid: item.uid, toSessionId: target.id });
  };

  return (
    <div
      className={`col${isOver ? ' is-over' : ''}`}
      style={isOver ? { background: color.lane, outlineColor: color.fill } : undefined}
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = e.ctrlKey || e.altKey ? 'copy' : 'move';
        if (!isOver || over?.beforeUid !== null) setOver({ sessionId: s.id, beforeUid: null });
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(null);
      }}
      onDrop={onDrop}
    >
      <div className="col__head">
        <span className="chip" style={{ background: color.fill, color: color.ink }}>{sessionCode(index)}</span>
        <div className="col__titles">
          <input
            className="col__name"
            value={s.name}
            onChange={(e) => dispatch({ type: 'renameSession', sessionId: s.id, name: e.target.value })}
            aria-label={t.sessionName(sessionCode(index))}
          />
          <div className="col__sub">
            <input
              className="col__day"
              value={s.day}
              onChange={(e) => dispatch({ type: 'renameSession', sessionId: s.id, day: e.target.value })}
              aria-label={t.sessionDay(sessionCode(index))}
              style={{ width: `${Math.max(3, s.day.length) * 0.56 + 0.4}em` }}
            />
            {muscle ? (
              <span className={fromThis > 0 ? 'col__from is-on' : 'col__from'}>
                · {t.toMuscle(fromThis > 0 ? `+${fmt(fromThis)}` : '0', muscleLabel(muscle.id))}
              </span>
            ) : (
              <span>· {t.nSets(sessionSets(s))}</span>
            )}
          </div>
        </div>
        {onRemove && (
          <button type="button" className="icon-btn col__del" onClick={onRemove} aria-label={t.deleteSession(sessionCode(index))} title={t.deleteSession(sessionCode(index))}>
            <Trash size={15} />
          </button>
        )}
      </div>

      {s.items.map((item) => (
        <ExerciseCard
          key={item.uid}
          item={item}
          color={color.fill}
          plan={plan}
          targets={targets}
          hover={hover}
          dragging={dragUid === item.uid}
          dropBefore={isOver && over?.beforeUid === item.uid && dragUid !== item.uid}
          onHover={(on) => !dragUid && setHover(on ? { kind: 'exercise', uid: item.uid } : null)}
          onDragStart={() => props.onDragStart(item.uid)}
          onDragEnd={props.onDragEnd}
          onDragOverCard={() => {
            if (!isOver || over?.beforeUid !== item.uid) setOver({ sessionId: s.id, beforeUid: item.uid });
          }}
          onSets={(d) => dispatch({ type: 'setSets', uid: item.uid, delta: d })}
          onDuplicate={(toSessionId) => dispatch({ type: 'duplicate', uid: item.uid, toSessionId })}
          onRemove={() => {
            dispatch({ type: 'remove', uid: item.uid });
            setHover(null);
          }}
          onMoveBy={(step) => moveBy(item, step)}
        />
      ))}
      {isOver && over?.beforeUid === null && dragUid && <div className="drop-line" style={{ background: color.fill }} />}

      {s.items.length === 0 && !adding && <div className="col__empty">{t.dropHere}</div>}

      {adding ? (
        <AddExercise
          onAdd={(exerciseId) => {
            dispatch({ type: 'add', sessionId: s.id, exerciseId, sets: 3 });
            onAddToggle(false);
          }}
          onClose={() => onAddToggle(false)}
        />
      ) : (
        <button type="button" className="col__add" onClick={() => onAddToggle(true)}>
          <Plus /> {t.addExercise}
        </button>
      )}
    </div>
  );
}

interface CardProps {
  item: PlanItem;
  color: string;
  plan: Plan;
  targets: DupTarget[];
  hover: Hover;
  dragging: boolean;
  dropBefore: boolean;
  onHover: (on: boolean) => void;
  onDragStart: () => void;
  onDragEnd: () => void;
  onDragOverCard: () => void;
  onSets: (delta: number) => void;
  onDuplicate: (toSessionId: string) => void;
  onRemove: () => void;
  onMoveBy: (step: number) => void;
}

function ExerciseCard(p: CardProps) {
  const { t, lang, ex: exLabel, short } = useI18n();
  const { mode, credits } = useCore();
  const openFicha = useFicha();
  const [dupOpen, setDupOpen] = useState(false);
  const ex = EXERCISE_BY_ID[p.item.exerciseId];
  const muscle = p.hover?.kind === 'muscle' ? MUSCLE_BY_ID[p.hover.id] : null;
  const value = muscle ? contribution(p.plan.sessions, p.item.uid, muscle.id, mode) : null;
  const credit = muscle ? credits(ex)[muscle.id] : undefined;
  const isHovered = p.hover?.kind === 'exercise' && p.hover.uid === p.item.uid;
  const isPart = p.hover?.kind === 'muscle' && p.hover.uid === p.item.uid;

  const cls = ['card', p.dragging && 'is-dragging', muscle && value == null && 'is-dim', isHovered && 'is-hovered']
    .filter(Boolean)
    .join(' ');

  const onKeyDown = (e: KeyboardEvent) => {
    if (!e.altKey) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); p.onMoveBy(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); p.onMoveBy(1); }
  };

  return (
    <>
      {p.dropBefore && <div className="drop-line" style={{ background: p.color }} />}
      <div
        className={cls}
        style={
          value != null
            ? { borderColor: p.color, boxShadow: isPart ? `0 0 0 2px ${p.color}` : undefined }
            : undefined
        }
        draggable
        tabIndex={0}
        aria-label={t.cardLabel(exLabel(ex), p.item.sets)}
        onKeyDown={onKeyDown}
        onDragStart={(e) => {
          e.dataTransfer.setData('text/plain', p.item.uid);
          e.dataTransfer.effectAllowed = 'copyMove';
          p.onDragStart();
        }}
        onDragEnd={p.onDragEnd}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
          e.dataTransfer.dropEffect = e.ctrlKey || e.altKey ? 'copy' : 'move';
          p.onDragOverCard();
        }}
        onMouseEnter={() => p.onHover(true)}
        onMouseLeave={() => p.onHover(false)}
      >
        <div className="card__body">
          <div className="card__name" lang={lang}>{exLabel(ex)}</div>
          {muscle && value != null && credit != null ? (
            <div className="card__credits is-on">
              {short(muscle.id)} +{fmt(value)}
              {credit < 1 && ` (${p.item.sets} × ${Math.round(credit * 100)}%)`}
            </div>
          ) : (
            <div className="card__credits">
              {creditText(ex.id, lang, mode)}
              {ex.status === 'estimado' && <span className="est"> · {t.estimated}</span>}
            </div>
          )}
          <AlsoIn plan={p.plan} item={p.item} />
        </div>
        <button
          type="button"
          className="card__info"
          onClick={() => openFicha(ex.id)}
          aria-label={t.seeFichaOf(exLabel(ex))}
          title={t.seeFicha}
        >
          <Info size={12} />
        </button>
        <button
          type="button"
          className="card__dup"
          onClick={() => setDupOpen((v) => !v)}
          aria-expanded={dupOpen}
          aria-label={t.duplicateName(exLabel(ex))}
          title={t.duplicateTitle}
        >
          <Copy size={11} />
        </button>
        <button type="button" className="card__remove" onClick={p.onRemove} aria-label={t.removeName(exLabel(ex))}>
          <Close size={12} />
        </button>
        <div className="vstep">
          <button type="button" onClick={() => p.onSets(1)} aria-label={t.addSet}><ChevronUp size={12} strokeWidth={2.4} /></button>
          <span className="vstep__n">{p.item.sets}</span>
          <button type="button" onClick={() => p.onSets(-1)} aria-label={t.removeSet}><ChevronDown size={12} strokeWidth={2.4} /></button>
        </div>
        {dupOpen && (
          <div className="card__duprow" onMouseDown={(e) => e.stopPropagation()}>
            <span>{t.duplicateIn}</span>
            {p.targets.map((d) => (
              <button
                key={d.id}
                type="button"
                className="dup-chip"
                style={{ background: d.fill, color: d.ink }}
                aria-label={t.duplicateInSession(d.code, d.name)}
                onClick={() => {
                  p.onDuplicate(d.id);
                  setDupOpen(false);
                }}
              >
                {d.code}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
