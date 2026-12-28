/** Techo de cualquier meta semanal. */
export const TARGET_CAP = 60;

/**
 * Mínimo tras pulsar + o − en el editor de metas. null = sin meta.
 * Sube hasta el máximo (nunca lo supera) y, por debajo de 1, queda sin meta.
 */
export function stepMin(min: number | null, max: number | null, dir: 1 | -1): number | null {
  if (dir > 0) {
    const cap = max ?? TARGET_CAP;
    return min == null ? Math.min(1, cap) : Math.min(min + 1, cap);
  }
  if (min == null) return null;
  return min - 1 < 1 ? null : min - 1;
}

/**
 * Máximo tras pulsar + o − en el editor de metas. null = sin techo.
 * Sin mínimo no hay techo. Desde "sin techo", + lo fija en el mínimo; − nunca baja del mínimo.
 */
export function stepMax(min: number | null, max: number | null, dir: 1 | -1): number | null {
  if (min == null) return max;
  if (dir > 0) return max == null ? min : Math.min(max + 1, TARGET_CAP);
  return max == null ? null : Math.max(max - 1, min);
}
