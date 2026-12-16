import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { EXERCISES } from '../data/exercises';
import { creditText } from '../lib/volume';
import { Close, Search } from './Icons';

const normalize = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const INDEX = EXERCISES.map((e) => ({ ex: e, text: normalize([e.name, ...(e.aka ?? [])].join(' ')) })).sort((a, b) =>
  a.ex.name.localeCompare(b.ex.name, 'es'),
);

interface Props {
  onAdd: (exerciseId: string) => void;
  onClose: () => void;
}

/** Buscador del catálogo de ejercicios. Enter añade el primero; Escape cierra. */
export function AddExercise({ onAdd, onClose }: Props) {
  const [q, setQ] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();

  useEffect(() => input.current?.focus(), []);

  const results = useMemo(() => {
    const tokens = normalize(q).split(/\s+/).filter(Boolean);
    return INDEX.filter((r) => tokens.every((t) => r.text.includes(t))).map((r) => r.ex);
  }, [q]);

  return (
    <div className="add">
      <div className="add__field">
        <Search size={14} />
        <input
          ref={input}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && results[0]) onAdd(results[0].id);
            if (e.key === 'Escape') onClose();
          }}
          placeholder="Buscar ejercicio"
          aria-label="Buscar ejercicio"
          aria-controls={listId}
        />
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Cerrar el buscador">
          <Close size={14} />
        </button>
      </div>
      <ul className="add__list" id={listId}>
        {results.map((ex) => (
          <li key={ex.id}>
            <button type="button" className="add__opt" onClick={() => onAdd(ex.id)}>
              <span className="add__name">{ex.name}</span>
              <span className="add__cr">{creditText(ex.id)}</span>
            </button>
          </li>
        ))}
        {results.length === 0 && <li className="add__empty">Nada coincide con “{q}”.</li>}
      </ul>
    </div>
  );
}
