import { useEffect, useId, useMemo, useRef, useState, type Dispatch } from 'react';
import { CATEGORY_LABEL, EQUIP_CATEGORIES, equipmentText, type EquipCategory } from '../data/equipment';
import { EXERCISE_BY_ID, EXERCISES, type Exercise } from '../data/exercises';
import { DEMANDING } from '../data/fichas';
import { GROUPS, type MuscleId } from '../data/muscles';
import { useI18n } from '../i18n/I18n';
import type { Lang } from '../i18n/strings';
import { sessionColor } from '../lib/colors';
import { useCore } from '../lib/CoreContext';
import { sessionCode, type PlanAction } from '../lib/plan';
import { searchCatalog } from '../lib/search';
import type { Plan } from '../lib/types';
import { useMediaQuery } from '../lib/useMediaQuery';
import { exerciseFromHash, viewHref } from '../lib/view';
import { creditText, fmt, type MuscleVolume } from '../lib/volume';
import { onlySourceOf, principalMuscle, weekAdds, weekUse, type WeekUse } from '../lib/weekMap';
import ExerciseFicha from './ExerciseFicha';
import { FichaBody, FichaTitle } from './FichaParts';
import { Alert, Search } from './Icons';
import { BodySprite, MiniBody } from './MiniBody';
import { CreditMark } from './CreditMark';

/** Tarjetas que se muestran de una vez; el resto, con "Mostrar más". */
const PAGE = 48;
/** Series con las que entra un ejercicio añadido desde aquí (igual que desde el buscador de una sesión). */
const ADD_SETS = 3;

type Scope = 'all' | 'week';

interface Props {
  plan: Plan;
  volume: Record<MuscleId, MuscleVolume>;
  dispatch: Dispatch<PlanAction>;
  onShowInMap: (muscle: MuscleId) => void;
  variant: 'desktop' | 'phone';
}

const joinList = (items: string[], lang: Lang) =>
  items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} ${lang === 'es' ? 'y' : 'and'} ${items[items.length - 1]}`;

/** Pestaña Ejercicios: el catálogo con su mapa muscular, filtros y la ficha de cada uno con su papel en tu semana. */
export default function LibraryPage({ plan, volume, dispatch, onShowInMap, variant, readOnly = false }: Props & { readOnly?: boolean }) {
  const { t, lang, ex: exLabel, muscle: muscleLabel, group } = useI18n();
  const { muscles, credits } = useCore();
  const wideQuery = useMediaQuery('(min-width: 1100px)');
  const wide = variant === 'desktop' && wideQuery;
  const titleId = useId();

  const [q, setQ] = useState('');
  const [muscle, setMuscle] = useState<MuscleId | ''>('');
  const [equip, setEquip] = useState<EquipCategory | ''>('');
  const [scope, setScope] = useState<Scope>('all');
  const [limit, setLimit] = useState(PAGE);
  const [picked, setPicked] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [added, setAdded] = useState<{ id: string; text: string } | null>(null);
  const asideRef = useRef<HTMLElement>(null);

  const uses = useMemo(() => weekUse(plan.sessions), [plan.sessions]);
  // Orden en que aparecen en la semana: S1 de arriba abajo, luego S2…
  const weekOrder = useMemo(() => {
    const m = new Map<string, number>();
    for (const s of plan.sessions) for (const it of s.items) if (!m.has(it.exerciseId)) m.set(it.exerciseId, m.size);
    return m;
  }, [plan.sessions]);

  // Un grupo que el modo de core ya no muestra deja de filtrar.
  const activeMuscle = muscle && muscles.some((m) => m.id === muscle) ? muscle : '';

  const sections = useMemo(() => {
    const only = scope === 'week' ? new Set(weekOrder.keys()) : undefined;
    const { common, more } = searchCatalog({ q, muscle: activeMuscle, equip, credits, label: exLabel, lang, only });
    if (scope === 'week') {
      const pos = (e: Exercise) => weekOrder.get(e.id) ?? 0;
      const items = [...common, ...more].sort((a, b) =>
        activeMuscle ? (credits(b)[activeMuscle] ?? 0) - (credits(a)[activeMuscle] ?? 0) || pos(a) - pos(b) : pos(a) - pos(b),
      );
      return [{ key: 'week', title: null as string | null, items }];
    }
    const out: { key: string; title: string | null; items: Exercise[] }[] = [];
    if (common.length) out.push({ key: 'common', title: more.length ? t.commonExercises : null, items: common });
    if (more.length) out.push({ key: 'more', title: common.length ? t.moreExercises : null, items: more });
    return out;
  }, [scope, weekOrder, q, activeMuscle, equip, credits, exLabel, lang, t]);

  // Cambiar la búsqueda o un filtro vuelve a la primera página de resultados.
  const filterKey = `${q}|${activeMuscle}|${equip}|${scope}`;
  const [limitKey, setLimitKey] = useState(filterKey);
  if (limitKey !== filterKey) {
    setLimitKey(filterKey);
    setLimit(PAGE);
  }

  const total = sections.reduce((a, s) => a + s.items.length, 0);
  let left = limit;
  const shown = sections
    .map((s) => {
      const items = s.items.slice(0, Math.max(0, left));
      left -= items.length;
      return { ...s, items };
    })
    .filter((s) => s.items.length > 0);
  const shownCount = Math.min(total, limit);

  const first = sections[0]?.items[0]?.id ?? null;
  const selId = picked && EXERCISE_BY_ID[picked] ? picked : first;

  useEffect(() => {
    if (wide) asideRef.current?.scrollTo({ top: 0 });
  }, [selId, wide]);

  const choose = (id: string) => {
    setAdded(null);
    if (wide) setPicked(id);
    else setOpenId(id);
  };

  // "Ver ficha completa" desde la Semana o el Mapa llega como #ejercicios/<id>: se abre esa ficha y la dirección
  // vuelve a #ejercicios, para que recargar no la abra de nuevo.
  useEffect(() => {
    const fromHash = () => {
      const id = exerciseFromHash(window.location.hash);
      if (!id) return;
      history.replaceState(null, '', viewHref('ejercicios'));
      if (!EXERCISE_BY_ID[id]) return;
      setAdded(null);
      if (wide) setPicked(id);
      else setOpenId(id);
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  }, [wide]);

  const add = (exerciseId: string, sessionIndex: number) => {
    const s = plan.sessions[sessionIndex];
    if (!s) return;
    dispatch({ type: 'add', sessionId: s.id, exerciseId, sets: ADD_SETS });
    setAdded({ id: exerciseId, text: t.addedTo(sessionCode(sessionIndex), s.name, ADD_SETS) });
  };

  const weekSection = (id: string) => (
    <WeekSection
      exerciseId={id}
      uses={uses.get(id) ?? []}
      plan={plan}
      volume={volume}
      onAdd={(i) => add(id, i)}
      onShowMap={onShowInMap}
      added={added?.id === id ? added.text : ''}
      joinList={(items) => joinList(items, lang)}
      readOnly={readOnly}
    />
  );

  const filterLabel = [activeMuscle ? muscleLabel(activeMuscle) : '', equip ? CATEGORY_LABEL[lang][equip] : ''].filter(Boolean).join(', ');
  const empty = scope === 'week' && weekOrder.size === 0 ? t.libEmptyWeek : t.noMatch(q, filterLabel);

  const list = (
    <>
      <div className="lib__head">
        <h2>{t.libTitle}</h2>
        <p>{t.libIntro(EXERCISES.length, weekOrder.size)}</p>
      </div>
      <div className="lib__filters">
        <label className="lib__search">
          <Search size={16} />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={variant === 'phone' ? t.searchExercise : t.libSearch} aria-label={t.libSearch} />
        </label>
        <select className="lib__select" value={activeMuscle} onChange={(e) => setMuscle(e.target.value as MuscleId | '')} aria-label={t.filterByMuscle}>
          <option value="">{t.allMuscles}</option>
          {GROUPS.map((g) => (
            <optgroup key={g} label={group(g)}>
              {muscles.filter((m) => m.group === g).map((m) => (
                <option key={m.id} value={m.id}>{muscleLabel(m.id)}</option>
              ))}
            </optgroup>
          ))}
        </select>
        <select className="lib__select" value={equip} onChange={(e) => setEquip(e.target.value as EquipCategory | '')} aria-label={t.filterByEquipment}>
          <option value="">{t.allEquipment}</option>
          {EQUIP_CATEGORIES.map((c) => (
            <option key={c} value={c}>{CATEGORY_LABEL[lang][c]}</option>
          ))}
        </select>
        <div className="seg-toggle lib__scope" role="group" aria-label={t.libScope}>
          <button type="button" aria-pressed={scope === 'all'} onClick={() => setScope('all')}>{t.libAll}</button>
          <button type="button" aria-pressed={scope === 'week'} onClick={() => setScope('week')}>{t.libWeek}</button>
        </div>
      </div>

      {total === 0 && <p className="lib__empty">{empty}</p>}
      {shown.map((s) => (
        <section key={s.key} className="lib__section" aria-label={s.title ?? t.libTitle}>
          {s.title && <h3 className="lib__sectitle">{s.title}</h3>}
          <ul className="lgrid">
            {s.items.map((ex) => (
              <Card
                key={ex.id}
                ex={ex}
                uses={uses.get(ex.id)}
                selected={wide ? ex.id === selId : undefined}
                opensDialog={!wide}
                onChoose={() => choose(ex.id)}
              />
            ))}
          </ul>
        </section>
      ))}
      {total > 0 && (
        <div className="lib__more">
          <span>{t.libShowing(shownCount, total)}</span>
          {shownCount < total && (
            <button type="button" className="ghost-btn" onClick={() => setLimit((l) => l + PAGE)}>
              {t.libMore(Math.min(PAGE, total - shownCount))}
            </button>
          )}
        </div>
      )}
    </>
  );

  const dialog = openId && !wide && (
    <ExerciseFicha key={openId} exerciseId={openId} onClose={() => setOpenId(null)} extra={weekSection(openId)} />
  );

  if (variant === 'phone') {
    return (
      <div className="phone__page lib--phone">
        <BodySprite />
        {list}
        {dialog}
      </div>
    );
  }

  const selEx = selId ? EXERCISE_BY_ID[selId] : null;
  return (
    <main className="lib">
      <BodySprite />
      <div className="lib__main">{list}</div>
      {wide && selEx && (
        <aside className="lib__detail" ref={asideRef} aria-labelledby={titleId}>
          <div className="lib__detailhead">
            <FichaTitle ex={selEx} titleId={titleId} />
          </div>
          <FichaBody exerciseId={selEx.id} stacked extra={weekSection(selEx.id)} />
        </aside>
      )}
      {dialog}
    </main>
  );
}

function Card({ ex, uses, selected, opensDialog, onChoose }: {
  ex: Exercise;
  uses?: WeekUse[];
  selected?: boolean;
  opensDialog: boolean;
  onChoose: () => void;
}) {
  const { t, lang, ex: exLabel } = useI18n();
  const { mode, credits, custom } = useCore();
  const equip = equipmentText(ex.id, lang);
  const demanding = DEMANDING.has(ex.id);
  return (
    <li>
      <button
        type="button"
        className={`lcard${selected ? ' is-selected' : ''}`}
        aria-pressed={selected}
        aria-haspopup={opensDialog ? 'dialog' : undefined}
        onClick={onChoose}
      >
        <MiniBody credits={credits(ex)} />
        <span className="lcard__name" lang={lang}>{exLabel(ex)}</span>
        <span className="lcard__cr">
          {creditText(ex.id, lang, mode, custom)}
          <CreditMark ex={ex} />
        </span>
        {equip && <span className="lcard__eq">{equip}</span>}
        {(uses || demanding) && (
          <span className="lcard__tags">
            {uses && (
              <span className="lcard__week">
                <span className="sr-only">{t.inYourWeek}: </span>
                {uses.map((u) => {
                  const c = sessionColor(u.sessionIndex);
                  return (
                    <span key={u.sessionIndex} className="lcard__chip" style={{ background: c.fill, color: c.ink }}>
                      {t.weekChip(sessionCode(u.sessionIndex), u.sets)}
                    </span>
                  );
                })}
                <span className="lcard__unit">{t.setsWord}</span>
              </span>
            )}
            {demanding && (
              <span className="lcard__warn">
                <Alert size={12} /> {t.demandingTag}
              </span>
            )}
          </span>
        )}
      </button>
    </li>
  );
}

function WeekSection({ exerciseId, uses, plan, volume, onAdd, onShowMap, added, joinList, readOnly }: {
  exerciseId: string;
  uses: WeekUse[];
  plan: Plan;
  volume: Record<MuscleId, MuscleVolume>;
  onAdd: (sessionIndex: number) => void;
  onShowMap: (muscle: MuscleId) => void;
  added: string;
  joinList: (items: string[]) => string;
  readOnly: boolean;
}) {
  const { t, short, muscle } = useI18n();
  const { credits } = useCore();
  const c = credits(exerciseId);
  const adds = uses.length > 0 ? weekAdds(uses, c) : [];
  const only = uses.length > 0 ? onlySourceOf(exerciseId, volume, c) : [];
  const principal = principalMuscle(c);
  return (
    <section className="ficha__section libweek" aria-label={t.inYourWeek}>
      <h3>{t.inYourWeek}</h3>
      {uses.length > 0 ? (
        <ul className="libweek__uses">
          {uses.map((u) => {
            const s = plan.sessions[u.sessionIndex];
            const col = sessionColor(u.sessionIndex);
            return (
              <li key={u.sessionIndex}>
                <span className="chip" style={{ background: col.fill, color: col.ink }}>{sessionCode(u.sessionIndex)}</span>
                <span className="libweek__session">{s?.name}</span>
                <span className="libweek__sets">{t.weekRow(u.sets)}</span>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="libweek__none">{t.notInWeek}</p>
      )}
      {adds.length > 0 && (
        <p className="libweek__adds">
          <strong>{t.addsToWeek}:</strong> {adds.map(([m, v]) => `${short(m)} +${fmt(v)}`).join(', ')}
        </p>
      )}
      {only.length > 0 && <p className="libweek__only">{t.onlySource(joinList(only.map((m) => muscle(m))))}</p>}
      <div className="libweek__actions">
        {!readOnly && <span>{t.addTo}</span>}
        {!readOnly && plan.sessions.map((s, i) => (
          <button
            key={s.id}
            type="button"
            className="move-btn"
            style={{ background: sessionColor(i).fill, color: sessionColor(i).ink }}
            aria-label={t.addToSession(sessionCode(i), s.name)}
            title={t.addToSession(sessionCode(i), s.name)}
            onClick={() => onAdd(i)}
          >
            {sessionCode(i)}
          </button>
        ))}
        {principal && (
          <button type="button" className="ghost-btn libweek__map" onClick={() => onShowMap(principal)}>
            {t.showInMap}
          </button>
        )}
      </div>
      <p className="libweek__added" role="status">{added}</p>
    </section>
  );
}
