import { describe, expect, it } from 'vitest';
import { DEFAULT_PLAN } from '../data/defaultPlan';
import { EXERCISE_BY_ID, EXERCISES } from '../data/exercises';
import { creditsOf } from './core';
import { addableMuscles, EDITABLE, isEditable, principalOf, resetCredits, sanitizeCustom, setCredit } from './credits';
import { computeVolume, creditText } from './volume';
import type { Session } from './types';

const session = (exerciseId: string, sets: number): Session => ({ id: 's', name: 'S', day: '', items: [{ uid: 'a', exerciseId, sets }] });

describe('créditos ajustados', () => {
  it('solo se ajustan los 89 ejercicios que reparten entre varios músculos', () => {
    expect(EDITABLE.length).toBe(89);
    expect(EXERCISES.length - EDITABLE.length).toBe(93);
    expect(isEditable(EXERCISE_BY_ID.jalon)).toBe(true);
    expect(isEditable(EXERCISE_BY_ID.legExt)).toBe(false);
    expect(isEditable(EXERCISE_BY_ID.pantorrillaPie)).toBe(false);
    expect(setCredit({}, 'legExt', 'glu', 0.3)).toEqual({});
  });

  it('el principal no se cambia ni se quita', () => {
    expect(principalOf(EXERCISE_BY_ID.jalon)).toBe('dor');
    expect(setCredit({}, 'jalon', 'dor', 0)).toEqual({});
    expect(setCredit({}, 'hipThrust', 'glu', 0.5)).toEqual({});
  });

  it('quitar, subir y añadir; si vuelve a ser el del sistema, se borra', () => {
    let c = setCredit({}, 'jalon', 'esp', 0);
    expect(c.jalon).toEqual({ dor: 1, bic: 0.5 });
    c = setCredit(c, 'jalon', 'esp', 0.3);
    expect(c).toEqual({});
    c = setCredit({}, 'hipThrust', 'cuad', 0.3);
    expect(c.hipThrust).toEqual({ glu: 1, isq: 0.3, cuad: 0.3 });
    expect(resetCredits(c, 'hipThrust')).toEqual({});
  });

  it('no pasa de 60, va en los pasos del sistema y no añade rotación ni antirrotación', () => {
    expect(setCredit({}, 'shrugs', 'esp', 1).shrugs).toEqual({ trap: 1, esp: 0.6 });
    expect(setCredit({}, 'shrugs', 'esp', 0.42).shrugs).toEqual({ trap: 1, esp: 0.5 });
    expect(setCredit({}, 'shrugs', 'crot', 0.3)).toEqual({});
    expect(addableMuscles(EXERCISE_BY_ID.shrugs, {})).not.toContain('crot');
    expect(addableMuscles(EXERCISE_BY_ID.shrugs, {})).not.toContain('trap');
  });

  it('lo guardado se limpia con las mismas reglas', () => {
    const c = sanitizeCustom({ jalon: { dor: 0.2, bic: 0.5 }, legExt: { cuad: 1, glu: 0.5 }, nada: { dor: 1 }, shrugs: { trap: 1, esp: 'x' } });
    expect(c).toEqual({ jalon: { dor: 1, bic: 0.5 }, shrugs: { trap: 1 } });
    expect(sanitizeCustom('basura')).toEqual({});
  });

  it('los créditos ajustados mandan en el volumen y en el texto', () => {
    const c = setCredit({}, 'jalon', 'bic', 0);
    expect(creditsOf('jalon', 'simple', c)).toEqual({ dor: 1, esp: 0.3 });
    expect(creditText('jalon', 'es', 'simple', c)).toBe('Dorsales · Esp. alta 30');
    const v = computeVolume([session('jalon', 4)], undefined, 'simple', c);
    expect(v.bic.total).toBe(0);
    expect(v.dor.total).toBe(4);
  });

  it('frecuencia: solo cambia si el crédito cruza el 50', () => {
    // Hip Thrust, 4 series: isquios al 30 suma 1.2 de volumen y no cuenta la sesión.
    let v = computeVolume([session('hipThrust', 4)], undefined, 'simple');
    expect(v.isq.freq.count).toBe(0);
    const c = setCredit({}, 'hipThrust', 'isq', 0.5);
    v = computeVolume([session('hipThrust', 4)], undefined, 'simple', c);
    expect(v.isq.total).toBe(2);
    expect(v.isq.freq.count).toBe(1);
    // Jalón, 4 series: bíceps al 50 cuenta la sesión; quitarlo la saca. La espalda alta al 30 nunca contaba.
    v = computeVolume([session('jalon', 4)], undefined, 'simple');
    expect(v.bic.freq.count).toBe(1);
    expect(v.esp.freq.count).toBe(0);
    v = computeVolume([session('jalon', 4)], undefined, 'simple', setCredit({}, 'jalon', 'bic', 0));
    expect(v.bic.freq.count).toBe(0);
    // El principal siempre cuenta igual.
    expect(v.dor.freq.count).toBe(1);
  });

  it('la semana de ejemplo da lo mismo sin ajustes', () => {
    expect(computeVolume(DEFAULT_PLAN.sessions, undefined, 'simple', {})).toEqual(computeVolume(DEFAULT_PLAN.sessions, undefined, 'simple'));
  });
});
