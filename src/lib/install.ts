import { useSyncExternalStore } from 'react';

/**
 * Instalar la app. Chrome y Edge (Android y computador) avisan con `beforeinstallprompt` que se puede instalar:
 * se guarda el aviso para lanzarlo desde el botón "Instalar app". Safari en iPhone no avisa: ahí se explica cómo
 * hacerlo desde Compartir. Este archivo se importa al arrancar, antes de React, para no perder el aviso.
 */
type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };

let deferred: InstallEvent | null = null;
let installed = false;
let version = 0;
const listeners = new Set<() => void>();
const notify = () => {
  version++;
  listeners.forEach((l) => l());
};

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    // Sin la barrita propia del navegador: el botón de la app ya ofrece instalar.
    e.preventDefault();
    deferred = e as InstallEvent;
    notify();
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    installed = true;
    notify();
  });
}

/** Abierta como app instalada (sin barra del navegador). */
export function isStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia?.('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

/** iPhone o iPad (el iPad se presenta como Mac, pero con pantalla táctil). */
export function isIos(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** 'prompt': el navegador puede instalarla de un toque; 'ios': hay que hacerlo desde Compartir; null: nada que ofrecer. */
export type InstallMode = 'prompt' | 'ios' | null;

export function useInstall(): { mode: InstallMode; install: () => Promise<boolean> } {
  useSyncExternalStore(subscribe, () => version, () => 0);
  const mode: InstallMode = installed || isStandalone() ? null : deferred ? 'prompt' : isIos() ? 'ios' : null;
  const install = async () => {
    const e = deferred;
    if (!e) return false;
    await e.prompt();
    const { outcome } = await e.userChoice;
    // Un aviso sirve una sola vez; si se rechaza, el navegador manda otro más adelante.
    deferred = null;
    notify();
    return outcome === 'accepted';
  };
  return { mode, install };
}

/** Firefox pregunta al usuario antes de guardar los datos de forma persistente; los demás lo deciden solos. */
const asksForPermission = () => /firefox|fxios/i.test(navigator.userAgent);

/**
 * Pide al navegador que no borre los datos guardados cuando le falte espacio: en la app instalada y, si ya hay
 * semanas en el historial, también en el navegador. Chrome, Edge y Safari lo deciden sin preguntar; en Firefox,
 * donde saldría un permiso que nadie pidió, solo se pide desde la app instalada.
 */
export function keepData(hasHistory: boolean) {
  const installed = isStandalone();
  if (!installed && (!hasHistory || asksForPermission())) return;
  navigator.storage?.persisted?.().then((ok) => {
    if (!ok) void navigator.storage.persist?.();
  });
}
