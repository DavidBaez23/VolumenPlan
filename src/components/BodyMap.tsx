import { BODY_BACK, BODY_FRONT, OUTLINE_BACK, OUTLINE_FRONT, VIEWBOX_BACK, VIEWBOX_FRONT, type BodyRegion } from '../data/bodyMap';
import type { Credits } from '../data/exercises';
import { useI18n } from '../i18n/I18n';
import { regionLevels, SKIN, type Level } from '../lib/bodyRegions';

export { levelOf, REGIONS, regionLevels, type Level } from '../lib/bodyRegions';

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
