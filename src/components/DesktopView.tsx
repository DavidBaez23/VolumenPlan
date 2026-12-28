import { useEffect, useRef, useState, type Dispatch, type DragEvent, type KeyboardEvent, type ReactNode } from 'react';
import { DAYS } from '../data/defaultPlan';
import { useFlip } from '../lib/useFlip';
import { CreditsFoot, useCredits } from './Credits';
import { useInstallApp } from './Pwa';
import { useName } from '../lib/name';
import { DaySelect } from './DaySelect';
import { useReorder } from './ReorderSessions';
import { EXERCISE_BY_ID } from '../data/exercises';
import { MUSCLE_BY_ID, type MuscleId } from '../data/muscles';
import { sessionColor } from '../lib/colors';
import { useCore } from '../lib/CoreContext';
import { contribution, type Hover } from '../lib/hover';
import { freeDay, MAX_SESSIONS, sessionCode, type PlanAction } from '../lib/plan';
import type { Plan, PlanItem, Session } from '../lib/types';
import { creditText, fmt, sessionDone, sessionSets, type MuscleVolume } from '../lib/volume';
import { isMarked, missingOf } from '../lib/week';
import type { Week } from '../lib/useWeek';
import { AddExercise } from './AddExercise';
import { useI18n } from '../i18n/I18n';
import type { Lang } from '../i18n/strings';
import { Backup, Check, ChevronDown, ChevronUp, Clipboard, Copy, DoneMark, Info, Minus, PartialMark, Plus, Help, InstallApp, NewPlan, Swap, Trash } from './Icons';
import { LastWeek, PastBanner, StaleWeek, useNewWeek, WeekBar } from './WeekBar';
import type { WeekNav } from '../lib/history';
import { useReport } from './ReportDialog';
import { sessionDate, shortDate, todayIso } from '../lib/dates';
import { useBackup } from './BackupDialog';
import { DoneState, ItemTick, sessionMark } from './DoneState';
import { AlsoIn } from './AlsoIn';
import { useFicha } from './FichaContext';
import { useImportLyfta } from './ImportLyfta';
import { useRemoveSession } from './RemoveSession';
import { RemoveButton } from './RemoveButton';
import { LangToggle } from './LangToggle';
import { ViewNav } from './ViewNav';
import { VolumePanel } from './VolumePanel';
import type { View } from '../lib/view';
import { CreditMark } from './CreditMark';

interface Props {
  plan: Plan;
  volume: Record<MuscleId, MuscleVolume>;
  dispatch: Dispatch<PlanAction>;
  onWelcome: () => void;
  onTour: () => void;
  onLang: (l: Lang) => void;
  view: View;
  /** Pestaña Mapa o Ejercicios; con null se ve la Semana. */
  page: ReactNode;
  week: Week;
  /** Flechas y "Tus semanas"; con una semana anterior abierta, el tablero es solo de consulta. */
  nav: WeekNav;
}

type Over = { sessionId: string; beforeUid: string | null } | null;

export function DesktopView({ plan, volume, dispatch, onWelcome, onTour, onLang, view, page, week, nav }: Props) {
  const { t, lang } = useI18n();
  // Una semana anterior se ve tal como quedó: sin editar, sin arrastrar y sin las acciones de la semana.
  const readOnly = nav.viewing != null;
  const [hover, setHover] = useState<Hover>(null);
  const [dragUid, setDragUid] = useState<string | null>(null);
  const [over, setOver] = useState<Over>(null);
  const [adding, setAdding] = useState<string | null>(null);

  const n = plan.sessions.length;
  const last = plan.sessions[n - 1];
  const removal = useRemoveSession(plan, dispatch);
  const importer = useImportLyfta(plan, dispatch);
  const newWeek = useNewWeek(plan, week);
  const report = useReport(plan, week);
  const backup = useBackup(plan, dispatch, week);
  const reorder = useReorder(plan, dispatch, 'desktop');
  const creditsInfo = useCredits();
  const owner = useName();
  const installApp = useInstallApp(backup.open);
  // Las columnas siguen el orden de la semana: al cambiar un día, la sesión se desliza a su lugar.
  const rowRef = useRef<HTMLDivElement>(null);
  useFlip(rowRef, plan.sessions.map((s) => s.id));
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

  const targets = plan.sessions.map((s, i) => ({ id: s.id, code: sessionCode(i), name: s.name, done: !!s.done, ...sessionColor(i) }));

  return (
    <div className="app">
      <header className="shell">
        <div className="shell__title">
          <h1 className="brand">
          VolumenPlan{owner && <span className="brand__who"> {t.brandOf(owner.split(" ")[0])}</span>}
        </h1>
        </div>
        {view === 'semana' && !readOnly && (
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
            onClick={() => dispatch({ type: 'addSession', name: t.newSessionName(n + 1), day: DAYS[lang][freeDay(plan.sessions) ?? 7] })}
            disabled={n >= MAX_SESSIONS}
            aria-label={t.addSession}
          >
            <Plus />
          </button>
          <button
            type="button"
            className="shell-btn"
            onClick={reorder.open}
            disabled={!reorder.can}
            aria-label={t.reorderSessions}
            title={reorder.can ? t.reorderSessions : t.reorderNeedTwo}
          >
            <Swap size={15} />
          </button>
        </div>
        )}
        <span className="shell__total">{t.setsInWeek(total)}</span>
        {!readOnly && (
          <>
            {view === 'semana' && (
              <button type="button" className="shell-link" onClick={importer.open}>
                <Clipboard size={13} /> {t.importLyfta}
              </button>
            )}
            <button type="button" className="shell-link" onClick={backup.open}>
              <Backup size={13} /> {t.backup}
            </button>
            {installApp.can && (
              <button type="button" className="shell-link" onClick={installApp.open}>
                <InstallApp size={13} /> {t.installApp}
              </button>
            )}
            <button type="button" className="shell-link" onClick={onWelcome}>
              <NewPlan size={13} /> {t.welcomeOpen}
            </button>
            <button type="button" className="shell-link" onClick={onTour}>
              <Help size={13} /> {t.tourOpen}
            </button>
          </>
        )}
        <LangToggle onChange={onLang} />
        <ViewNav view={view} variant="shell" />
      </header>
      <PastBanner nav={nav} variant="desktop" />

      <main className="board" hidden={view !== 'semana'}>
        <section className="sessions" aria-label={t.sessions}>
          <WeekBar plan={plan} week={week} nav={nav} onNewWeek={newWeek.open} onReport={report.open} />
          {!readOnly && (
            <>
              <StaleWeek week={week} onNewWeek={newWeek.open} />
              <LastWeek week={week} />
              <p className="sessions__hint">{t.sessionsHint}</p>
            </>
          )}
          <div className="sessions__row" ref={rowRef}>
            {plan.sessions.map((s, i) => (
              <SessionColumn
                key={s.id}
                session={s}
                index={i}
                plan={plan}
                targets={targets}
                onRemove={removal.canRemove && !readOnly ? () => removal.ask(s.id) : undefined}
                readOnly={readOnly}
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
        <VolumePanel plan={plan} volume={volume} hover={hover} setHover={setHover} dragging={!!dragUid} dispatch={dispatch} readOnly={readOnly} />
      </main>
      {page}
      <CreditsFoot onOpen={creditsInfo.open} />
      {creditsInfo.dialog}
      {installApp.dialog}
      {removal.dialog}
      {importer.dialog}
      {newWeek.dialog}
      {reorder.dialog}
      {backup.dialog}
      {report.dialog}
    </div>
  );
}

type DupTarget = { id: string; code: string; name: string; fill: string; ink: string; done: boolean };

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
  readOnly: boolean;
}

function SessionColumn(props: ColumnProps) {
  const { session: s, index, plan, targets, onRemove, hover, setHover, dragUid, over, adding, onAddToggle, dispatch, setOver, onDrop, readOnly } = props;
  const { t, lang, muscle: muscleLabel } = useI18n();
  const { mode, custom } = useCore();
  const color = sessionColor(index);
  const code = sessionCode(index);
  const isOver = over?.sessionId === s.id;
  // Lo hecho se reordena dentro de su sesión, pero no sale de ella; a una sesión hecha no llega nada arrastrado.
  const locked = !!s.done;
  const dragSession = dragUid ? plan.sessions.find((x) => x.items.some((i) => i.uid === dragUid)) : undefined;
  const dragItem = dragSession?.items.find((i) => i.uid === dragUid);
  const dragFromHere = dragSession?.id === s.id;
  const dragMarked = !!dragSession && !!dragItem && isMarked(dragSession, dragItem);
  const canDrop = !dragUid || dragFromHere || (!locked && !dragMarked);
  const closed = !!dragUid && !canDrop;
  const muscle = hover?.kind === 'muscle' ? MUSCLE_BY_ID[hover.id] : null;
  const fromThis = muscle
    ? s.items.reduce((a, it) => a + (contribution(plan.sessions, it.uid, muscle.id, mode, custom) ?? 0), 0)
    : 0;

  const moveBy = (item: PlanItem, step: number) => {
    // Con Alt + flechas salta a la siguiente sesión que no esté hecha.
    for (let k = index + step; k >= 0 && k < plan.sessions.length; k += step) {
      if (!plan.sessions[k].done) {
        dispatch({ type: 'move', uid: item.uid, toSessionId: plan.sessions[k].id });
        return;
      }
    }
  };
  const planned = s.items.reduce((a, i) => a + (i.extra ? 0 : i.sets), 0);
  const mark = sessionMark(s);
  const date = plan.weekStart ? sessionDate(plan.weekStart, s.day) : null;
  const markLabel = mark === 'on' ? t.unmarkDone(code) : mark === 'part' ? t.markPartial(code, sessionDone(s), planned) : t.markDone(code);

  return (
    <div
      data-flip={s.id}
      className={`col${isOver ? ' is-over' : ''}${locked ? ' is-done' : ''}${closed ? ' is-closed' : ''}`}
      style={isOver ? { background: color.lane, outlineColor: color.fill } : undefined}
      title={closed ? t.doneLocked : undefined}
      onDragOver={(e) => {
        if (!canDrop) return;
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
            readOnly={readOnly}
            onChange={(e) => dispatch({ type: 'renameSession', sessionId: s.id, name: e.target.value })}
            aria-label={t.sessionName(sessionCode(index))}
          />
          <div className="col__sub">
            <DaySelect
              className="col__day"
              session={s}
              index={index}
              sessions={plan.sessions}
              readOnly={readOnly}
              onChange={(day) => dispatch({ type: 'renameSession', sessionId: s.id, day })}
            />
            {date && (date === todayIso() ? <span className="col__today">{t.today}</span> : <span className="col__date">{shortDate(date, lang)}</span>)}
            {muscle ? (
              <span className={fromThis > 0 ? 'col__from is-on' : 'col__from'}>
                {t.toMuscle(fromThis > 0 ? `+${fmt(fromThis)}` : '0', muscleLabel(muscle.id))}
              </span>
            ) : mark !== 'off' ? (
              <span className={mark === 'part' ? 'col__state is-part' : 'col__state'}>
                {mark === 'part' ? <PartialMark size={12} /> : <Check size={12} />} {t.sessionDoneSub(sessionDone(s), planned)}
              </span>
            ) : (
              <span>{t.nSets(sessionSets(s))}</span>
            )}
          </div>
        </div>
        {onRemove && (
          <button type="button" className="icon-btn col__del" onClick={onRemove} aria-label={t.deleteSession(code)} title={t.deleteSession(code)}>
            <Trash size={15} />
          </button>
        )}
        {readOnly ? (
          <span className={`donebtn donebtn--static${mark === 'on' ? ' is-done' : mark === 'part' ? ' is-part' : ''}`} aria-hidden="true">
            {mark === 'part' ? <PartialMark size={24} /> : <DoneMark size={24} />}
          </span>
        ) : (
        <button
          type="button"
          className={`donebtn${mark === 'on' ? ' is-done' : mark === 'part' ? ' is-part' : ''}`}
          aria-pressed={mark === 'on' ? true : mark === 'part' ? 'mixed' : false}
          aria-label={markLabel}
          title={markLabel}
          // Casilla de tres estados: sin hacer → hecha; en parte → hecha; hecha → sin hacer.
          onClick={() => dispatch({ type: 'markDone', sessionId: s.id, done: mark !== 'on' })}
        >
          {mark === 'part' ? <PartialMark size={24} /> : <DoneMark size={24} />}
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
          session={s}
          dragging={dragUid === item.uid}
          dropBefore={isOver && over?.beforeUid === item.uid && dragUid !== item.uid}
          onHover={(on) => !dragUid && setHover(on ? { kind: 'exercise', uid: item.uid } : null)}
          onDragStart={() => props.onDragStart(item.uid)}
          onDragEnd={props.onDragEnd}
          onDragOverCard={() => {
            if (!isOver || over?.beforeUid !== item.uid) setOver({ sessionId: s.id, beforeUid: item.uid });
          }}
          canDrop={canDrop}
          readOnly={readOnly}
          onSets={(d) => dispatch(isMarked(s, item) ? { type: 'setDone', uid: item.uid, delta: d } : { type: 'setSets', uid: item.uid, delta: d })}
          onPass={(toSessionId) => dispatch({ type: 'passMissing', uid: item.uid, toSessionId })}
          onToggle={() => dispatch({ type: 'toggleDone', uid: item.uid })}
          onDuplicate={(toSessionId) => dispatch({ type: 'duplicate', uid: item.uid, toSessionId })}
          onRemove={() => {
            dispatch({ type: 'remove', uid: item.uid });
            setHover(null);
          }}
          onMoveBy={(step) => moveBy(item, step)}
        />
      ))}
      {isOver && over?.beforeUid === null && dragUid && <div className="drop-line" style={{ background: color.fill }} />}

      {s.items.length === 0 && !adding && <div className="col__empty">{readOnly ? t.emptySession : t.dropHere}</div>}

      {readOnly ? null : adding ? (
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
  session: Session;
  color: string;
  plan: Plan;
  targets: DupTarget[];
  hover: Hover;
  dragging: boolean;
  dropBefore: boolean;
  /** Lo que se arrastra puede caer sobre esta tarjeta (reordenar lo hecho en su sesión sí; traer algo a una sesión hecha no). */
  canDrop: boolean;
  readOnly: boolean;
  onHover: (on: boolean) => void;
  onDragStart: () => void;
  onDragEnd: () => void;
  onDragOverCard: () => void;
  onSets: (delta: number) => void;
  onPass: (toSessionId: string) => void;
  onToggle: () => void;
  onDuplicate: (toSessionId: string) => void;
  onRemove: () => void;
  onMoveBy: (step: number) => void;
}

function ExerciseCard(p: CardProps) {
  const { t, lang, ex: exLabel, short } = useI18n();
  const { mode, credits, custom } = useCore();
  const openFicha = useFicha();
  const [dupOpen, setDupOpen] = useState(false);
  const ex = EXERCISE_BY_ID[p.item.exerciseId];
  const muscle = p.hover?.kind === 'muscle' ? MUSCLE_BY_ID[p.hover.id] : null;
  const value = muscle ? contribution(p.plan.sessions, p.item.uid, muscle.id, mode, custom) : null;
  const credit = muscle ? credits(ex)[muscle.id] : undefined;
  const isHovered = p.hover?.kind === 'exercise' && p.hover.uid === p.item.uid;
  const isPart = p.hover?.kind === 'muscle' && p.hover.uid === p.item.uid;
  // Marcado = cuenta como hecho: la sesión está hecha o se marcó este ejercicio.
  const done = isMarked(p.session, p.item);
  const doneSets = p.item.done ?? p.item.sets;
  const missing = missingOf(p.session, p.item);
  const open = p.targets.filter((d) => !d.done);

  const cls = ['card', p.dragging && 'is-dragging', muscle && value == null && 'is-dim', isHovered && 'is-hovered', done && 'is-done']
    .filter(Boolean)
    .join(' ');

  const onKeyDown = (e: KeyboardEvent) => {
    if (!e.altKey || done || p.readOnly) return;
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
        draggable={!p.readOnly}
        tabIndex={0}
        aria-label={done ? t.cardLabelDone(exLabel(ex), doneSets, p.item.sets) : t.cardLabel(exLabel(ex), p.item.sets)}
        onKeyDown={onKeyDown}
        onDragStart={(e) => {
          e.dataTransfer.setData('text/plain', p.item.uid);
          e.dataTransfer.effectAllowed = 'copyMove';
          p.onDragStart();
        }}
        onDragEnd={p.onDragEnd}
        onDragOver={(e) => {
          if (!p.canDrop) return;
          e.preventDefault();
          e.stopPropagation();
          e.dataTransfer.dropEffect = e.ctrlKey || e.altKey ? 'copy' : 'move';
          p.onDragOverCard();
        }}
        onMouseEnter={() => p.onHover(true)}
        onMouseLeave={() => p.onHover(false)}
      >
        <ItemTick item={p.item} session={p.session} name={exLabel(ex)} onToggle={p.onToggle} readOnly={p.readOnly} />
        <div className="card__body">
          <div className="card__name" lang={lang}>{exLabel(ex)}</div>
          {muscle && value != null && credit != null ? (
            <div className="card__credits is-on">
              {short(muscle.id)} +{fmt(value)}
              {credit < 1 && ` (${p.item.sets} × ${Math.round(credit * 100)}%)`}
            </div>
          ) : (
            <div className="card__credits">
              {creditText(ex.id, lang, mode, custom)}
              <CreditMark ex={ex} />
            </div>
          )}
          {done && <DoneState item={p.item} doneSets={doneSets} missing={missing} />}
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
        {open.length > 0 && !p.readOnly && (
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
        )}
        {p.readOnly ? (
          <div className={done ? 'vstep vstep--done vstep--static' : 'vstep vstep--static'}>
            <span className="vstep__n">{done ? doneSets : p.item.sets}</span>
          </div>
        ) : (
          <>
            <RemoveButton name={exLabel(ex)} onRemove={p.onRemove} />
            <div className={done ? 'vstep vstep--done' : 'vstep'}>
              <button type="button" onClick={() => p.onSets(1)} aria-label={done ? t.doneSetUp : t.addSet}><ChevronUp size={12} strokeWidth={2.4} /></button>
              <span className="vstep__n">{done ? doneSets : p.item.sets}</span>
              <button type="button" onClick={() => p.onSets(-1)} aria-label={done ? t.doneSetDown : t.removeSet}><ChevronDown size={12} strokeWidth={2.4} /></button>
            </div>
          </>
        )}
        {missing > 0 && open.length > 0 && !p.readOnly && (
          <div className="card__passrow" onMouseDown={(e) => e.stopPropagation()}>
            <span>{t.passLabel(missing)}</span>
            {open.map((d) => (
              <button
                key={d.id}
                type="button"
                className="dup-chip"
                style={{ background: d.fill, color: d.ink }}
                aria-label={t.passTo(missing, d.code, d.name)}
                title={t.passTo(missing, d.code, d.name)}
                onClick={() => p.onPass(d.id)}
              >
                {d.code}
              </button>
            ))}
          </div>
        )}
        {dupOpen && (
          <div className="card__duprow" onMouseDown={(e) => e.stopPropagation()}>
            <span>{t.duplicateIn}</span>
            {open.map((d) => (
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

