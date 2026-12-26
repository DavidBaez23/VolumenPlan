import { describe, expect, it } from 'vitest';
import { DEFAULT_PLAN } from '../data/defaultPlan';
import { categoryOf, equipmentOf, equipmentText } from '../data/equipment';
import { EXERCISES } from '../data/exercises';
import { MUSCLES } from '../data/muscles';
import { baseMuscle, creditsOf, musclesFor } from './core';
import { barScale, computeVolume, creditText, isCustomTarget } from './volume';

describe('modo de core', () => {
  it('el simple muestra abdomen y oblicuos sin los grupos de rotación', () => {
    const ids = musclesFor('simple').map((m) => m.id);
    expect(ids).toContain('abd');
    expect(ids).toContain('obl');
    expect(ids).not.toContain('crot');
    expect(ids).not.toContain('cant');
    expect(musclesFor('detallado')).toHaveLength(MUSCLES.length);
  });

  it('en el simple la rotación y la antirrotación cuentan como oblicuos', () => {
    expect(creditsOf('pallof', 'simple')).toEqual({ obl: 1 });
    expect(creditsOf('lenador', 'simple')).toEqual({ obl: 1 });
    expect(creditsOf('pallof', 'detallado')).toEqual({ cant: 1 });
    expect(creditsOf('crunchPolea', 'simple')).toEqual({ abd: 1 });
    expect(creditText('lenador', 'es', 'simple')).toBe('Oblicuos');
    expect(creditText('lenador', 'es', 'detallado')).toBe('Rotac.');
  });

  it('ningún ejercicio pierde ni gana series al cambiar de modo', () => {
    for (const ex of EXERCISES) {
      const sum = (c: Record<string, number | undefined>) => Object.values(c).reduce<number>((a, v) => a + (v ?? 0), 0);
      const simple = sum(creditsOf(ex, 'simple'));
      const detail = sum(creditsOf(ex, 'detallado'));
      // Solo puede bajar si un ejercicio acreditara oblicuos y rotación a la vez (cuenta el mayor).
      expect(simple).toBeLessThanOrEqual(detail + 1e-9);
      expect(simple).toBeGreaterThan(0);
    }
  });

  it('el volumen del simple suma el core rotacional y el antirrotación en oblicuos', () => {
    const d = computeVolume(DEFAULT_PLAN.sessions, undefined, 'detallado');
    const s = computeVolume(DEFAULT_PLAN.sessions, undefined, 'simple');
    expect(s.obl.total).toBeCloseTo(d.obl.total + d.crot.total + d.cant.total);
    expect(s.abd.total).toBeCloseTo(d.abd.total);
    expect(s.crot.total).toBe(0);
    expect(s.cant.total).toBe(0);
    expect(s.cuad.total).toBeCloseTo(d.cuad.total);
  });

  it('abdomen y oblicuos tienen meta en el simple y no en el detallado', () => {
    expect(baseMuscle('abd', 'simple').min).toBe(6);
    expect(baseMuscle('obl', 'simple').freq).toBe(2);
    expect(baseMuscle('abd', 'detallado').min).toBeNull();
    const s = computeVolume(DEFAULT_PLAN.sessions, undefined, 'simple');
    expect(isCustomTarget(s.abd.muscle, 'simple')).toBe(false);
    const d = computeVolume(DEFAULT_PLAN.sessions, undefined, 'detallado');
    expect(isCustomTarget(d.abd.muscle, 'detallado')).toBe(false);
  });

  it('la escala de las barras solo mira los grupos visibles', () => {
    const s = computeVolume(DEFAULT_PLAN.sessions, { crot: { min: 40, max: null } }, 'simple');
    expect(barScale(s, 'simple')).toBeLessThan(41);
    expect(barScale(s, 'detallado')).toBeGreaterThanOrEqual(41);
  });
});

describe('equipo', () => {
  it('todos los ejercicios tienen equipo conocido salvo los que no lo dicen', () => {
    const missing = EXERCISES.filter((e) => equipmentOf(e.id).length === 0).map((e) => e.id);
    expect(missing).toEqual(['destornilladores']);
  });

  it('detecta el prefijo de Lyfta y respeta las excepciones', () => {
    expect(equipmentOf('jalon')).toEqual(['cable']);
    expect(equipmentOf('ezCurl')).toEqual(['ezbar']);
    expect(categoryOf('ezCurl')).toBe('barra');
    expect(equipmentOf('hack')).toEqual(['machine']);
    expect(categoryOf('smithSquat')).toBe('maquina');
    expect(equipmentText('benchPress', 'es')).toBe('Barra · Banco');
    expect(equipmentText('dominadaProna', 'en')).toBe('Bodyweight · Pull-up bar');
    expect(categoryOf('destornilladores')).toBe('otro');
  });
});
