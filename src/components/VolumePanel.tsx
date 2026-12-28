import { useMemo, useState, type Dispatch } from 'react';
import { GROUPS, type MuscleId } from '../data/muscles';
import { useCore } from '../lib/CoreContext';
import { sessionColor } from '../lib/colors';
import { contribution, plusLabel, type Hover } from '../lib/hover';
import { sessionCode, type PlanAction } from '../lib/plan';
import type { Plan } from '../lib/types';
import { barScale, fmt, freqLow, weekStatus, weekUrgency, type MuscleVolume } from '../lib/volume';
import { useI18n } from '../i18n/I18n';
import { Reset } from './Icons';
import { MuscleRow, type RowHighlight } from './MuscleRow';
import { TargetEditor } from './TargetEditor';

export type SortMode = 'grupo' | 'falta';

/** Orden de "Lo que falta": primero lo que ni con lo programado llega; una frecuencia corta pesa menos que eso. */
const rank = (mv: MuscleVolume) => weekUrgency(weekStatus(mv)) + (freqLow(mv) ? 50 : 0);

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

/** Cuántas metas difieren de las del sistema (se guardan en este navegador). */
function useCustomTargets(volume: Record<MuscleId, MuscleVolume>) {
  const { muscles } = useCore();
  return muscles.filter((m) => volume[m.id].customTarget).length;
}

/**
 * "Editar metas" junto al orden de la lista; mientras se edita, "Listo".
 * El número del botón avisa de que lo que falta se mide contra metas propias y no contra las del sistema.
 */
export function TargetsButton({ editing, setEditing, volume }: {
  editing: boolean;
  setEditing: (v: boolean) => void;
  volume: Record<MuscleId, MuscleVolume>;
}) {
  const { t } = useI18n();
  const custom = useCustomTargets(volume);
  if (editing) {
    return <button type="button" className="primary-btn targets-btn" onClick={() => setEditing(false)}>{t.done}</button>;
  }
  const note = custom > 0 ? t.customCount(custom) : undefined;
  return (
    <button
      type="button"
      className="ghost-btn ghost-btn--sm targets-btn"
      onClick={() => setEditing(true)}
      title={note}
      aria-label={note ? `${t.editTargets} (${note})` : undefined}
    >
      {t.editTargets}
      {custom > 0 && <span className="targets-btn__n" aria-hidden="true">{custom}</span>}
    </button>
  );
}

/** Solo mientras se editan las metas: qué significa dejar un campo vacío y volver a las del sistema. */
export function TargetsEditBar({ volume, dispatch, onReset }: {
  volume: Record<MuscleId, MuscleVolume>;
  dispatch: Dispatch<PlanAction>;
  onReset: () => void;
}) {
  const { t } = useI18n();
  const custom = useCustomTargets(volume);
  return (
    <div className="targets-bar">
      <span className="targets-bar__hint">{t.targetsHint}</span>
      {custom > 0 && (
        <button type="button" className="link-btn" onClick={() => {
            dispatch({ type: 'resetTargets' });
            onReset();
          }}>
          <Reset size={12} /> {t.resetTargets}
        </button>
      )}
    </div>
  );
}

export function VolumePanel({ plan, volume, hover, setHover, dragging, dispatch, readOnly = false }: Props & { readOnly?: boolean }) {
  const { t } = useI18n();
  const [sort, setSort] = useState<SortMode>('grupo');
  const [editing, setEditing] = useState(false);
  // Cambia al restablecer: obliga a los editores a releer las metas del sistema.
  const [rev, setRev] = useState(0);
  const { mode, custom } = useCore();
  const groups = useSortedGroups(volume, sort);
  const scale = barScale(volume, mode);

  const highlightFor = (id: MuscleId): RowHighlight => {
    if (hover?.kind === 'exercise') {
      const value = contribution(plan.sessions, hover.uid, id, mode, custom);
      return value == null ? { dim: true } : { focusUid: hover.uid, note: t.fromThis(plusLabel(value)) };
    }
    if (hover?.kind === 'muscle' && hover.id === id) return { active: true, focusUid: hover.uid ?? null };
    return {};
  };

  return (
    <aside className="panel" aria-label={t.volumeByMuscle}>
      <h2 className="panel__title">{t.volumeByMuscle}</h2>
      <div className="panel__ctrl">
        <SortToggle sort={sort} onChange={setSort} />
        {!readOnly && <TargetsButton editing={editing} setEditing={setEditing} volume={volume} />}
      </div>
      {editing && !readOnly && <TargetsEditBar volume={volume} dispatch={dispatch} onReset={() => setRev((r) => r + 1)} />}
      <div className="legend">
        {plan.sessions.map((s, i) => (
          <span key={s.id} className="legend__item">
            <span className="legend__swatch" style={{ background: sessionColor(i).fill }} />
            {sessionCode(i)} {s.name}
          </span>
        ))}
      </div>
      <StateLegend />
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
                    stepper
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

/** Sólido = hecho, rayado = en plan, y la línea de la meta. */
export function StateLegend() {
  const { t } = useI18n();
  return (
    <div className="legend legend--state">
      <span className="legend__item"><span className="legend__swatch legend__swatch--done" />{t.legendDone}</span>
      <span className="legend__item"><span className="legend__swatch legend__swatch--plan seg--plan" />{t.legendPlan}</span>
      <span className="legend__item"><span className="legend__min" />{t.minTarget}</span>
    </div>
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
