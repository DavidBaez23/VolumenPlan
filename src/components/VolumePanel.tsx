import { useId, useMemo, useState, type Dispatch } from 'react';
import { CORE_MODES } from '../lib/core';
import { GROUPS, type MuscleId } from '../data/muscles';
import { useCore } from '../lib/CoreContext';
import { sessionColor } from '../lib/colors';
import { contribution, plusLabel, type Hover } from '../lib/hover';
import { sessionCode, type PlanAction } from '../lib/plan';
import type { Plan } from '../lib/types';
import { barScale, fmt, freqLow, isCustomTarget, statusOf, urgency, type MuscleVolume } from '../lib/volume';
import { useI18n } from '../i18n/I18n';
import { Reset } from './Icons';
import { MuscleRow, type RowHighlight } from './MuscleRow';
import { TargetEditor } from './TargetEditor';

export type SortMode = 'grupo' | 'falta';

/** Orden de "Lo que falta": primero el volumen que falta; una frecuencia bajo la meta pesa menos que eso. */
const rank = (mv: MuscleVolume) => urgency(statusOf(mv.muscle, mv.total)) + (freqLow(mv) ? 50 : 0);

export function useSortedGroups(volume: Record<MuscleId, MuscleVolume>, sort: SortMode) {
  const { t, group } = useI18n();
  const { muscles } = useCore();
  return useMemo(() => {
    if (sort === 'falta') {
      const rows = muscles.map((m) => volume[m.id]).sort(
        (a, b) => rank(b) - rank(a),
      );
      return [{ key: 'falta', name: t.gapHeading, total: null as number | null, rows }];
    }
    return GROUPS.map((g) => {
      const rows = muscles.filter((m) => m.group === g).map((m) => volume[m.id]);
      return { key: g as string, name: group(g), total: rows.reduce((a, r) => a + r.total, 0) as number | null, rows };
    });
  }, [volume, sort, t, group, muscles]);
}

export function SortToggle({ sort, onChange }: { sort: SortMode; onChange: (s: SortMode) => void }) {
  const { t } = useI18n();
  return (
    <div className="seg-toggle" role="group" aria-label={t.sortLabel}>
      <button type="button" aria-pressed={sort === 'grupo'} onClick={() => onChange('grupo')}>{t.byGroup}</button>
      <button type="button" aria-pressed={sort === 'falta'} onClick={() => onChange('falta')}>{t.byGap}</button>
    </div>
  );
}

interface Props {
  plan: Plan;
  volume: Record<MuscleId, MuscleVolume>;
  hover: Hover;
  setHover: (h: Hover) => void;
  dragging: boolean;
  dispatch: Dispatch<PlanAction>;
}

/** Botones del modo de edición de metas, compartidos por escritorio y teléfono. */
export function TargetsToolbar({ editing, setEditing, volume, dispatch, onReset }: {
  editing: boolean;
  onReset: () => void;
  setEditing: (v: boolean) => void;
  volume: Record<MuscleId, MuscleVolume>;
  dispatch: Dispatch<PlanAction>;
}) {
  const { t } = useI18n();
  const { mode, setMode, muscles } = useCore();
  const coreId = useId();
  const custom = muscles.filter((m) => isCustomTarget(volume[m.id].muscle, mode)).length;
  return (
    <div className="targets-bar">
      {editing ? (
        <>
          <div className="core-mode">
            <span className="core-mode__label" id={coreId}>{t.coreLabel}</span>
            <div className="seg-toggle" role="group" aria-labelledby={coreId}>
              {CORE_MODES.map((m) => (
                <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}>
                  {m === 'simple' ? t.coreSimple : t.coreDetail}
                </button>
              ))}
            </div>
            <span className="core-mode__hint">{t.coreHint}</span>
          </div>
          <span className="targets-bar__hint">{t.targetsHint}</span>
          {custom > 0 && (
            <button type="button" className="link-btn" onClick={() => {
                dispatch({ type: 'resetTargets' });
                onReset();
              }}>
              <Reset size={12} /> {t.resetTargets}
            </button>
          )}
          <button type="button" className="primary-btn" onClick={() => setEditing(false)}>{t.done}</button>
        </>
      ) : (
        <>
          {custom > 0 && <span className="targets-bar__hint">{t.customCount(custom)}</span>}
          <button type="button" className="ghost-btn ghost-btn--sm" onClick={() => setEditing(true)}>{t.editTargets}</button>
        </>
      )}
    </div>
  );
}

export function VolumePanel({ plan, volume, hover, setHover, dragging, dispatch }: Props) {
  const { t } = useI18n();
  const [sort, setSort] = useState<SortMode>('grupo');
  const [editing, setEditing] = useState(false);
  // Cambia al restablecer: obliga a los editores a releer las metas del sistema.
  const [rev, setRev] = useState(0);
  const { mode } = useCore();
  const groups = useSortedGroups(volume, sort);
  const scale = barScale(volume, mode);

  const highlightFor = (id: MuscleId): RowHighlight => {
    if (hover?.kind === 'exercise') {
      const value = contribution(plan.sessions, hover.uid, id, mode);
      return value == null ? { dim: true } : { focusUid: hover.uid, note: t.fromThis(plusLabel(value)) };
    }
    if (hover?.kind === 'muscle' && hover.id === id) return { active: true, focusUid: hover.uid ?? null };
    return {};
  };

  return (
    <aside className="panel" aria-label={t.volumeByMuscle}>
      <div className="panel__head">
        <h2>{t.volumeByMuscle}</h2>
        <SortToggle sort={sort} onChange={setSort} />
      </div>
      <TargetsToolbar editing={editing} setEditing={setEditing} volume={volume} dispatch={dispatch} onReset={() => setRev((r) => r + 1)} />
      <div className="legend">
        {plan.sessions.map((s, i) => (
          <span key={s.id} className="legend__item">
            <span className="legend__swatch" style={{ background: sessionColor(i).fill }} />
            {sessionCode(i)} {s.name}
          </span>
        ))}
        <span className="legend__item"><span className="legend__min" />{t.minTarget}</span>
      </div>
      <FreqLegend />
      {groups.map((g) => (
        <section key={g.key} className="mgroup">
          <h3 className="mgroup__head">
            <span>{g.name}</span>
            {g.total != null && <span className="mgroup__total">{t.nSets(fmt(g.total))}</span>}
          </h3>
          {g.rows.map((mv) => (
            <MuscleRow
              key={mv.muscle.id}
              mv={mv}
              scale={scale}
              highlight={editing ? {} : highlightFor(mv.muscle.id)}
              editor={
                editing ? (
                  <TargetEditor
                    key={`${mv.muscle.id}-${rev}`}
                    muscle={mv.muscle}
                    onChange={(target) => dispatch({ type: 'setTarget', muscle: mv.muscle.id, target })}
                  />
                ) : undefined
              }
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

/** Qué significan los puntos de frecuencia. */
export function FreqLegend() {
  const { t } = useI18n();
  return (
    <div className="legend legend--freq">
      <span className="legend__item"><span className="fdot fdot--cuenta fdot--legend" />{t.legendCounts}</span>
      <span className="legend__item"><span className="fdot fdot--aporta fdot--legend" />{t.legendAdds}</span>
    </div>
  );
}
