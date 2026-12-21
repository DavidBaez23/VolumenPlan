import { describe, expect, it } from 'vitest';
import { countEffective, parseLyfta, parseSet } from './lyfta';
import { matchExercise, normName } from './lyftaMatch';

// Texto de referencia: Lyfta, mié 16 dic 2026 (S2 Pierna, Bloque Leicester semana 3).
const MIE_16 = `Mie 16 Diciembre - S2 Pierna (Bloque Leicester - Semana 3)
miércoles, 16 de diciembre de 2026, 7:16 p. m.

Se hizo toda la parte de potencia. Faltó algo de pierna

7 Ejercicios, 16 870 kg, 21 series, 48m

1. Sled Hack Squat
Serie 1: 60 kg x 6 reps @ 5rir [Calentamiento]
Serie 2: 80 kg x 4 reps @ 4rir [Calentamiento]
Serie 3: 90 kg x 7 reps @ 2rir
Serie 4: 90 kg x 6 reps @ 2rir
Serie 5: 90 kg x 6 reps @ 1rir
Serie 6: 90 kg x 6 reps @ 1rir

2. Lever Seated Hip Abduction
El recorrido es muy corto. Por eso es fácil hacer esa cantidad de reps.
De todas formas se siente el estimulo
Serie 1: 90 kg x 15 reps @ 4rir
Serie 2: 95 kg x 20 reps @ 1rir
Serie 3: 95 kg x 20 reps @ 1rir

3. Lever Hip Thrust
imposible de hacer
Serie 1: 60 kg x 0 reps

4. Lever Leg Extension
La segunda quería comprobar lo de la vez pasada.
Si podía hacer con 100
Serie 1: 45 kg x 8 reps @ 2rir [Izquierda]
Serie 2: 45 kg x 8 reps @ 2rir [Derecha]
Serie 3: 100 kg x 12 reps @ 1rir
Serie 4: 45 kg x 10 reps @ 2rir [Izquierda]
Serie 5: 45 kg x 10 reps @ 1rir [Derecha]

5. Lever Lying Leg Curl
Serie 1: 30 kg x 10 reps @ 2rir
Serie 2: 30 kg x 10 reps @ 2rir

6. Sled Forward Angled Calf Raise
Serie 1: 100 kg x 15 reps @ 3rir
Serie 2: 100 kg x 20 reps @ 1rir
Serie 3: 110 kg x 17 reps @ 1rir

7. Hyperextension
ghd ocupada
Serie 1: Sin valores


Mira el entrenamiento y únete a mí en Lyfta.
https://lyfta.app/wk/t4dje"`;

describe('leer el texto de Lyfta', () => {
  const w = parseLyfta(MIE_16);

  it('encuentra los 7 ejercicios, el día y la sesión', () => {
    expect(w.exercises.map((e) => e.name)).toEqual([
      'Sled Hack Squat',
      'Lever Seated Hip Abduction',
      'Lever Hip Thrust',
      'Lever Leg Extension',
      'Lever Lying Leg Curl',
      'Sled Forward Angled Calf Raise',
      'Hyperextension',
    ]);
    expect(w.weekday).toBe(2); // miércoles
    expect(w.sessionHint).toBe(2);
    expect(w.exercises.reduce((a, e) => a + e.sets.length, 0)).toBe(21); // las 21 que dice Lyfta
  });

  it('cuenta las series efectivas con las reglas del proyecto: 21 en Lyfta → 15', () => {
    const counts = w.exercises.map((e) => countEffective(e).effective);
    // Hack 6 − 2 calentamiento · abducción 3 (el RIR 4 sí cuenta) · hip thrust 0 reps · extensión 2 pares + 1 · curl 2 · pantorrilla 3 · hiperextensión sin valores
    expect(counts).toEqual([4, 3, 0, 3, 2, 3, 0]);
    expect(counts.reduce((a, b) => a + b, 0)).toBe(15);
    const legExt = countEffective(w.exercises[3]);
    expect([legExt.pairs, legExt.orphans]).toEqual([2, 0]);
  });

  it('lee peso, reps y RIR de cada serie', () => {
    expect(w.exercises[0].sets[2]).toMatchObject({ kg: 90, reps: 7, rir: 2, tags: [], done: true });
    expect(w.exercises[0].sets[0].tags).toEqual(['warmup']);
    expect(w.exercises[2].sets[0].done).toBe(false);
    expect(w.exercises[6].sets[0].done).toBe(false);
  });
});

describe('técnicas y casos borde', () => {
  const ex = (lines: string[]) => ({ order: 1, name: 'X', sets: lines.map((l, i) => parseSet(i + 1, l)) });

  it('Myo Reps, drop set y fallo cuentan 1; feeder no cuenta', () => {
    const c = countEffective(
      ex(['40 kg x 8 reps [Feeder Set]', '60 kg x 8 reps [Top Set]', '50 kg x 10 reps [Back-off Set]', '50 kg x 5 reps [Myo Reps]', '35 kg x 8 reps [Drop Set]', '30 kg x 6 reps [Failure]']),
    );
    expect(c.effective).toBe(5);
    expect(c.feeder).toBe(1);
    expect(c.techniques).toMatchObject({ top: 1, backoff: 1, myo: 1, drop: 1, failure: 1 });
  });

  it('una serie de un solo lado sin pareja no cuenta', () => {
    const c = countEffective(ex(['10 kg x 10 reps [Izquierda]', '10 kg x 10 reps [Derecha]', '10 kg x 8 reps [Izquierda]']));
    expect([c.effective, c.pairs, c.orphans]).toEqual([1, 1, 1]);
  });

  it('entiende el texto en inglés y series por tiempo', () => {
    const w = parseLyfta(`Leg day
Wednesday, December 16, 2026

1. Front Plank
Set 1: 45 s
Set 2: 1:00 [Warm-up]

2. Dumbbell Lunge
Set 1: 12 kg x 10 reps [Left]
Set 2: 12 kg x 10 reps [Right]`);
    expect(w.weekday).toBe(2);
    expect(w.sessionHint).toBeNull();
    expect(w.exercises.map((e) => countEffective(e).effective)).toEqual([1, 1]);
  });
});

describe('emparejar con el catálogo', () => {
  it('reconoce los nombres de Lyfta del 16 dic', () => {
    const ids = parseLyfta(MIE_16).exercises.map((e) => matchExercise(e.name)?.exerciseId);
    expect(ids).toEqual(['hack', 'abduccion', 'hipThrust', 'legExt', 'curlFemAcostado', 'calfHack', 'extLumbar']);
  });

  it('acepta nombres en español y variantes, y marca los parecidos', () => {
    expect(matchExercise('Press Banca Plano con Mancuernas')).toEqual({ exerciseId: 'pressPlano', how: 'exacto' });
    expect(matchExercise('Bodyweight Standing Calf Raise (male)')?.exerciseId).toBe('bwCalf');
    expect(matchExercise('Lever Seated Leg Extension Machine')?.how).toBe('parecido');
    expect(matchExercise('Box Jump')).toBeNull();
  });

  it('lo aprendido manda sobre todo lo demás', () => {
    expect(matchExercise('Sled Hack Squat', { [normName('Sled Hack Squat')]: 'powerSquat' })).toEqual({ exerciseId: 'powerSquat', how: 'aprendido' });
  });
});
