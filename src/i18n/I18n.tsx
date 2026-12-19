import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Exercise } from '../data/exercises';
import type { MuscleGroup, MuscleId } from '../data/muscles';
import { exerciseName, exerciseNameById, groupName, muscleName, muscleShort } from './names';
import { STRINGS, type Lang, type Strings } from './strings';

const KEY = 'volumenplan:lang';

/** Español por defecto; solo cambia si la persona eligió inglés antes en este navegador. */
export function loadLang(): Lang {
  try {
    return localStorage.getItem(KEY) === 'en' ? 'en' : 'es';
  } catch {
    return 'es';
  }
}

interface I18n {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: Strings;
  ex: (e: Exercise | string) => string;
  muscle: (id: MuscleId) => string;
  short: (id: MuscleId) => string;
  group: (g: MuscleGroup) => string;
}

const Ctx = createContext<I18n | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(loadLang);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(KEY, lang);
    } catch {
      // Sin almacenamiento: el idioma vale solo para esta visita.
    }
  }, [lang]);

  const value = useMemo<I18n>(
    () => ({
      lang,
      setLang,
      t: STRINGS[lang],
      ex: (e) => (typeof e === 'string' ? exerciseNameById(e, lang) : exerciseName(e, lang)),
      muscle: (id) => muscleName(id, lang),
      short: (id) => muscleShort(id, lang),
      group: (g) => groupName(g, lang),
    }),
    [lang],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n(): I18n {
  const v = useContext(Ctx);
  if (!v) throw new Error('useI18n fuera de I18nProvider');
  return v;
}
