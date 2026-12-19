import { useState, type Dispatch, type DragEvent, type KeyboardEvent } from 'react';
import { EXERCISE_BY_ID } from '../data/exercises';
import { MUSCLE_BY_ID, type MuscleId } from '../data/muscles';
import { sessionColor } from '../lib/colors';
import { contribution, type Hover } from '../lib/hover';
import { MAX_SESSIONS, sessionCode, type PlanAction } from '../lib/plan';
import type { Plan, PlanItem, Session } from '../lib/types';
import { creditText, fmt, sessionSets, type MuscleVolume } from '../lib/volume';
import { Copy } from './Icons';
import { AddExercise } from './AddExercise';
import { ChevronDown, ChevronUp, Close, Minus, Plus, Reset } from './Icons';
import { VolumePanel } from './VolumePanel';

interface Props {
  plan: Plan;
  volume: Record<MuscleId, MuscleVolume>;
  dispatch: Dispatch<PlanAction>;
  onReset: () => void;
}

type Over = { sessionId: string; beforeUid: string | null } | null;

export function DesktopView({ plan, volume, dispatch, onReset }: Props) {
  const [hover, setHover] = useState<Hover>(null);
  const [dragUid, setDragUid] = useState<string | null>(null);
  const [over, setOver] = useState<Over>(null);
  const [adding, setAdding] = useState<string | null>(null);

  const n = plan.sessions.length;
  const last = plan.sessions[n - 1];
  const canRemove = n > 1 && last.items.length === 0;
  const total = plan.sessions.reduce((a, s) => a + sessionSets(s), 0);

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
        <div className="shell__count">
          <span>Sesiones</span>
          <button
            type="button"
            className="shell-btn"
            onClick={() => dispatch({ type: 'removeLastSession' })}
            disabled={!canRemove}
            aria-label="Quitar una sesión"
            title={canRemove ? 'Quitar la última sesión' : `Vacía la ${sessionCode(n - 1)} para quitarla`}
          >
            <Minus />
          </button>
          <span className="shell__n">{n}</span>
          <button
            type="button"
            className="shell-btn"
            onClick={() => dispatch({ type: 'addSession' })}
            disabled={n >= MAX_SESSIONS}
            aria-label="Añadir una sesión"
          >
            <Plus />
          </button>
        </div>
        <span className="shell__total">{total} series en la semana</span>
        <button type="button" className="shell-link" onClick={onReset}>
          <Reset size={13} /> Restablecer ejemplo
        </button>
      </header>

      <main className="board">
        <section className="sessions" aria-label="Sesiones">
          <div className="sessions__head">
            <h2>Sesiones</h2>
            <p>Arrastra un ejercicio a otra sesión; con Ctrl o Alt lo duplicas. Pasa el cursor por un ejercicio o por una barra para ver qué aporta.</p>
          </div>
          <div className="sessions__row">
            {plan.sessions.map((s, i) => (
              <SessionColumn
                key={s.id}
                session={s}
                index={i}
                plan={plan}
                targets={targets}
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
    </div>
  );
}

type DupTarget = { id: string; code: string; name: string; fill: string; ink: string };

interface ColumnProps {
  session: Session;
  index: number;
  plan: Plan;
  targets: DupTarget[];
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
  const { session: s, index, plan, targets, hover, setHover, dragUid, over, adding, onAddToggle, dispatch, setOver, onDrop } = props;
  const color = sessionColor(index);
  const isOver = over?.sessionId === s.id;
  const muscle = hover?.kind === 'muscle' ? MUSCLE_BY_ID[hover.id] : null;
  const fromThis = muscle
    ? s.items.reduce((a, it) => a + (contribution(plan.sessions, it.uid, muscle.id) ?? 0), 0)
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
            aria-label={`Nombre de la ${sessionCode(index)}`}
          />
          <div className="col__sub">
            <input
              className="col__day"
              value={s.day}
              onChange={(e) => dispatch({ type: 'renameSession', sessionId: s.id, day: e.target.value })}
              aria-label={`Día de la ${sessionCode(index)}`}
              style={{ width: `${Math.max(3, s.day.length) * 0.56 + 0.4}em` }}
            />
            {muscle ? (
              <span className={fromThis > 0 ? 'col__from is-on' : 'col__from'}>
                · {fromThis > 0 ? `+${fmt(fromThis)}` : '0'} a {muscle.name}
              </span>
            ) : (
              <span>· {sessionSets(s)} series</span>
            )}
          </div>
        </div>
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

      {s.items.length === 0 && !adding && <div className="col__empty">Arrastra ejercicios aquí o añade uno nuevo</div>}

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
          <Plus /> Añadir ejercicio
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
  const [dupOpen, setDupOpen] = useState(false);
  const ex = EXERCISE_BY_ID[p.item.exerciseId];
  const muscle = p.hover?.kind === 'muscle' ? MUSCLE_BY_ID[p.hover.id] : null;
  const value = muscle ? contribution(p.plan.sessions, p.item.uid, muscle.id) : null;
  const credit = muscle ? ex.credits[muscle.id] : undefined;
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
        aria-label={`${ex.name}, ${p.item.sets} series. Alt + flechas para moverlo de sesión.`}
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
          <div className="card__name">{ex.name}</div>
          {muscle && value != null && credit != null ? (
            <div className="card__credits is-on">
              {muscle.short} +{fmt(value)}
              {credit < 1 && ` (${p.item.sets} × ${Math.round(credit * 100)}%)`}
            </div>
          ) : (
            <div className="card__credits">
              {creditText(ex.id)}
              {ex.status === 'estimado' && <span className="est"> · estimado</span>}
            </div>
          )}
        </div>
        <button
          type="button"
          className="card__dup"
          onClick={() => setDupOpen((v) => !v)}
          aria-expanded={dupOpen}
          aria-label={`Duplicar ${ex.name}`}
          title="Duplicar en otra sesión"
        >
          <Copy size={11} />
        </button>
        <button type="button" className="card__remove" onClick={p.onRemove} aria-label={`Quitar ${ex.name}`}>
          <Close size={12} />
        </button>
        <div className="vstep">
          <button type="button" onClick={() => p.onSets(1)} aria-label="Sumar una serie"><ChevronUp size={12} strokeWidth={2.4} /></button>
          <span className="vstep__n">{p.item.sets}</span>
          <button type="button" onClick={() => p.onSets(-1)} aria-label="Quitar una serie"><ChevronDown size={12} strokeWidth={2.4} /></button>
        </div>
        {dupOpen && (
          <div className="card__duprow" onMouseDown={(e) => e.stopPropagation()}>
            <span>Duplicar en</span>
            {p.targets.map((t) => (
              <button
                key={t.id}
                type="button"
                className="dup-chip"
                style={{ background: t.fill, color: t.ink }}
                aria-label={`Duplicar en ${t.code} ${t.name}`}
                onClick={() => {
                  p.onDuplicate(t.id);
                  setDupOpen(false);
                }}
              >
                {t.code}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
