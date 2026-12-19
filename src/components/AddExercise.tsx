import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { EXERCISES } from '../data/exercises';
import { GROUPS, MUSCLES, MUSCLE_BY_ID, type MuscleId } from '../data/muscles';
import { creditText } from '../lib/volume';
import { Close, Search } from './Icons';

const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const INDEX = EXERCISES.map((e) => ({ ex: e, text: normalize([e.name, ...(e.aka ?? [])].join(' ')) })).sort((a, b) =>
  a.ex.name.localeCompare(b.ex.name, 'en'),
);

interface Props {
  onAdd: (exerciseId: string) => void;
  onClose: () => void;
}

/** Buscador del catálogo: por nombre (de Lyfta o del proyecto) y por grupo muscular. Enter añade el primero; Escape cierra. */
export function AddExercise({ onAdd, onClose }: Props) {
  const [q, setQ] = useState('');
  const [muscle, setMuscle] = useState<MuscleId | ''>('');
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();

  useEffect(() => input.current?.focus(), []);

  const results = useMemo(() => {
    const tokens = normalize(q).split(/\s+/).filter(Boolean);
    const found = INDEX.filter((r) => tokens.every((t) => r.text.includes(t)) && (!muscle || r.ex.credits[muscle] != null)).map(
      (r) => r.ex,
    );
    if (!muscle) return found;
    // Con un músculo elegido: primero los que más le acreditan, y los confirmados antes que los estimados.
    return found.slice().sort(
      (a, b) =>
        (b.credits[muscle] ?? 0) - (a.credits[muscle] ?? 0) ||
        Number(a.status === 'estimado') - Number(b.status === 'estimado') ||
        a.name.localeCompare(b.name, 'en'),
    );
  }, [q, muscle]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && results[0]) onAdd(results[0].id);
    if (e.key === 'Escape') onClose();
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
          placeholder="Buscar ejercicio"
          aria-label="Buscar ejercicio"
          aria-controls={listId}
        />
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Cerrar el buscador">
          <Close size={14} />
        </button>
      </div>
      <div className="add__filter">
        <select
          value={muscle}
          onChange={(e) => setMuscle(e.target.value as MuscleId | '')}
          onKeyDown={(e) => e.key === 'Escape' && onClose()}
          aria-label="Filtrar por grupo muscular"
        >
          <option value="">Todos los músculos</option>
          {GROUPS.map((g) => (
            <optgroup key={g} label={g}>
              {MUSCLES.filter((m) => m.group === g).map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </optgroup>
          ))}
        </select>
        <span className="add__count">{results.length}</span>
      </div>
      <ul className="add__list" id={listId}>
        {results.map((ex) => {
          const credit = muscle ? ex.credits[muscle] : undefined;
          return (
            <li key={ex.id}>
              <button type="button" className="add__opt" onClick={() => onAdd(ex.id)}>
                <span className="add__top">
                  <span className="add__name">{ex.name}</span>
                  {credit != null && (
                    <span className="add__pct" title={`Crédito para ${MUSCLE_BY_ID[muscle as MuscleId].name}`}>
                      {Math.round(credit * 100)}%
                    </span>
                  )}
                </span>
                <span className="add__cr">
                  {creditText(ex.id)}
                  {ex.status === 'estimado' && <span className="est"> · estimado</span>}
                </span>
              </button>
            </li>
          );
        })}
        {results.length === 0 && (
          <li className="add__empty">
            Nada coincide{q ? ` con “${q}”` : ''}{muscle ? ` para ${MUSCLE_BY_ID[muscle].name}` : ''}.
          </li>
        )}
      </ul>
    </div>
  );
}
