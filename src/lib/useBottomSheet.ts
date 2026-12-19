import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from 'react';

/** Alturas de la hoja inferior del teléfono, de arriba abajo. */
export type SheetState = 'full' | 'peek' | 'hidden';
export type SheetView = 'full' | 'peek';

const ORDER: SheetState[] = ['full', 'peek', 'hidden'];
/** Distancia mínima para que un toque cuente como arrastre. */
const SLOP = 6;
/** Velocidad (px/ms) a partir de la cual un gesto rápido salta a la siguiente altura. */
const FLICK = 0.45;
/** Cuánto hay que subir por encima de la altura corta para que aparezca la lista completa. */
const FULL_REVEAL = 40;

interface Gesture {
  id: number;
  startY: number;
  startTy: number;
  ty: number;
  lastY: number;
  lastT: number;
  v: number;
  moved: boolean;
}

function translateOf(el: HTMLElement): number {
  const t = getComputedStyle(el).transform;
  if (!t || t === 'none') return 0;
  return new DOMMatrixReadOnly(t).m42;
}

/**
 * Hoja inferior arrastrable: sigue el dedo sin transiciones y al soltar se acomoda en la altura más cercana,
 * o en la siguiente si el gesto fue rápido. La posición en reposo la decide el CSS con las alturas medidas aquí.
 */
export function useBottomSheet(state: SheetState, setState: (s: SheetState) => void, enabled: boolean) {
  const sheetRef = useRef<HTMLElement>(null);
  const grabRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const peekRef = useRef<HTMLDivElement>(null);

  const [dims, setDims] = useState({ peek: 264, bar: 72 });
  const [dragging, setDragging] = useState(false);
  const [dragView, setDragView] = useState<SheetView | null>(null);
  const view: SheetView = dragView ?? (state === 'full' ? 'full' : 'peek');

  const live = useRef({ dims, setState, dragView: null as SheetView | null });
  live.current.dims = dims;
  live.current.setState = setState;

  const gesture = useRef<Gesture | null>(null);
  const suppressClick = useRef(false);

  // Mide hasta dónde llega la barra de título (hoja oculta) y el bloque corto (hoja a media altura).
  useLayoutEffect(() => {
    const peek = peekRef.current;
    const bar = barRef.current;
    if (!peek || !bar) return;
    const measure = () => {
      const p = Math.round(peek.offsetTop + peek.offsetHeight);
      const b = Math.round(bar.offsetTop + bar.offsetHeight);
      setDims((d) => (d.peek === p && d.bar === b ? d : { peek: p, bar: b }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(peek);
    ro.observe(bar);
    return () => ro.disconnect();
  }, [view]);

  const restTy = (s: SheetState): number => {
    const el = sheetRef.current;
    if (!el || s === 'full') return 0;
    const safe = parseFloat(getComputedStyle(el).paddingBottom) || 0;
    const visible = s === 'peek' ? live.current.dims.peek : live.current.dims.bar;
    return Math.max(0, el.offsetHeight - visible - safe);
  };

  const handlers = useRef<{ move: (e: PointerEvent) => void; up: (e: PointerEvent) => void } | null>(null);
  if (!handlers.current) {
    const stop = () => {
      window.removeEventListener('pointermove', handlers.current!.move);
      window.removeEventListener('pointerup', handlers.current!.up);
      window.removeEventListener('pointercancel', handlers.current!.up);
    };
    handlers.current = {
      move: (e) => {
        const g = gesture.current;
        const el = sheetRef.current;
        if (!g || !el || e.pointerId !== g.id) return;
        const dy = e.clientY - g.startY;
        if (!g.moved) {
          if (Math.abs(dy) < SLOP) return;
          g.moved = true;
          setDragging(true);
        }
        const bottom = restTy('hidden');
        let ty = Math.max(0, g.startTy + dy);
        if (ty > bottom) ty = bottom + (ty - bottom) * 0.3; // resistencia al pasar de la barra
        el.style.transform = `translateY(${ty}px)`;
        const dt = e.timeStamp - g.lastT;
        if (dt > 0) g.v = 0.7 * ((e.clientY - g.lastY) / dt) + 0.3 * g.v;
        g.lastY = e.clientY;
        g.lastT = e.timeStamp;
        g.ty = ty;
        const want: SheetView = ty < restTy('peek') - FULL_REVEAL ? 'full' : 'peek';
        if (want !== live.current.dragView) {
          live.current.dragView = want;
          setDragView(want);
        }
      },
      up: (e) => {
        const g = gesture.current;
        if (!g || e.pointerId !== g.id) return;
        stop();
        gesture.current = null;
        if (!g.moved) return;
        suppressClick.current = true;
        window.setTimeout(() => (suppressClick.current = false), 350);
        // Si el dedo se quedó quieto antes de soltar, no cuenta como gesto rápido.
        const v = e.timeStamp - g.lastT > 90 ? 0 : g.v;
        const tys = ORDER.map(restTy);
        let target: SheetState;
        if (Math.abs(v) > FLICK && v > 0) {
          const i = tys.findIndex((t) => t > g.ty + 2);
          target = ORDER[i === -1 ? ORDER.length - 1 : i];
        } else if (Math.abs(v) > FLICK) {
          let i = 0;
          for (let k = tys.length - 1; k >= 0; k--) {
            if (tys[k] < g.ty - 2) {
              i = k;
              break;
            }
          }
          target = ORDER[i];
        } else {
          let best = 0;
          tys.forEach((t, k) => {
            if (Math.abs(t - g.ty) < Math.abs(tys[best] - g.ty)) best = k;
          });
          target = ORDER[best];
        }
        live.current.dragView = null;
        setDragView(null);
        setDragging(false);
        live.current.setState(target);
      },
    };
  }

  // Al soltar, se quita la posición fija del arrastre en el mismo cuadro en que cambia la clase: la transición parte desde el dedo.
  useLayoutEffect(() => {
    if (!dragging && sheetRef.current) sheetRef.current.style.transform = '';
  }, [dragging, state]);

  useEffect(
    () => () => {
      window.removeEventListener('pointermove', handlers.current!.move);
      window.removeEventListener('pointerup', handlers.current!.up);
      window.removeEventListener('pointercancel', handlers.current!.up);
    },
    [],
  );

  const onPointerDown = (e: ReactPointerEvent) => {
    suppressClick.current = false;
    const el = sheetRef.current;
    if (!enabled || !el || gesture.current) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    // Con la hoja completa solo se arrastra desde la cabecera: la lista de abajo tiene su propio scroll.
    if (state === 'full' && !grabRef.current?.contains(e.target as Node)) return;
    if ((e.target as HTMLElement).closest('input, select, textarea')) return;
    gesture.current = { id: e.pointerId, startY: e.clientY, startTy: translateOf(el), ty: 0, lastY: e.clientY, lastT: e.timeStamp, v: 0, moved: false };
    window.addEventListener('pointermove', handlers.current!.move);
    window.addEventListener('pointerup', handlers.current!.up);
    window.addEventListener('pointercancel', handlers.current!.up);
  };

  /** Un arrastre que termina sobre un botón no debe pulsarlo. */
  const onClickCapture = (e: ReactMouseEvent) => {
    if (!suppressClick.current) return;
    suppressClick.current = false;
    e.preventDefault();
    e.stopPropagation();
  };

  return { sheetRef, grabRef, barRef, peekRef, dims, dragging, view, onPointerDown, onClickCapture };
}
