import { BODY_BACK, BODY_FRONT, OUTLINE_BACK, OUTLINE_FRONT, VIEWBOX_BACK, VIEWBOX_FRONT, type BodyRegion } from '../data/bodyMap';
import type { Credits } from '../data/exercises';
import type { MuscleId } from '../data/muscles';
import { useI18n } from '../i18n/I18n';

/** 3 = principal (100 %), 2 = secundario (50–60 %), 1 = asistencia (30 %). */
export type Level = 1 | 2 | 3;
export const levelOf = (credit: number): Level => (credit >= 0.995 ? 3 : credit >= 0.495 ? 2 : 1);

/** Dónde se pinta cada grupo del sistema. El hombro lateral se ve de frente y de espalda; la rotación y la
 * antirrotación, en los oblicuos. La espalda alta/media incluye el trapecio medio e inferior, así que comparte
 * con el trapecio el rombo de la espalda. El aductor del dibujo no se pinta: el sistema no lo mide. */
export const REGIONS: Record<MuscleId, { front?: BodyRegion[]; back?: BodyRegion[] }> = {
  cuad: { front: ['quads'] },
  isq: { back: ['hamstrings'] },
  glu: { back: ['glutes'] },
  pant: { front: ['calves'], back: ['calves'] },
  tib: { front: ['tibialis'] },
  dor: { back: ['lats'] },
  esp: { back: ['scapular', 'trapezius'] },
  trap: { front: ['trapezius'], back: ['trapezius'] },
  lum: { back: ['lowerBack'] },
  pec: { front: ['chest'] },
  hant: { front: ['delts'] },
  hlat: { front: ['delts'], back: ['delts'] },
  hpos: { back: ['delts'] },
  bic: { front: ['biceps'] },
  tri: { front: ['triceps'], back: ['triceps'] },
  ante: { front: ['forearms'], back: ['forearms'] },
  cant: { front: ['obliques'] },
  crot: { front: ['obliques'] },
  abd: { front: ['abs'] },
  obl: { front: ['obliques'] },
};

const SKIN = new Set<BodyRegion>(['head', 'neck', 'hands', 'feet', 'knees', 'ankles']);

/** Nivel de cada región del dibujo: el mayor de los grupos que caen en ella. */
export function regionLevels(credits: Credits) {
  const front = new Map<BodyRegion, Level>();
  const back = new Map<BodyRegion, Level>();
  for (const [id, c] of Object.entries(credits) as [MuscleId, number][]) {
    const lv = levelOf(c);
    for (const r of REGIONS[id].front ?? []) front.set(r, Math.max(front.get(r) ?? 0, lv) as Level);
    for (const r of REGIONS[id].back ?? []) back.set(r, Math.max(back.get(r) ?? 0, lv) as Level);
  }
  return { front, back };
}

function View({ parts, outline, viewBox, levels, caption }: {
  parts: Partial<Record<BodyRegion, string>>;
  outline: string;
  viewBox: string;
  levels: Map<BodyRegion, Level>;
  caption: string;
}) {
  const entries = Object.entries(parts) as [BodyRegion, string][];
  const cls = (r: BodyRegion) => {
    if (r === 'hair') return 'bm-hair';
    if (SKIN.has(r)) return 'bm-skin';
    const lv = levels.get(r);
    return lv ? `bm-l${lv}` : 'bm-off';
  };
  return (
    <figure className="bodymap__view">
      <svg viewBox={viewBox} aria-hidden="true" focusable="false">
        {entries.map(([r, d]) => (
          <path key={r} className={cls(r)} d={d} />
        ))}
        <path className="bm-outline" d={outline} />
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

/** Silueta de frente y de espalda con los músculos que trabaja el ejercicio, en tres tonos de un mismo azul. */
export function BodyMap({ credits, label }: { credits: Credits; label: string }) {
  const { t } = useI18n();
  const { front, back } = regionLevels(credits);
  return (
    <div className="bodymap" role="img" aria-label={label}>
      <View parts={BODY_FRONT} outline={OUTLINE_FRONT} viewBox={VIEWBOX_FRONT} levels={front} caption={t.bodyFront} />
      <View parts={BODY_BACK} outline={OUTLINE_BACK} viewBox={VIEWBOX_BACK} levels={back} caption={t.bodyBack} />
    </div>
  );
}
