import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { EXERCISES, type Exercise } from '../data/exercises';
import { GROUPS, MUSCLES, type MuscleId } from '../data/muscles';
import { useI18n } from '../i18n/I18n';
import { creditText } from '../lib/volume';
import { Close, Search } from './Icons';

const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Se busca en los dos idiomas a la vez: el nombre de Lyfta, el español y los alias del proyecto.
const INDEX = EXERCISES.map((e) => ({ ex: e, text: normalize([e.name, e.es, ...(e.aka ?? [])].join(' ')) }));

interface Props {
  onAdd: (exerciseId: string) => void;
  onClose: () => void;
}

/** Buscador del catálogo. Primero los básicos de cualquier gym, luego el resto. Enter añade el primero; Escape cierra. */
export function AddExercise({ onAdd, onClose }: Props) {
  const { t, lang, ex: exLabel, muscle: muscleLabel, group } = useI18n();
  const [q, setQ] = useState('');
  const [muscle, setMuscle] = useState<MuscleId | ''>('');
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();

  useEffect(() => input.current?.focus(), []);

  const { common, more } = useMemo(() => {
    const tokens = normalize(q).split(/\s+/).filter(Boolean);
    const found = INDEX.filter((r) => tokens.every((tk) => r.text.includes(tk)) && (!muscle || r.ex.credits[muscle] != null)).map(
      (r) => r.ex,
    );
    const byName = (a: Exercise, b: Exercise) => exLabel(a).localeCompare(exLabel(b), lang);
    // Con un músculo elegido: primero los que más le acreditan; a igual crédito, por nombre.
    const order = muscle ? (a: Exercise, b: Exercise) => (b.credits[muscle] ?? 0) - (a.credits[muscle] ?? 0) || byName(a, b) : byName;
    const sorted = found.sort(order);
    return { common: sorted.filter((e) => e.common), more: sorted.filter((e) => !e.common) };
  }, [q, muscle, exLabel, lang]);

  const first = common[0] ?? more[0];
  const total = common.length + more.length;

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && first) onAdd(first.id);
    if (e.key === 'Escape') onClose();
  };

  const option = (ex: Exercise) => {
    const credit = muscle ? ex.credits[muscle] : undefined;
    return (
      <li key={ex.id}>
        <button type="button" className="add__opt" onClick={() => onAdd(ex.id)}>
          <span className="add__top">
            <span className="add__name" lang={lang}>{exLabel(ex)}</span>
            {credit != null && (
              <span className="add__pct" title={t.creditFor(muscleLabel(muscle as MuscleId))}>
                {Math.round(credit * 100)}%
              </span>
            )}
          </span>
          <span className="add__cr">
            {creditText(ex.id, lang)}
            {ex.status === 'estimado' && <span className="est"> · {t.estimated}</span>}
          </span>
        </button>
      </li>
    );
  };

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
          value={muscle}
          onChange={(e) => setMuscle(e.target.value as MuscleId | '')}
          onKeyDown={(e) => e.key === 'Escape' && onClose()}
          aria-label={t.filterByMuscle}
        >
          <option value="">{t.allMuscles}</option>
          {GROUPS.map((g) => (
            <optgroup key={g} label={group(g)}>
              {MUSCLES.filter((m) => m.group === g).map((m) => (
                <option key={m.id} value={m.id}>{muscleLabel(m.id)}</option>
              ))}
            </optgroup>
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
        {total === 0 && (
          <p className="add__empty">{t.noMatch(q, muscle ? muscleLabel(muscle) : '')}</p>
        )}
      </div>
    </div>
  );
}
