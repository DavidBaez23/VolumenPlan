import { describe, expect, it } from 'vitest';
import { EXERCISES, EXERCISE_BY_ID } from '../data/exercises';
import { IMAGES, NO_IMAGE, imageSources, isAnimated } from '../data/images';

describe('animaciones de StrengthLog', () => {
  it('cada ejercicio tiene animación o está en la lista de los que no tienen', () => {
    const missing = EXERCISES.filter((e) => !IMAGES[e.id] && !NO_IMAGE.includes(e.id)).map((e) => e.id);
    expect(missing).toEqual([]);
    for (const id of NO_IMAGE) {
      expect(EXERCISE_BY_ID[id], id).toBeDefined();
      expect(IMAGES[id], id).toBeUndefined();
    }
  });

  it('solo hay animaciones de ejercicios que existen', () => {
    for (const id of Object.keys(IMAGES)) expect(EXERCISE_BY_ID[id], id).toBeDefined();
  });

  it('cada animación es un archivo de StrengthLog y enlaza una página suya', () => {
    for (const [id, img] of Object.entries(IMAGES)) {
      expect(img.file, id).toMatch(/^20\d\d\/(0[1-9]|1[0-2])\/[A-Za-z0-9._-]+\.(gif|jpg)$/);
      expect(img.page, id).toMatch(/^https:\/\/www\.strengthlog\.com\/[a-z0-9-]+\/$/);
    }
  });

  it('primero la versión del CDN de 600 px y después el original', () => {
    const [cdn, original] = imageSources(IMAGES.prensa45);
    expect(cdn).toBe('https://i0.wp.com/www.strengthlog.com/wp-content/uploads/2020/03/leg-press.gif?w=600&ssl=1');
    expect(original).toBe('https://www.strengthlog.com/wp-content/uploads/2020/03/leg-press.gif');
  });

  it('la Prensa HSR usa la animación de la prensa y avisa que el tempo es otro', () => {
    expect(IMAGES.prensaHSR.file).toBe(IMAGES.prensa45.file);
    expect(IMAGES.prensaHSR.note?.es).toMatch(/3 s/);
    expect(IMAGES.prensaHSR.note?.en).toMatch(/3 s/);
  });

  it('las variantes marcan que la animación es de un ejercicio parecido', () => {
    expect(IMAGES.powerSquat.near).toBe(true);
    expect(IMAGES.powerSquat.file).toBe(IMAGES.hack.file);
    expect(IMAGES.hack.near).toBeUndefined();
  });

  it('la plancha es una foto fija: sin botón de pausa', () => {
    expect(isAnimated(IMAGES.frontPlank)).toBe(false);
    expect(isAnimated(IMAGES.sidePlank)).toBe(true);
  });
});

describe('ficha completa por dirección', () => {
  it('#ejercicios/<id> abre la pestaña Ejercicios con ese ejercicio', async () => {
    const { exerciseFromHash, fichaHref, viewFromHash } = await import('./view');
    expect(fichaHref('prensaHSR')).toBe('#ejercicios/prensaHSR');
    expect(viewFromHash('#ejercicios/prensaHSR')).toBe('ejercicios');
    expect(exerciseFromHash('#ejercicios/prensaHSR')).toBe('prensaHSR');
    expect(exerciseFromHash('#ejercicios')).toBeNull();
    expect(exerciseFromHash('#mapa')).toBeNull();
  });
});
