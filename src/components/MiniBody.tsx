import type { CSSProperties } from 'react';
import { BODY_BACK, BODY_FRONT, OUTLINE_BACK, OUTLINE_FRONT, type BodyRegion } from '../data/bodyMap';
import type { Credits } from '../data/exercises';
import { BODY_HAIR, BODY_OFF, BODY_SKIN, LEVEL_FILL, regionLevels, SKIN } from '../lib/bodyRegions';

const FRONT_ID = 'vp-mini-front';
const BACK_ID = 'vp-mini-back';

function Group({ id, parts, outline, prefix }: { id: string; parts: Partial<Record<BodyRegion, string>>; outline: string; prefix: 'f' | 'b' }) {
  return (
    <g id={id}>
      {(Object.entries(parts) as [BodyRegion, string][]).map(([r, d]) => (
        <path
          key={r}
          d={d}
          // Cada región toma su color de una variable de la tarjeta (--f-chest, --b-lats…); sin ella, gris.
          style={{ fill: r === 'hair' ? BODY_HAIR : SKIN.has(r) ? BODY_SKIN : `var(--${prefix}-${r}, ${BODY_OFF})` }}
          stroke="#ffffff"
          strokeWidth={6}
          strokeLinejoin="round"
        />
      ))}
      <path d={outline} fill="none" stroke="#b3bcc8" strokeWidth={1} vectorEffect="non-scaling-stroke" />
    </g>
  );
}

/**
 * Las dos siluetas una sola vez por página. Cada mapa pequeño las reutiliza con <use> y solo cambia variables
 * de color: la biblioteca muestra decenas de tarjetas sin repetir el dibujo entero en cada una.
 */
export function BodySprite() {
  return (
    <svg className="sprite" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <Group id={FRONT_ID} parts={BODY_FRONT} outline={OUTLINE_FRONT} prefix="f" />
        <Group id={BACK_ID} parts={BODY_BACK} outline={OUTLINE_BACK} prefix="b" />
      </defs>
    </svg>
  );
}

/** Mapa muscular pequeño de un ejercicio (frente y espalda), con los tres tonos de la ficha. Necesita <BodySprite />. */
export function MiniBody({ credits }: { credits: Credits }) {
  const { front, back } = regionLevels(credits);
  const vars: Record<string, string> = {};
  for (const [r, lv] of front) vars[`--f-${r}`] = LEVEL_FILL[lv];
  for (const [r, lv] of back) vars[`--b-${r}`] = LEVEL_FILL[lv];
  return (
    <svg className="mini" viewBox="40 90 1368 1265" aria-hidden="true" focusable="false" style={vars as CSSProperties}>
      <use href={`#${FRONT_ID}`} />
      <use href={`#${BACK_ID}`} />
    </svg>
  );
}
