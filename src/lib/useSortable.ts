import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type RefObject } from 'react';

// Reordenar una lista vertical con el dedo (o el ratón) desde un asa. Usa eventos de puntero, que
// funcionan igual en Android y en iPhone: el arrastre nativo de HTML no existe en pantallas táctiles.
// Mientras se arrastra, la tarjeta sigue al dedo y las demás se apartan; cerca de los bordes de la
// lista, esta se desplaza sola.

interface Drag {
  uid: string;
  pointerId: number;
  startY: number;
  startScroll: number;
  y: number;
  /** Posición de cada tarjeta al empezar, en coordenadas del contenido (con el desplazamiento). */
  tops: number[];
  heights: number[];
  from: number;
}

const GAP = 8;
const EDGE = 70;

export function useSortable(
  listRef: RefObject<HTMLElement | null>,
  uids: string[],
  onMove: (uid: string, beforeUid: string | null) => void,
) {
  const [drag, setDrag] = useState<Drag | null>(null);
  const dragRef = useRef<Drag | null>(null);
  const frame = useRef(0);

  const update = useCallback((next: Drag | null) => {
    dragRef.current = next;
    setDrag(next);
  }, []);

  const scrollOf = () => listRef.current?.scrollTop ?? 0;

  /** Índice donde caería la tarjeta, contando la lista sin ella. */
  const targetOf = (d: Drag) => {
    const dy = d.y - d.startY + (scrollOf() - d.startScroll);
    const center = d.tops[d.from] + d.heights[d.from] / 2 + dy;
    let j = 0;
    d.tops.forEach((top, k) => {
      if (k !== d.from && top + d.heights[k] / 2 < center) j++;
    });
    return { dy, j };
  };

  // Desplazamiento automático cerca de los bordes mientras se arrastra.
  useEffect(() => {
    if (!drag) return;
    const tick = () => {
      const d = dragRef.current;
      const list = listRef.current;
      if (d && list) {
        const r = list.getBoundingClientRect();
        // El borde inferior útil termina donde empieza la hoja del volumen.
        const bottom = Math.min(r.bottom, window.innerHeight) - 90;
        let speed = 0;
        if (d.y < r.top + EDGE) speed = -Math.ceil((r.top + EDGE - d.y) / 6);
        else if (d.y > bottom - EDGE) speed = Math.ceil((d.y - (bottom - EDGE)) / 6);
        if (speed) {
          const before = list.scrollTop;
          list.scrollTop += Math.max(-18, Math.min(18, speed));
          if (list.scrollTop !== before) setDrag({ ...d });
        }
      }
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);
  }, [drag !== null, listRef]); // eslint-disable-line react-hooks/exhaustive-deps

  const finish = (commit: boolean) => {
    const d = dragRef.current;
    if (!d) return;
    if (commit) {
      const { j } = targetOf(d);
      if (j !== d.from) {
        const without = uids.filter((u) => u !== d.uid);
        onMove(d.uid, without[j] ?? null);
      }
    }
    update(null);
  };

  const handleProps = (uid: string) => ({
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (e.button !== 0 || dragRef.current) return;
      const list = listRef.current;
      if (!list) return;
      const scroll = list.scrollTop;
      const tops: number[] = [];
      const heights: number[] = [];
      for (const u of uids) {
        const el = list.querySelector<HTMLElement>(`[data-uid="${CSS.escape(u)}"]`);
        const r = el?.getBoundingClientRect();
        tops.push((r?.top ?? 0) + scroll);
        heights.push(r?.height ?? 0);
      }
      e.currentTarget.setPointerCapture(e.pointerId);
      e.preventDefault();
      navigator.vibrate?.(8);
      update({ uid, pointerId: e.pointerId, startY: e.clientY, startScroll: scroll, y: e.clientY, tops, heights, from: uids.indexOf(uid) });
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const d = dragRef.current;
      if (!d || d.pointerId !== e.pointerId) return;
      update({ ...d, y: e.clientY });
    },
    onPointerUp: (e: PointerEvent<HTMLElement>) => {
      if (dragRef.current?.pointerId === e.pointerId) finish(true);
    },
    onPointerCancel: () => finish(false),
    onLostPointerCapture: () => finish(true),
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
      const i = uids.indexOf(uid);
      if (e.key === 'ArrowUp' && i > 0) {
        e.preventDefault();
        onMove(uid, uids[i - 1]);
      } else if (e.key === 'ArrowDown' && i < uids.length - 1) {
        e.preventDefault();
        onMove(uid, uids[i + 2] ?? null);
      } else return;
      // La tarjeta cambia de lugar en el DOM: el asa conserva el foco para seguir con las flechas.
      requestAnimationFrame(() => listRef.current?.querySelector<HTMLElement>(`[data-grip="${CSS.escape(uid)}"]`)?.focus());
    },
  });

  /** Estilo de cada tarjeta mientras dura el arrastre. */
  const itemStyle = (uid: string): CSSProperties | undefined => {
    if (!drag) return undefined;
    const { dy, j } = targetOf(drag);
    const k = uids.indexOf(uid);
    if (uid === drag.uid) {
      return { transform: `translateY(${dy}px) scale(1.02)`, zIndex: 3, position: 'relative', transition: 'none', boxShadow: '0 10px 24px rgba(14, 27, 46, 0.22)' };
    }
    const kk = k < drag.from ? k : k - 1;
    const shift = drag.heights[drag.from] + GAP;
    let offset = 0;
    if (k < drag.from && kk >= j) offset = shift;
    if (k > drag.from && kk < j) offset = -shift;
    return { transform: offset ? `translateY(${offset}px)` : undefined, transition: 'transform 0.16s ease-out' };
  };

  return { draggingUid: drag?.uid ?? null, handleProps, itemStyle };
}
