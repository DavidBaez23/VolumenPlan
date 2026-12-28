import { createContext, lazy, Suspense, useCallback, useContext, useState, type ReactNode } from 'react';

// La ficha se carga aparte la primera vez que se abre: el planificador no paga por ella al arrancar.
// Fuera de la pestaña Ejercicios (Semana, buscador, Mapa) es la versión breve: solo la animación, con
// un botón a la ficha completa.
const ExerciseFicha = lazy(() => import('./ExerciseFicha'));

export interface FichaOptions {
  /** Botón para añadir el ejercicio desde la ficha (cuando se abre desde el buscador). */
  onAdd?: () => void;
}

type Open = (exerciseId: string, options?: FichaOptions) => void;

const Ctx = createContext<Open>(() => {});

export function FichaProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState<{ id: string; options: FichaOptions } | null>(null);
  const show = useCallback<Open>((id, options = {}) => setOpen({ id, options }), []);
  return (
    <Ctx.Provider value={show}>
      {children}
      {open && (
        <Suspense fallback={null}>
          <ExerciseFicha key={open.id} exerciseId={open.id} brief onAdd={open.options.onAdd} onClose={() => setOpen(null)} />
        </Suspense>
      )}
    </Ctx.Provider>
  );
}

/** Abre la ficha de un ejercicio desde cualquier parte de la app. */
export const useFicha = (): Open => useContext(Ctx);
