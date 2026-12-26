import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Credits, Exercise } from '../data/exercises';
import type { Muscle } from '../data/muscles';
import { creditsOf, loadCoreMode, musclesFor, saveCoreMode, type CoreMode } from './core';

interface Core {
  mode: CoreMode;
  setMode: (m: CoreMode) => void;
  /** Grupos que se muestran en este modo, en el orden del sistema. */
  muscles: Muscle[];
  credits: (ex: Exercise | string) => Credits;
}

const Ctx = createContext<Core | null>(null);

/** Preferencia del navegador, como el idioma: no cambia con "Restablecer ejemplo". */
export function CoreProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<CoreMode>(loadCoreMode);
  useEffect(() => saveCoreMode(mode), [mode]);
  const value = useMemo<Core>(
    () => ({ mode, setMode, muscles: musclesFor(mode), credits: (ex) => creditsOf(ex, mode) }),
    [mode],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCore(): Core {
  const v = useContext(Ctx);
  if (!v) throw new Error('useCore fuera de CoreProvider');
  return v;
}
