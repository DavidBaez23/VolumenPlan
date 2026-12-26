import { describe, expect, it } from 'vitest';
import { REGIONS, levelOf, regionLevels } from '../components/BodyMap';
import { BODY_BACK, BODY_FRONT } from '../data/bodyMap';
import { EXERCISES, EXERCISE_BY_ID } from '../data/exercises';
import { DEMANDING, FICHAS } from '../data/fichas';
import { MUSCLES } from '../data/muscles';
import { creditsOf } from './core';

describe('fichas', () => {
  it('todos los ejercicios comunes tienen claves', () => {
    const missing = EXERCISES.filter((e) => e.common && !FICHAS[e.id]).map((e) => e.id);
    expect(missing).toEqual([]);
  });

  it('cada ficha es de un ejercicio que existe, con tres claves y un error en los dos idiomas', () => {
    for (const [id, fi] of Object.entries(FICHAS)) {
      expect(EXERCISE_BY_ID[id], id).toBeDefined();
      for (const lang of ['es', 'en'] as const) {
        expect(fi.cues[lang], `${id} ${lang}`).toHaveLength(3);
        for (const c of fi.cues[lang]) {
          expect(c.trim().length, `${id} ${lang}`).toBeGreaterThan(15);
          expect(c.length, `${id} ${lang}: ${c}`).toBeLessThanOrEqual(125);
          expect(c, `${id} ${lang}`).toMatch(/[.!?]$/);
        }
        expect(fi.mistake[lang].length, `${id} ${lang}`).toBeGreaterThan(10);
      }
      expect(fi.source.url, id).toMatch(/^https:\/\//);
      expect(fi.source.name.length).toBeGreaterThan(2);
    }
  });

  it('las claves no se repiten entre ejercicios distintos', () => {
    const seen = new Map<string, string>();
    for (const [id, fi] of Object.entries(FICHAS)) {
      for (const c of fi.cues.es) {
        const prev = seen.get(c);
        // Variantes de la misma máquina pueden compartir una clave; que no sea la ficha entera.
        if (prev) expect(FICHAS[prev].cues.es.join('|')).not.toBe(fi.cues.es.join('|'));
        seen.set(c, id);
      }
    }
  });

  it('el aviso de técnica exigente solo nombra ejercicios que existen', () => {
    for (const id of DEMANDING) expect(EXERCISE_BY_ID[id], id).toBeDefined();
  });
});

describe('mapa muscular', () => {
  it('cada grupo del sistema se pinta en al menos una región que existe', () => {
    for (const m of MUSCLES) {
      const r = REGIONS[m.id];
      const regions = [...(r.front ?? []), ...(r.back ?? [])];
      expect(regions.length, m.id).toBeGreaterThan(0);
      for (const x of r.front ?? []) expect(BODY_FRONT[x], `${m.id} → ${x}`).toBeDefined();
      for (const x of r.back ?? []) expect(BODY_BACK[x], `${m.id} → ${x}`).toBeDefined();
    }
  });

  it('tres niveles: principal, secundario y asistencia', () => {
    expect(levelOf(1)).toBe(3);
    expect(levelOf(0.6)).toBe(2);
    expect(levelOf(0.5)).toBe(2);
    expect(levelOf(0.3)).toBe(1);
  });

  it('una región toma el nivel más alto de los grupos que caen en ella', () => {
    // Elevación lateral: hombro lateral al 100 %, se ve de frente y de espalda.
    const lat = regionLevels(creditsOf('lateralMancuerna', 'simple'));
    expect(lat.front.get('delts')).toBe(3);
    expect(lat.back.get('delts')).toBe(3);
    // Press inclinado: pecho principal, hombro anterior y tríceps secundarios.
    const press = regionLevels(creditsOf('pressInclinado', 'simple'));
    expect(press.front.get('chest')).toBe(3);
    expect(press.front.get('delts')).toBe(2);
    expect(press.back.get('triceps')).toBe(2);
    // Pallof: antirrotación, pintada en los oblicuos en cualquier modo.
    expect(regionLevels(creditsOf('pallof', 'detallado')).front.get('obliques')).toBe(3);
    expect(regionLevels(creditsOf('pallof', 'simple')).front.get('obliques')).toBe(3);
  });
});
