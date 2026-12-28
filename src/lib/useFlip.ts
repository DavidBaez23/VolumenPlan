import { useLayoutEffect, useRef, type RefObject } from 'react';

/**
 * Cuando cambia el orden de unos elementos (marcados con data-flip="id"), cada uno se desliza desde donde
 * estaba hasta su nuevo lugar en vez de saltar. Las posiciones se miden dentro del contenedor, con su
 * desplazamiento, para que mover la página entre un cambio y otro no cuente. Sin animación con movimiento reducido.
 */
export function useFlip(ref: RefObject<HTMLElement | null>, keys: string[]) {
  const prev = useRef<{ sig: string; at: Map<string, { x: number; y: number }> } | null>(null);
  const sig = keys.join('|');
  useLayoutEffect(() => {
    const box = ref.current;
    if (!box) return;
    const origin = box.getBoundingClientRect();
    const nodes = [...box.querySelectorAll<HTMLElement>('[data-flip]')];
    const at = new Map<string, { x: number; y: number }>();
    for (const n of nodes) {
      const r = n.getBoundingClientRect();
      at.set(n.dataset.flip!, { x: r.left - origin.left + box.scrollLeft, y: r.top - origin.top + box.scrollTop });
    }
    const p = prev.current;
    prev.current = { sig, at };
    if (!p || p.sig === sig || typeof window.matchMedia !== 'function' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (const n of nodes) {
      const a = p.at.get(n.dataset.flip!);
      const b = at.get(n.dataset.flip!);
      if (!a || !b) continue;
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue;
      n.animate?.([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
    }
  });
}
