import { BODY_BACK, BODY_FRONT, OUTLINE_BACK, OUTLINE_FRONT, type BodyRegion } from '../data/bodyMap';
import type { MuscleId } from '../data/muscles';
import { useI18n } from '../i18n/I18n';
import { BODY_HAIR, BODY_OFF, BODY_SKIN, REGIONS, SKIN, type BodyView } from '../lib/bodyRegions';
import type { WeekKind } from '../lib/volume';
import { FIG_CENTER, FIG_TRANSFORM, LABEL_BOX, MAP_H, MAP_W, PLAN_ONLY_FILL, placeLabels, type MapFills } from '../lib/weekMap';
import { Alert, ArrowUp, Check, Clock } from './Icons';

/** Lo que dice la etiqueta de un grupo. `kind` decide el icono del estado; 'pct' (vista de una sesión) no lleva. */
export interface MuscleLabel {
  id: MuscleId;
  name: string;
  value: string;
  status: string;
  kind: WeekKind | 'pct';
  color: string;
}

export function StatusIcon({ kind, size = 12 }: { kind: MuscleLabel['kind']; size?: number }) {
  if (kind === 'falta') return <Alert size={size} className="ico-falta" />;
  if (kind === 'zona') return <Check size={size} className="ico-zona" />;
  if (kind === 'pasa') return <ArrowUp size={size} className="ico-pasa" />;
  if (kind === 'plan') return <Clock size={size} className="ico-plan" />;
  return null;
}

interface FigureProps {
  view: BodyView;
  fills: MapFills;
  titles: Partial<Record<BodyRegion, string>>;
  selected: MuscleId | null;
  hovered: MuscleId | null;
  onPick: (view: BodyView, region: BodyRegion) => void;
}

/** Rayado de lo que solo está en plan: gris del cuerpo con franjas azul claro (lo usa PLAN_ONLY_FILL). */
function PlanPattern() {
  return (
    <defs>
      <pattern id="vp-map-plan" patternUnits="userSpaceOnUse" width="18" height="18" patternTransform="rotate(45)">
        <rect width="18" height="18" fill={BODY_OFF} />
        <rect width="8" height="18" fill="#9cc4f6" />
      </pattern>
    </defs>
  );
}

/** Una figura del dibujo con las regiones pintadas. Tocar una región elige su músculo; el elegido va contorneado. */
function Figure({ view, fills, titles, selected, hovered, onPick }: FigureProps) {
  const parts = view === 'front' ? BODY_FRONT : BODY_BACK;
  const paint = fills[view];
  const ring = (id: MuscleId | null) => (id ? REGIONS[id][view] ?? [] : []);
  return (
    <>
      {(Object.entries(parts) as [BodyRegion, string][]).map(([r, d]) => {
        const owned = paint.has(r);
        const fill = r === 'hair' ? BODY_HAIR : SKIN.has(r) ? BODY_SKIN : paint.get(r) ?? BODY_OFF;
        return (
          <path key={r} d={d} fill={fill} className={owned ? 'wfig__r is-pick' : 'wfig__r'} onClick={owned ? () => onPick(view, r) : undefined}>
            {titles[r] && <title>{titles[r]}</title>}
          </path>
        );
      })}
      <path className="wfig__outline" d={view === 'front' ? OUTLINE_FRONT : OUTLINE_BACK} />
      {hovered !== selected && ring(hovered).map((r) => <path key={`h-${r}`} className="wfig__hover" d={parts[r]!} />)}
      {ring(selected).map((r) => <path key={`s-${r}`} className="wfig__sel" d={parts[r]!} />)}
    </>
  );
}

interface MapProps {
  fills: MapFills;
  labels: MuscleLabel[];
  selected: MuscleId | null;
  hovered: MuscleId | null;
  onHover: (id: MuscleId | null) => void;
  onSelect: (id: MuscleId) => void;
  onPick: (view: BodyView, region: BodyRegion) => void;
  titles: Record<BodyView, Partial<Record<BodyRegion, string>>>;
}

const px = (v: number) => `${(v / MAP_W) * 100}%`;
const py = (v: number) => `${(v / MAP_H) * 100}%`;

/** Mapa grande: frente y espalda con una etiqueta por músculo y su línea al dibujo, todo a escala del ancho. */
export function LabeledMap({ fills, labels, selected, hovered, onHover, onSelect, onPick, titles }: MapProps) {
  const { t } = useI18n();
  const byId = new Map(labels.map((l) => [l.id, l]));
  const placed = placeLabels(labels.map((l) => l.id));
  return (
    <div className="wmap">
      <svg className="wmap__svg" viewBox={`0 0 ${MAP_W} ${MAP_H}`} aria-hidden="true" focusable="false">
        <PlanPattern />
        <g transform={FIG_TRANSFORM.front}>
          <Figure view="front" fills={fills} titles={titles.front} selected={selected} hovered={hovered} onPick={onPick} />
        </g>
        <g transform={FIG_TRANSFORM.back}>
          <Figure view="back" fills={fills} titles={titles.back} selected={selected} hovered={hovered} onPick={onPick} />
        </g>
        {placed.map((p) => {
          const box = LABEL_BOX[p.column];
          const on = p.id === selected || p.id === hovered;
          return (
            <g key={p.id} className={on ? 'wmap__lead is-on' : 'wmap__lead'}>
              <polyline points={`${p.ax},${p.ay} ${box.elbow},${p.y} ${box.edge},${p.y}`} />
              <circle cx={p.ax} cy={p.ay} r={on ? 4 : 3} />
            </g>
          );
        })}
      </svg>
      <span className="wmap__cap" style={{ left: px(FIG_CENTER.front) }}>{t.bodyFront}</span>
      <span className="wmap__cap" style={{ left: px(FIG_CENTER.back) }}>{t.bodyBack}</span>
      {placed.map((p) => {
        const l = byId.get(p.id)!;
        const box = LABEL_BOX[p.column];
        return (
          <button
            key={p.id}
            type="button"
            className={`wlabel wlabel--${box.align}`}
            style={{ left: px(box.x), top: py(p.y), width: px(box.w) }}
            aria-pressed={p.id === selected}
            onClick={() => onSelect(p.id)}
            onMouseEnter={() => onHover(p.id)}
            onMouseLeave={() => onHover(null)}
            onFocus={() => onHover(p.id)}
            onBlur={() => onHover(null)}
          >
            <span className="wlabel__name">
              <i
                className={l.color === PLAN_ONLY_FILL ? 'wlabel__sw is-plan' : 'wlabel__sw'}
                style={l.color === PLAN_ONLY_FILL ? undefined : { background: l.color }}
                aria-hidden="true"
              />
              {l.name}
            </span>
            <span className="wlabel__val">
              <span>{l.value}</span>
              <span className="wlabel__st"><StatusIcon kind={l.kind} size={11} /> {l.status}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** Frente y espalda sin etiquetas, para el teléfono y las ventanas angostas. */
export function CompactMap({ fills, selected, hovered, onPick, titles }: Omit<MapProps, 'labels' | 'onHover' | 'onSelect'>) {
  const { t } = useI18n();
  return (
    <div className="wmap wmap--compact">
      <svg className="wmap__svg" viewBox="40 90 1368 1265" aria-hidden="true" focusable="false">
        <PlanPattern />
        <Figure view="front" fills={fills} titles={titles.front} selected={selected} hovered={hovered} onPick={onPick} />
        <Figure view="back" fills={fills} titles={titles.back} selected={selected} hovered={hovered} onPick={onPick} />
      </svg>
      <span className="wmap__cap" style={{ left: '23.5%' }}>{t.bodyFront}</span>
      <span className="wmap__cap" style={{ left: '76.5%' }}>{t.bodyBack}</span>
    </div>
  );
}
