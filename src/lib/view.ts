import { useCallback, useEffect, useState } from 'react';

/** Pestañas de la app. Viven en el hash de la dirección (#mapa, #ejercicios) para que el botón atrás y recargar
 * la página funcionen, también en GitHub Pages. */
export type View = 'semana' | 'mapa' | 'ejercicios';
export const VIEWS: View[] = ['semana', 'mapa', 'ejercicios'];

export function viewFromHash(hash: string): View {
  const h = hash.replace(/^#\/?/, '').split('/')[0].toLowerCase();
  return h === 'mapa' || h === 'ejercicios' ? h : 'semana';
}

export const viewHref = (v: View) => `#${v}`;

/** Ficha completa de un ejercicio en la pestaña Ejercicios: #ejercicios/<id>. */
export const fichaHref = (exerciseId: string) => `#ejercicios/${encodeURIComponent(exerciseId)}`;

export function exerciseFromHash(hash: string): string | null {
  const m = /^#\/?ejercicios\/([^/?#]+)/i.exec(hash);
  return m ? decodeURIComponent(m[1]) : null;
}

export function useView(): [View, (v: View) => void] {
  const [view, setView] = useState<View>(() => (typeof window === 'undefined' ? 'semana' : viewFromHash(window.location.hash)));

  useEffect(() => {
    const onHash = () => setView(viewFromHash(window.location.hash));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const go = useCallback((v: View) => {
    if (window.location.hash === viewHref(v)) setView(v);
    else window.location.hash = viewHref(v);
  }, []);

  return [view, go];
}
