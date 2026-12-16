import { useMemo, useState } from 'react';
import { GROUPS, MUSCLES, type MuscleId } from '../data/muscles';
import { sessionColor } from '../lib/colors';
import { contribution, plusLabel, type Hover } from '../lib/hover';
import { sessionCode } from '../lib/plan';
import type { Plan } from '../lib/types';
import { barScale, fmt, statusOf, urgency, type MuscleVolume } from '../lib/volume';
import { MuscleRow, type RowHighlight } from './MuscleRow';

export type SortMode = 'grupo' | 'falta';

export function useSortedGroups(volume: Record<MuscleId, MuscleVolume>, sort: SortMode) {
  return useMemo(() => {
    if (sort === 'falta') {
      const rows = MUSCLES.map((m) => volume[m.id]).sort(
        (a, b) => urgency(statusOf(b.muscle, b.total)) - urgency(statusOf(a.muscle, a.total)),
      );
      return [{ name: 'De lo que más falta a lo que menos', total: null as number | null, rows }];
    }
    return GROUPS.map((g) => {
      const rows = MUSCLES.filter((m) => m.group === g).map((m) => volume[m.id]);
      return { name: g as string, total: rows.reduce((a, r) => a + r.total, 0) as number | null, rows };
    });
  }, [volume, sort]);
}

export function SortToggle({ sort, onChange }: { sort: SortMode; onChange: (s: SortMode) => void }) {
  return (
    <div className="seg-toggle" role="group" aria-label="Orden de la lista">
      <button type="button" aria-pressed={sort === 'grupo'} onClick={() => onChange('grupo')}>Por grupo</button>
      <button type="button" aria-pressed={sort === 'falta'} onClick={() => onChange('falta')}>Lo que falta</button>
    </div>
  );
}

interface Props {
  plan: Plan;
  volume: Record<MuscleId, MuscleVolume>;
  hover: Hover;
  setHover: (h: Hover) => void;
  dragging: boolean;
}

export function VolumePanel({ plan, volume, hover, setHover, dragging }: Props) {
  const [sort, setSort] = useState<SortMode>('grupo');
  const groups = useSortedGroups(volume, sort);
  const scale = barScale(volume);

  const highlightFor = (id: MuscleId): RowHighlight => {
    if (hover?.kind === 'exercise') {
      const value = contribution(plan.sessions, hover.uid, id);
      return value == null ? { dim: true } : { focusUid: hover.uid, note: `${plusLabel(value)} de este` };
    }
    if (hover?.kind === 'muscle' && hover.id === id) return { active: true, focusUid: hover.uid ?? null };
    return {};
  };

  return (
    <aside className="panel" aria-label="Volumen por músculo">
      <div className="panel__head">
        <h2>Volumen por músculo</h2>
        <SortToggle sort={sort} onChange={setSort} />
      </div>
      <div className="legend">
        {plan.sessions.map((s, i) => (
          <span key={s.id} className="legend__item">
            <span className="legend__swatch" style={{ background: sessionColor(i).fill }} />
            {sessionCode(i)} {s.name}
          </span>
        ))}
        <span className="legend__item"><span className="legend__min" />Meta mínima</span>
      </div>
      {groups.map((g) => (
        <section key={g.name} className="mgroup">
          <h3 className="mgroup__head">
            <span>{g.name}</span>
            {g.total != null && <span className="mgroup__total">{fmt(g.total)} series</span>}
          </h3>
          {g.rows.map((mv) => (
            <MuscleRow
              key={mv.muscle.id}
              mv={mv}
              scale={scale}
              highlight={highlightFor(mv.muscle.id)}
              onEnter={() => !dragging && setHover({ kind: 'muscle', id: mv.muscle.id })}
              onLeave={() => setHover(null)}
              onPartEnter={(uid) => !dragging && setHover({ kind: 'muscle', id: mv.muscle.id, uid })}
              onPartLeave={() => setHover({ kind: 'muscle', id: mv.muscle.id })}
            />
          ))}
        </section>
      ))}
    </aside>
  );
}
