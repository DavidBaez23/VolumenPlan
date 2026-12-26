import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { CATEGORY_LABEL, EQUIP_CATEGORIES, categoryOf, type EquipCategory } from '../data/equipment';
import { EXERCISES, type Exercise } from '../data/exercises';
import { GROUPS, type MuscleId } from '../data/muscles';
import { useI18n } from '../i18n/I18n';
import { useCore } from '../lib/CoreContext';
import { creditText } from '../lib/volume';
import { useFicha } from './FichaContext';
import { Close, Info, Search } from './Icons';

const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Se busca en los dos idiomas a la vez: el nombre de Lyfta, el español y los alias del proyecto.
const INDEX = EXERCISES.map((e) => ({ ex: e, text: normalize([e.name, e.es, ...(e.aka ?? [])].join(' ')), equip: categoryOf(e.id) }));

interface Props {
  onAdd: (exerciseId: string) => void;
  onClose: () => void;
}

/** Buscador del catálogo. Primero los básicos de cualquier gym, luego el resto. Enter añade el primero; Escape cierra. */
export function AddExercise({ onAdd, onClose }: Props) {
  const { t, lang, ex: exLabel, muscle: muscleLabel, group } = useI18n();
  const { mode, muscles, credits } = useCore();
  const openFicha = useFicha();
  const [q, setQ] = useState('');
  const [muscle, setMuscle] = useState<MuscleId | ''>('');
  const [equip, setEquip] = useState<EquipCategory | ''>('');
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();

  useEffect(() => input.current?.focus(), []);

  // Un grupo que el modo de core ya no muestra deja de filtrar.
  const activeMuscle = muscle && muscles.some((m) => m.id === muscle) ? muscle : '';

  const { common, more } = useMemo(() => {
    const tokens = normalize(q).split(/\s+/).filter(Boolean);
    const found = INDEX.filter(
      (r) =>
        tokens.every((tk) => r.text.includes(tk)) &&
        (!activeMuscle || credits(r.ex)[activeMuscle] != null) &&
        (!equip || r.equip === equip),
    ).map((r) => r.ex);
    const byName = (a: Exercise, b: Exercise) => exLabel(a).localeCompare(exLabel(b), lang);
    // Con un músculo elegido: primero los que más le acreditan; a igual crédito, por nombre.
    const order = activeMuscle
      ? (a: Exercise, b: Exercise) => (credits(b)[activeMuscle] ?? 0) - (credits(a)[activeMuscle] ?? 0) || byName(a, b)
      : byName;
    const sorted = found.sort(order);
    return { common: sorted.filter((e) => e.common), more: sorted.filter((e) => !e.common) };
  }, [q, activeMuscle, equip, exLabel, lang, credits]);

  const first = common[0] ?? more[0];
  const total = common.length + more.length;

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && first) onAdd(first.id);
    if (e.key === 'Escape') onClose();
  };

  const option = (ex: Exercise) => {
    const credit = activeMuscle ? credits(ex)[activeMuscle] : undefined;
    const name = exLabel(ex);
    return (
      <li key={ex.id} className="add__row">
        <button type="button" className="add__opt" onClick={() => onAdd(ex.id)}>
          <span className="add__top">
            <span className="add__name" lang={lang}>{name}</span>
            {credit != null && (
              <span className="add__pct" title={t.creditFor(muscleLabel(activeMuscle as MuscleId))}>
                {Math.round(credit * 100)}%
              </span>
            )}
          </span>
          <span className="add__cr">
            {creditText(ex.id, lang, mode)}
            {ex.status === 'estimado' && <span className="est"> · {t.estimated}</span>}
          </span>
        </button>
        <button
          type="button"
          className="add__info"
          onClick={() => openFicha(ex.id, { onAdd: () => onAdd(ex.id) })}
          aria-label={t.seeFichaOf(name)}
          title={t.seeFicha}
        >
          <Info size={16} />
        </button>
      </li>
    );
  };

  const filterLabel = [activeMuscle ? muscleLabel(activeMuscle) : '', equip ? CATEGORY_LABEL[lang][equip] : ''].filter(Boolean).join(', ');

  return (
    <div className="add">
      <div className="add__field">
        <Search size={14} />
        <input
          ref={input}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={onKey}
          placeholder={t.searchExercise}
          aria-label={t.searchExercise}
          aria-controls={listId}
        />
        <button type="button" className="icon-btn" onClick={onClose} aria-label={t.closeSearch}>
          <Close size={14} />
        </button>
      </div>
      <div className="add__filter">
        <select
          value={activeMuscle}
          onChange={(e) => setMuscle(e.target.value as MuscleId | '')}
          onKeyDown={(e) => e.key === 'Escape' && onClose()}
          aria-label={t.filterByMuscle}
        >
          <option value="">{t.allMuscles}</option>
          {GROUPS.map((g) => (
            <optgroup key={g} label={group(g)}>
              {muscles.filter((m) => m.group === g).map((m) => (
                <option key={m.id} value={m.id}>{muscleLabel(m.id)}</option>
              ))}
            </optgroup>
          ))}
        </select>
        <select
          value={equip}
          onChange={(e) => setEquip(e.target.value as EquipCategory | '')}
          onKeyDown={(e) => e.key === 'Escape' && onClose()}
          aria-label={t.filterByEquipment}
        >
          <option value="">{t.allEquipment}</option>
          {EQUIP_CATEGORIES.map((c) => (
            <option key={c} value={c}>{CATEGORY_LABEL[lang][c]}</option>
          ))}
        </select>
        <span className="add__count">{total}</span>
      </div>
      <div className="add__list" id={listId}>
        {common.length > 0 && (
          <section>
            {more.length > 0 && <h4 className="add__section">{t.commonExercises}</h4>}
            <ul>{common.map(option)}</ul>
          </section>
        )}
        {more.length > 0 && (
          <section>
            {common.length > 0 && <h4 className="add__section">{t.moreExercises}</h4>}
            <ul>{more.map(option)}</ul>
          </section>
        )}
        {total === 0 && <p className="add__empty">{t.noMatch(q, filterLabel)}</p>}
      </div>
    </div>
  );
}
