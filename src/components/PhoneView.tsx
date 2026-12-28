import { useEffect, useRef, useState, type CSSProperties, type Dispatch, type ReactNode } from 'react';
import { DAYS } from '../data/defaultPlan';
import { EXERCISE_BY_ID } from '../data/exercises';
import { useFlip } from '../lib/useFlip';
import { CreditsFoot, useCredits } from './Credits';
import { useInstallApp } from './Pwa';
import { useName } from '../lib/name';
import { DaySelect } from './DaySelect';
import { useReorder } from './ReorderSessions';
import type { MuscleId } from '../data/muscles';
import { useCore } from '../lib/CoreContext';
import { sessionColor } from '../lib/colors';
import { freeDay, MAX_SESSIONS, sessionCode, type PlanAction } from '../lib/plan';
import type { Plan } from '../lib/types';
import { barScale, creditText, fmt, sessionDone, sessionSets, weekStatus, weekUrgency, type MuscleVolume } from '../lib/volume';
import { effectiveSets, isMarked, missingOf } from '../lib/week';
import type { Week } from '../lib/useWeek';
import { AddExercise } from './AddExercise';
import { useI18n } from '../i18n/I18n';
import type { Lang } from '../i18n/strings';
import { useBottomSheet, type SheetState } from '../lib/useBottomSheet';
import { Backup, Check, ChevronDown, ChevronUp, Clipboard, DoneMark, Grip, Info, Minus, PartialMark, Plus, Help, InstallApp, NewPlan, Swap, Trash } from './Icons';
import { DoneState, ItemTick, sessionMark } from './DoneState';
import { LastWeek, PastBanner, PhoneWeek, PhoneWeekActions, StaleWeek, useNewWeek } from './WeekBar';
import type { WeekNav } from '../lib/history';
import { useReport } from './ReportDialog';
import { sessionDate, shortDate, todayIso } from '../lib/dates';
import { useBackup } from './BackupDialog';
import { useSortable } from '../lib/useSortable';
import { useFicha } from './FichaContext';
import { AlsoIn } from './AlsoIn';
import { useImportLyfta } from './ImportLyfta';
import { useRemoveSession } from './RemoveSession';
import { LangToggle } from './LangToggle';
import { ViewNav } from './ViewNav';
import type { View } from '../lib/view';
import { MuscleRow } from './MuscleRow';
import { Sources } from './Sources';
import { TargetEditor } from './TargetEditor';
import { FreqLegend, SortToggle, StateLegend, TargetsButton, TargetsEditBar, useSortedGroups, type SortMode } from './VolumePanel';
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
  /** Flechas y "Tus semanas"; con una semana anterior abierta, solo se consulta. */
  nav: WeekNav;
}

export function PhoneView({ plan, volume, dispatch, onWelcome, onTour, onLang, view, page, week, nav }: Props) {
  const { t, lang, ex: exLabel } = useI18n();
  const readOnly = nav.viewing != null;
  const { mode, muscles, credits, custom } = useCore();
  const openFicha = useFicha();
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
  const scale = barScale(volume, mode);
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

  // Al eliminar la sesión abierta, se abre la anterior (o la nueva primera).
  const removal = useRemoveSession(plan, dispatch, (removedIndex) => {
    const next = plan.sessions.filter((_, i) => i !== removedIndex)[Math.max(0, removedIndex - 1)];
    if (next) pickTab(next.id);
  });

  // Tras importar se abre la sesión que recibió los ejercicios.
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const importer = useImportLyfta(plan, dispatch, { currentSessionId: cur.id, onImported: (i) => setOpenIndex(i) });
  const newWeek = useNewWeek(plan, week);
  const report = useReport(plan, week);
  const curDate = plan.weekStart ? sessionDate(plan.weekStart, cur.day) : null;
  const backup = useBackup(plan, dispatch, week);
  const reorder = useReorder(plan, dispatch, 'phone');
  const creditsInfo = useCredits();
  const owner = useName();
  const installApp = useInstallApp(backup.open);
  const tabsRef = useRef<HTMLElement>(null);
  useFlip(tabsRef, plan.sessions.map((s) => s.id));
  const curCode = sessionCode(curIndex);
  const curPlanned = cur.items.reduce((a, i) => a + (i.extra ? 0 : i.sets), 0);
  const curMark = sessionMark(cur);
  // Sesiones que aún pueden recibir ejercicios: las que no están hechas.
  const openSessions = plan.sessions.map((s, i) => ({ s, i })).filter(({ s }) => !s.done);
  useEffect(() => {
    if (openIndex == null) return;
    const s = plan.sessions[openIndex];
    if (s) pickTab(s.id);
    setOpenIndex(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openIndex, plan.sessions]);

  const startAdding = () => {
    setSelUid(null);
    setAdding(true);
  };

  // Tras añadir una sesión, su pestaña queda abierta. Ya no es siempre la última: va en el lugar de su día.
  const [followNew, setFollowNew] = useState<Set<string> | null>(null);
  useEffect(() => {
    if (!followNew) return;
    const added = plan.sessions.find((s) => !followNew.has(s.id));
    if (added) setTab(added.id);
    setFollowNew(null);
  }, [followNew, plan.sessions]);

  const addSession = () => {
    if (plan.sessions.length >= MAX_SESSIONS) return;
    dispatch({ type: 'addSession', name: t.newSessionName(plan.sessions.length + 1), day: DAYS[lang][freeDay(plan.sessions) ?? 7] });
    setSelUid(null);
    setFollowNew(new Set(plan.sessions.map((s) => s.id)));
  };

  // Hoja inferior, versión corta: el aporte del ejercicio tocado o lo que más falta.
  let peekTitle: string;
  let peekSub: string;
  const sortable = useSortable(listRef, cur.items.map((it) => it.uid), (uid, beforeUid) =>
    dispatch({ type: 'move', uid, toSessionId: cur.id, beforeUid }),
  );

  let peekRows: MuscleVolume[];
  if (selItem) {
    const ex = EXERCISE_BY_ID[selItem.exerciseId];
    peekTitle = exLabel(ex);
    peekSub = t.howItAdds(effectiveSets(cur, selItem), sessionCode(curIndex), cur.name);
    peekRows = (Object.entries(credits(ex)) as [MuscleId, number][])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([id]) => volume[id]);
  } else {
    const falta = muscles.map((m) => volume[m.id]).filter((r) => weekStatus(r).kind === 'falta');
    peekTitle = t.mostMissing;
    peekSub = t.targetsUnplanned(falta.length);
    peekRows = muscles.map((m) => volume[m.id])
      .sort((a, b) => weekUrgency(weekStatus(b)) - weekUrgency(weekStatus(a)))
      .slice(0, 3);
  }

  return (
    <div
      className="phone"
      style={{ '--sheet-space': adding ? '60dvh' : `${(sheet === 'hidden' ? bs.dims.bar : bs.dims.peek) + 12}px` } as CSSProperties}
    >
      <header className="phone__head">
        <h1 className="brand">
          VolumenPlan{owner && <span className="brand__who"> {t.brandOf(owner.split(" ")[0])}</span>}
        </h1>
        <LangToggle onChange={onLang} variant="phone" />
        <div className="phone__total">
          <strong>{total}</strong>
          <span>{t.setsInWeekUnit}</span>
        </div>
      </header>
      <ViewNav view={view} variant="phone" />
      <PastBanner nav={nav} variant="phone" />

      {/* La Semana queda montada mientras se ven las otras pestañas: al volver sigue en la misma sesión. */}
      <div className="phone__week" hidden={view !== 'semana'}>
      <nav className="tabs" aria-label={t.sessions} ref={tabsRef}>
        {plan.sessions.map((s, i) => {
          const c = sessionColor(i);
          return (
            <button
              key={s.id}
              data-flip={s.id}
              type="button"
              className="tab"
              aria-pressed={s.id === cur.id}
              aria-label={s.done ? t.tabDone(sessionCode(i), s.name, sessionSets(s)) : t.tabLabel(sessionCode(i), s.name, sessionSets(s))}
              onClick={() => pickTab(s.id)}
            >
              <span className="chip" style={{ background: c.fill, color: c.ink }}>{sessionCode(i)}</span>
              {sessionMark(s) === 'on' && <Check size={13} className="tab__done" />}
              {sessionMark(s) === 'part' && <PartialMark size={13} className="tab__part" />}
              {sessionSets(s)}
            </button>
          );
        })}
        {!readOnly && (
          <button type="button" className="tab tab--add" onClick={addSession} disabled={plan.sessions.length >= MAX_SESSIONS} aria-label={t.addSession}>
            <Plus size={16} />
          </button>
        )}
      </nav>
      <PhoneWeek plan={plan} week={week} nav={nav} />

      <div className="phone__list" ref={listRef}>
        {!readOnly && <StaleWeek week={week} onNewWeek={newWeek.open} />}
        {!readOnly && <LastWeek week={week} />}
        <div className="phone__title">
          <input
            className="col__name phone__name"
            readOnly={readOnly}
            value={cur.name}
            onChange={(e) => dispatch({ type: 'renameSession', sessionId: cur.id, name: e.target.value })}
            aria-label={t.sessionName(sessionCode(curIndex))}
          />
          {readOnly ? (
            <span className={`donepill donepill--static${curMark === 'on' ? ' is-done' : curMark === 'part' ? ' is-part' : ''}`}>
              {curMark === 'part' ? <PartialMark size={18} /> : <DoneMark size={18} />}
              {curMark === 'on' ? t.doneShort : curMark === 'part' ? t.partShort : t.notDoneShort}
            </span>
          ) : (
          <button
            type="button"
            className={`donepill${curMark === 'on' ? ' is-done' : curMark === 'part' ? ' is-part' : ''}`}
            aria-pressed={curMark === 'on' ? true : curMark === 'part' ? 'mixed' : false}
            aria-label={curMark === 'on' ? t.unmarkDone(curCode) : curMark === 'part' ? t.markPartial(curCode, sessionDone(cur), curPlanned) : t.markDone(curCode)}
            onClick={() => dispatch({ type: 'markDone', sessionId: cur.id, done: curMark !== 'on' })}
          >
            {curMark === 'part' ? <PartialMark size={18} /> : <DoneMark size={18} />}
            {curMark === 'on' ? t.doneShort : curMark === 'part' ? t.partShort : t.markDoneShort}
          </button>
          )}
          {removal.canRemove && !readOnly && (
            <button type="button" className="icon-btn icon-btn--soft phone__del" onClick={() => removal.ask(cur.id)} aria-label={t.deleteSession(curCode)}>
              <Trash size={16} />
            </button>
          )}
          <p className="phone__meta">
            <DaySelect
              className="col__day phone__day"
              session={cur}
              index={curIndex}
              sessions={plan.sessions}
              readOnly={readOnly}
              onChange={(day) => dispatch({ type: 'renameSession', sessionId: cur.id, day })}
            />
            {curDate && (curDate === todayIso() ? <span className="col__today">{t.today}</span> : <span>{shortDate(curDate, lang)}</span>)}
            <span className="phone__sets">{cur.done ? t.sessionDoneSub(sessionDone(cur), curPlanned) : t.nSets(sessionSets(cur))}</span>
            {!readOnly && <span className="phone__tap">{t.tapHint}</span>}
          </p>
        </div>

        {cur.items.map((item) => {
          const ex = EXERCISE_BY_ID[item.exerciseId];
          const selected = selItem?.uid === item.uid;
          const dragging = sortable.draggingUid === item.uid;
          const doneSets = item.done ?? item.sets;
          const missing = missingOf(cur, item);
          // Marcado = cuenta como hecho (la sesión está hecha o se marcó este ejercicio).
          const marked = isMarked(cur, item);
          return (
            <div
              key={item.uid}
              data-uid={item.uid}
              className={`pcard${selected ? ' is-selected' : ''}${dragging ? ' is-dragging' : ''}${marked ? ' is-done' : ''}`}
              style={{ ...(selected ? { borderColor: color.fill, boxShadow: `0 0 0 1px ${color.fill}` } : undefined), ...sortable.itemStyle(item.uid) }}
            >
              <div className={`pcard__main has-tick${cur.items.length > 1 && !readOnly ? ' has-grip' : ''}`}>
                {cur.items.length > 1 && !readOnly && (
                  <button
                    type="button"
                    className="pcard__grip"
                    data-grip={item.uid}
                    aria-label={t.reorderName(exLabel(ex))}
                    title={t.reorder}
                    {...sortable.handleProps(item.uid)}
                  >
                    <Grip size={18} />
                  </button>
                )}
                <ItemTick item={item} session={cur} name={exLabel(ex)} className="tick--phone" readOnly={readOnly} onToggle={() => dispatch({ type: 'toggleDone', uid: item.uid })} />
                <button type="button" className="pcard__info" aria-expanded={selected} onClick={() => selectItem(selected ? null : item.uid)}>
                  <span className="pcard__name" lang={lang}>{exLabel(ex)}</span>
                  <span className="pcard__credits">
                    {creditText(ex.id, lang, mode, custom)}
                    <CreditMark ex={ex} />
                  </span>
                  {marked && <DoneState item={item} doneSets={doneSets} missing={missing} />}
                  <AlsoIn plan={plan} item={item} />
                </button>
                {readOnly ? (
                  <div className={marked ? 'hstep hstep--done hstep--static' : 'hstep hstep--static'}>
                    <span className="hstep__n">{marked ? doneSets : item.sets}</span>
                  </div>
                ) : marked ? (
                  <div className="hstep hstep--done">
                    <button type="button" onClick={() => dispatch({ type: 'setDone', uid: item.uid, delta: -1 })} aria-label={t.doneSetDown}><Minus /></button>
                    <span className="hstep__n">{doneSets}</span>
                    <button type="button" onClick={() => dispatch({ type: 'setDone', uid: item.uid, delta: 1 })} aria-label={t.doneSetUp}><Plus /></button>
                  </div>
                ) : (
                  <div className="hstep">
                    <button type="button" onClick={() => dispatch({ type: 'setSets', uid: item.uid, delta: -1 })} aria-label={t.removeSet}><Minus /></button>
                    <span className="hstep__n">{item.sets}</span>
                    <button type="button" onClick={() => dispatch({ type: 'setSets', uid: item.uid, delta: 1 })} aria-label={t.addSet}><Plus /></button>
                  </div>
                )}
              </div>
              {missing > 0 && openSessions.length > 0 && !readOnly && (
                <div className="pcard__actions pcard__actions--pass">
                  <span>{t.passLabel(missing)}</span>
                  {openSessions.map(({ s, i }) => (
                    <button
                      key={s.id}
                      type="button"
                      className="move-btn"
                      style={{ background: sessionColor(i).fill, color: sessionColor(i).ink }}
                      aria-label={t.passTo(missing, sessionCode(i), s.name)}
                      onClick={() => dispatch({ type: 'passMissing', uid: item.uid, toSessionId: s.id })}
                    >
                      {sessionCode(i)}
                    </button>
                  ))}
                </div>
              )}
              {selected && (
                <div className="pcard__actions pcard__actions--ficha">
                  <button type="button" className="ghost-btn" onClick={() => openFicha(ex.id)}>
                    <Info size={15} /> {t.seeFicha}
                  </button>
                </div>
              )}
              {selected && !readOnly && (
                <div className="pcard__actions">
                  {!marked && <span>{t.moveTo}</span>}
                  {!marked && openSessions.map(({ s, i }) =>
                    s.id === cur.id ? null : (
                      <button
                        key={s.id}
                        type="button"
                        className="move-btn"
                        style={{ background: sessionColor(i).fill, color: sessionColor(i).ink }}
                        aria-label={t.moveToSession(sessionCode(i), s.name)}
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
                    {t.remove}
                  </button>
                </div>
              )}
              {selected && !readOnly && (
                <div className="pcard__actions pcard__actions--dup">
                  <span>{t.duplicateIn}</span>
                  {openSessions.map(({ s, i }) => (
                    <button
                      key={s.id}
                      type="button"
                      className="move-btn"
                      style={{ background: sessionColor(i).fill, color: sessionColor(i).ink }}
                      aria-label={t.duplicateInSession(sessionCode(i), s.name)}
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
          <div className="col__empty">{t.emptySession}</div>
        )}

        {readOnly ? null : adding ? (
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
            <Plus /> {t.addExercise}
          </button>
        )}

        {readOnly ? (
          <div className="phone__tools">
            <PhoneWeekActions plan={plan} week={week} nav={nav} onNewWeek={newWeek.open} onReport={report.open} />
          </div>
        ) : (
        <div className="phone__tools">
          {installApp.can && (
            <button type="button" className="ghost-btn" onClick={installApp.open}>
              <InstallApp size={14} /> {t.installApp}
            </button>
          )}
          <button type="button" className="ghost-btn" onClick={importer.open}>
            <Clipboard size={14} /> {t.importLyfta}
          </button>
          <PhoneWeekActions plan={plan} week={week} nav={nav} onNewWeek={newWeek.open} onReport={report.open} />
          <button type="button" className="ghost-btn" onClick={backup.open}>
            <Backup size={14} /> {t.backup}
          </button>
          <button type="button" className="ghost-btn" onClick={reorder.open} disabled={!reorder.can}>
            <Swap size={14} /> {t.reorderSessions}
          </button>
          <button type="button" className="ghost-btn" onClick={onWelcome}>
            <NewPlan size={14} /> {t.welcomeOpen}
          </button>
          <button type="button" className="ghost-btn" onClick={onTour}>
            <Help size={14} /> {t.tourOpen}
          </button>
        </div>
        )}
        <CreditsFoot onOpen={creditsInfo.open} className="appfoot--phone" />
      </div>

      <section
        ref={bs.sheetRef}
        className={`sheet sheet--${adding ? 'away' : sheet}${bs.dragging ? ' is-dragging' : ''}`}
        style={{ '--peek-v': `${bs.dims.peek}px`, '--bar-v': `${bs.dims.bar}px` } as CSSProperties}
        aria-label={t.volumeByMuscle}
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
                  aria-label={sheet === 'hidden' ? t.showVolume : t.hideVolume}
                  onClick={() => setSheet(sheet === 'hidden' ? 'peek' : 'hidden')}
                >
                  {sheet === 'hidden' ? <ChevronUp size={16} strokeWidth={2.4} /> : <ChevronDown size={16} strokeWidth={2.4} />}
                </button>
              </div>
            </div>
            <div className="sheet__peek" ref={bs.peekRef}>
              <div className="sheet__rows">
                {peekRows.map((mv) => {
                  const credit = selItem ? credits(selItem.exerciseId)[mv.muscle.id] : undefined;
                  return (
                    <MuscleRow
                      key={mv.muscle.id}
                      as="button"
                      mv={mv}
                      scale={scale}
                      highlight={selItem && credit != null ? { focusUid: selItem.uid, note: t.fromThis(`+${fmt(effectiveSets(cur, selItem) * credit)}`) } : {}}
                      onClick={() => {
                        setSheet('full');
                        setSelM(mv.muscle.id);
                      }}
                    />
                  );
                })}
              </div>
              <button type="button" className="sheet__more" onClick={() => setSheet('full')}>
                {t.seeAll(muscles.length)}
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
                <h2>{t.volumeByMuscle}</h2>
                <button type="button" className="icon-btn icon-btn--soft" onClick={() => setSheet('peek')} aria-label={t.lowerVolume}>
                  <ChevronDown size={16} strokeWidth={2.4} />
                </button>
              </div>
            </div>
            <div className="sheet__tools">
              <SortToggle sort={sort} onChange={setSort} />
              {!readOnly && <TargetsButton
                editing={editing}
                setEditing={(v) => {
                  setEditing(v);
                  setSelM(null);
                }}
                volume={volume}
              />}
            </div>
            <div className="sheet__targets">
              {editing ? (
                <TargetsEditBar volume={volume} dispatch={dispatch} onReset={() => setRev((r) => r + 1)} />
              ) : (
                <p className="sheet__hint">{t.tapMuscleHint}</p>
              )}
            </div>
            <div className="sheet__scroll">
              {!editing && <StateLegend />}
              {!editing && <FreqLegend />}
              {groups.map((g) => (
                <section key={g.key} className="mgroup">
                  <h3 className="mgroup__head">
                    <span>{g.name}</span>
                    {g.total != null && <span className="mgroup__total">{t.nSets(fmt(g.total))}</span>}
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
                        {open && <Sources muscle={mv.muscle.id} parts={mv.parts} />}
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
      {page}
      {removal.dialog}
      {importer.dialog}
      {newWeek.dialog}
      {backup.dialog}
      {report.dialog}
      {reorder.dialog}
      {creditsInfo.dialog}
      {installApp.dialog}
    </div>
  );
}
