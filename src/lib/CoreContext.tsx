import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Credits, Exercise } from '../data/exercises';
import type { Muscle, MuscleId } from '../data/muscles';
import { creditsOf, loadCoreMode, musclesFor, saveCoreMode, type CoreMode } from './core';
import { loadCustomCredits, resetCredits, saveCustomCredits, setCredit, type CustomCredits } from './credits';

/** Las reglas de conteo que elige la persona en la pestaña Reglas: el modo de core y los créditos ajustados. */
interface Core {
  mode: CoreMode;
  setMode: (m: CoreMode) => void;
  /** Grupos que se muestran en este modo, en el orden del sistema. */
  muscles: Muscle[];
  /** Créditos vigentes del ejercicio: modo de core y ajustes del usuario incluidos. */
  credits: (ex: Exercise | string) => Credits;
  /** Créditos ajustados por ejercicio (vacío si se usan los del sistema). */
  custom: CustomCredits;
  setExerciseCredit: (exerciseId: string, muscle: MuscleId, value: number) => void;
  resetExercise: (exerciseId: string) => void;
  resetAllCredits: () => void;
  /** Al cargar una copia: modo de core y créditos ajustados de la copia. */
  replaceRules: (mode: CoreMode, custom: CustomCredits) => void;
}

const Ctx = createContext<Core | null>(null);

/** Preferencias del navegador, como el idioma: no cambian con "Restablecer ejemplo". */
export function CoreProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<CoreMode>(loadCoreMode);
  const [custom, setCustom] = useState<CustomCredits>(loadCustomCredits);
  useEffect(() => saveCoreMode(mode), [mode]);
  useEffect(() => saveCustomCredits(custom), [custom]);
  const value = useMemo<Core>(
    () => ({
      mode,
      setMode,
      muscles: musclesFor(mode),
      credits: (ex) => creditsOf(ex, mode, custom),
      custom,
      setExerciseCredit: (id, muscle, v) => setCustom((c) => setCredit(c, id, muscle, v)),
      resetExercise: (id) => setCustom((c) => resetCredits(c, id)),
      resetAllCredits: () => setCustom({}),
      replaceRules: (m, c) => {
        setMode(m);
        setCustom(c);
      },
    }),
    [mode, custom],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCore(): Core {
  const v = useContext(Ctx);
  if (!v) throw new Error('useCore fuera de CoreProvider');
  return v;
}
