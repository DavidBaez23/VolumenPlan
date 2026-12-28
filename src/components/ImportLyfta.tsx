import { useEffect, useMemo, useRef, useState, type Dispatch } from 'react';
import { DAYS } from '../data/defaultPlan';
import { useI18n } from '../i18n/I18n';
import { countEffective, parseLyfta, type SetCount } from '../lib/lyfta';
import { loadLearned, matchExercise, normName, saveLearned, type MatchHow } from '../lib/lyftaMatch';
import { MAX_SESSIONS, sessionCode, type PlanAction } from '../lib/plan';
import type { Plan } from '../lib/types';
import { AddExercise } from './AddExercise';
import { Alert, Check, Clipboard, Close, Minus, Plus } from './Icons';
import { registerRows, type RegisterRow } from '../lib/week';

interface Row {
  lyftaName: string;
  count: SetCount;
  exerciseId: string | null;
  how: MatchHow | 'manual' | null;
  sets: number;
  include: boolean;
}

interface Props {
  plan: Plan;
  dispatch: Dispatch<PlanAction>;
  onClose: () => void;
  /** Sesión abierta en el teléfono: destino por defecto si el texto no dice cuál. */
  currentSessionId?: string;
  /** Índice de la sesión que recibió la importación. */
  onImported?: (sessionIndex: number) => void;
}

/** Botón que abre la ventana; cada vista lo pone donde le queda bien. */
export function useImportLyfta(plan: Plan, dispatch: Dispatch<PlanAction>, opts: Omit<Props, 'plan' | 'dispatch' | 'onClose'> = {}) {
  const [open, setOpen] = useState(false);
  const dialog = open ? <ImportLyfta plan={plan} dispatch={dispatch} onClose={() => setOpen(false)} {...opts} /> : null;
  return { open: () => setOpen(true), dialog };
}

function ImportLyfta({ plan, dispatch, onClose, currentSessionId, onImported }: Props) {
  const { t, lang, ex: exLabel } = useI18n();
  const ref = useRef<HTMLDialogElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState('');
  const [editing, setEditing] = useState(true);
  const [rows, setRows] = useState<Row[]>([]);
  const [picking, setPicking] = useState<number | null>(null);
  const [target, setTarget] = useState<string>('');
  const [useDay, setUseDay] = useState(true);

  const parsed = useMemo(() => parseLyfta(text), [text]);
  const canCreate = plan.sessions.length < MAX_SESSIONS;

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    textRef.current?.focus();
    return () => {
      if (d?.open) d.close();
    };
  }, []);

  // Cada texto nuevo propone filas y destino desde cero.
  useEffect(() => {
    const learned = loadLearned();
    setRows(
      parsed.exercises.map((e) => {
        const count = countEffective(e);
        const m = matchExercise(e.name, learned);
        return { lyftaName: e.name, count, exerciseId: m?.exerciseId ?? null, how: m?.how ?? null, sets: count.effective, include: !!m && count.effective > 0 };
      }),
    );
    setPicking(null);
    const hinted = parsed.sessionHint != null ? plan.sessions[parsed.sessionHint - 1]?.id : undefined;
    setTarget(hinted ?? currentSessionId ?? (canCreate ? 'new' : plan.sessions[0].id));
    setUseDay(parsed.weekday != null);
    if (parsed.exercises.length > 0) setEditing(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parsed]);

  const update = (i: number, patch: Partial<Row>) => setRows((rs) => rs.map((r, k) => (k === i ? { ...r, ...patch } : r)));

  const included = rows.filter((r) => r.include && r.exerciseId && r.sets > 0);
  const totalSets = included.reduce((a, r) => a + r.sets, 0);
  const lyftaSets = rows.reduce((a, r) => a + r.count.inLyfta, 0);
  const effSets = rows.reduce((a, r) => a + r.count.effective, 0);
  const targetIndex = target === 'new' ? plan.sessions.length : plan.sessions.findIndex((s) => s.id === target);
  const code = sessionCode(Math.max(0, targetIndex));
  const day = parsed.weekday != null ? DAYS[lang][parsed.weekday] : null;

  const submit = () => {
    if (included.length === 0) return;
    saveLearned(Object.fromEntries(rows.filter((r) => r.how === 'manual' && r.exerciseId).map((r) => [normName(r.lyftaName), r.exerciseId!])));
    dispatch({
      type: 'registerSession',
      sessionId: target === 'new' ? null : target,
      items: included.map((r) => ({ exerciseId: r.exerciseId!, sets: r.sets })),
      name: target === 'new' ? t.newSessionName(plan.sessions.length + 1) : undefined,
      // Una sesión nueva sin día en el texto de Lyfta se registra hoy: se importa justo después de entrenar.
      day: useDay && day ? day : target === 'new' ? DAYS[lang][(new Date().getDay() + 6) % 7] : undefined,
    });
    onImported?.(targetIndex);
    onClose();
  };

  const breakdown = (c: SetCount) => {
    const parts = [t.bdInLyfta(c.inLyfta)];
    if (c.warmup) parts.push(t.bdWarmup(c.warmup));
    if (c.feeder) parts.push(t.bdFeeder(c.feeder));
    if (c.empty) parts.push(t.bdEmpty(c.empty));
    if (c.pairs) parts.push(t.bdPairs(c.pairs));
    if (c.orphans) parts.push(t.bdOrphans(c.orphans));
    const tech = Object.entries(c.techniques).map(([k, n]) => `${n} ${t.techNames[k] ?? k}`);
    if (tech.length) parts.push(t.bdTechniques(tech.join(', ')));
    return parts.join(', ');
  };

  const action = target === 'new' ? t.importDoNew(code, totalSets) : t.importDoRegister(code, totalSets);
  const targetSession = target === 'new' ? null : plan.sessions.find((s) => s.id === target) ?? null;
  // Vista previa de cómo queda la sesión: lo programado frente a lo que trae Lyfta.
  const preview = targetSession
    ? registerRows(targetSession.items, included.map((r) => ({ exerciseId: r.exerciseId!, sets: r.sets })))
    : null;

  return (
    <dialog
      ref={ref}
      className="imp"
      aria-labelledby="imp-title"
      onCancel={(e) => {
        e.preventDefault();
        if (picking != null) setPicking(null);
        else onClose();
      }}
    >
      <div className="imp__head">
        <span className="imp__icon" aria-hidden="true">
          <Clipboard size={16} />
        </span>
        <h2 id="imp-title">{t.importTitle}</h2>
        <button type="button" className="icon-btn" onClick={onClose} aria-label={t.close}>
          <Close size={16} />
        </button>
      </div>

      <div className="imp__body">
        {editing || parsed.exercises.length === 0 ? (
          <>
            <textarea
              ref={textRef}
              className="imp__text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t.importPaste}
              aria-label={t.importPaste}
              rows={10}
              spellCheck={false}
            />
            {text.trim() !== '' && parsed.exercises.length === 0 && <p className="imp__warn">{t.importNothing}</p>}
            {parsed.exercises.length > 0 && (
              <div className="imp__foot imp__foot--inline">
                <button type="button" className="primary-btn" onClick={() => setEditing(false)}>
                  {t.done}
                </button>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="imp__summary">
              <span>
                {parsed.title && <strong>{parsed.title}</strong>}
                <span>{t.importSummary(lyftaSets, effSets)}</span>
              </span>
              <button type="button" className="link-btn" onClick={() => setEditing(true)}>
                {t.importEdit}
              </button>
            </div>

            <ol className="imp__rows">
              {rows.map((r, i) => (
                <li key={`${i}-${r.lyftaName}`} className={`imp__row${r.include && r.exerciseId && r.sets > 0 ? '' : ' is-off'}`}>
                  <input
                    type="checkbox"
                    checked={r.include && !!r.exerciseId}
                    disabled={!r.exerciseId}
                    onChange={(e) => update(i, { include: e.target.checked, sets: e.target.checked && r.sets === 0 ? 1 : r.sets })}
                    aria-label={t.importInclude(r.exerciseId ? exLabel(r.exerciseId) : r.lyftaName)}
                  />
                  <div className="imp__main">
                    <div className="imp__lyfta">{r.lyftaName}</div>
                    <div className="imp__match">
                      {r.exerciseId ? (
                        <strong lang={lang}>{exLabel(r.exerciseId)}</strong>
                      ) : (
                        <span className="imp__flag">{t.importNoMatch}</span>
                      )}
                      {r.how === 'parecido' && <span className="imp__flag">{t.importSimilar}</span>}
                      {r.how === 'aprendido' && <span className="imp__note">{t.importLearned}</span>}
                      <button type="button" className="link-btn imp__change" onClick={() => setPicking(picking === i ? null : i)} aria-expanded={picking === i}>
                        {r.exerciseId ? t.importChange : t.importChoose}
                      </button>
                    </div>
                    <div className="imp__bd">{breakdown(r.count)}</div>
                    {picking === i && (
                      <div className="imp__picker">
                        <AddExercise
                          onAdd={(id) => {
                            update(i, { exerciseId: id, how: 'manual', include: true, sets: Math.max(1, r.sets) });
                            setPicking(null);
                          }}
                          onClose={() => setPicking(null)}
                        />
                      </div>
                    )}
                  </div>
                  <div className="imp__step">
                    <button type="button" onClick={() => update(i, { sets: Math.max(0, r.sets - 1), include: r.sets - 1 > 0 && r.include })} aria-label={t.removeSet}>
                      <Minus size={13} />
                    </button>
                    <span className="imp__n">{r.sets}</span>
                    <button type="button" onClick={() => update(i, { sets: Math.min(20, r.sets + 1), include: !!r.exerciseId })} aria-label={t.addSet}>
                      <Plus size={13} />
                    </button>
                  </div>
                </li>
              ))}
            </ol>

            <p className="imp__rules">{t.importRules}</p>

            <div className="imp__target">
              <label className="imp__field">
                <span>{t.importTarget}</span>
                <select value={target} onChange={(e) => setTarget(e.target.value)}>
                  {plan.sessions.map((s, i) => (
                    <option key={s.id} value={s.id}>
                      {sessionCode(i)} {s.name}
                    </option>
                  ))}
                  {canCreate && <option value="new">{t.importNew(sessionCode(plan.sessions.length))}</option>}
                </select>
              </label>
              {targetSession?.done && <p className="imp__note">{t.importRedo}</p>}
              {target === 'new' && <p className="imp__note">{t.importNewNote}</p>}
              {day && (
                <label className="imp__day">
                  <input type="checkbox" checked={useDay} onChange={(e) => setUseDay(e.target.checked)} /> {t.importDay(day)}
                </label>
              )}
              {!canCreate && <p className="imp__note">{t.importFull}</p>}
            </div>

            {preview && preview.length > 0 && (
              <section className="reg" aria-label={t.importPreview(code)}>
                <h3 className="reg__title">{t.importPreview(code)}</h3>
                <ul className="reg__list">
                  {preview.map((r, i) => (
                    <RegLine key={`${r.exerciseId}-${i}`} row={r} name={exLabel(r.exerciseId)} lang={lang} />
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
      </div>

      {!editing && parsed.exercises.length > 0 && (
        <div className="imp__foot">
          <button type="button" className="ghost-btn" onClick={onClose}>
            {t.cancel}
          </button>
          <button
            type="button"
            className="primary-btn imp__go"
            onClick={submit}
            disabled={included.length === 0}
          >
            {action}
          </button>
        </div>
      )}
    </dialog>
  );
}

/** Una línea de la vista previa: icono y texto, nunca solo color. */
function RegLine({ row, name, lang }: { row: RegisterRow; name: string; lang: string }) {
  const { t } = useI18n();
  const text =
    row.kind === 'completo' ? `${row.done}, ${t.regFull}`
    : row.kind === 'parcial' ? t.regPartial(row.done, row.planned)
    : row.kind === 'mas' ? t.regMore(row.done, row.planned)
    : row.kind === 'nada' ? t.regNone(row.planned)
    : t.regExtra(row.done);
  const icon =
    row.kind === 'completo' || row.kind === 'mas' ? <Check size={14} />
    : row.kind === 'extra' ? <Plus size={13} strokeWidth={2.6} />
    : row.kind === 'nada' ? <Close size={13} strokeWidth={2.6} />
    : <Alert size={14} />;
  return (
    <li className={`reg__row reg__row--${row.kind}`}>
      <span className="reg__icon" aria-hidden="true">{icon}</span>
      <span className="reg__name" lang={lang}>{name}</span>
      <span className="reg__val">{text}</span>
    </li>
  );
}
