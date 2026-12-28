import { describe, expect, it } from 'vitest';
import { stepMax, stepMin, TARGET_CAP } from './targetStep';

describe('botones de las metas', () => {
  it('el mínimo nunca pasa del máximo', () => {
    expect(stepMin(5, 6, 1)).toBe(6);
    expect(stepMin(6, 6, 1)).toBe(6);
    expect(stepMin(5.5, 6, 1)).toBe(6);
  });

  it('el máximo nunca baja del mínimo', () => {
    expect(stepMax(10, 11, -1)).toBe(10);
    expect(stepMax(10, 10, -1)).toBe(10);
  });

  it('sin techo, + lo fija en el mínimo y − no hace nada', () => {
    expect(stepMax(14, null, 1)).toBe(14);
    expect(stepMax(14, null, -1)).toBeNull();
  });

  it('sin mínimo no hay techo que mover', () => {
    expect(stepMax(null, null, 1)).toBeNull();
    expect(stepMax(null, null, -1)).toBeNull();
  });

  it('por debajo de 1 el mínimo queda sin meta, y desde ahí + empieza en 1', () => {
    expect(stepMin(1, 4, -1)).toBeNull();
    expect(stepMin(null, null, 1)).toBe(1);
    expect(stepMin(null, null, -1)).toBeNull();
  });

  it('nada pasa del tope', () => {
    expect(stepMin(TARGET_CAP, null, 1)).toBe(TARGET_CAP);
    expect(stepMax(10, TARGET_CAP, 1)).toBe(TARGET_CAP);
  });
});
