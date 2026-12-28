import { useSyncExternalStore } from 'react';

/**
 * El nombre de la persona (opcional, de la bienvenida). Solo vive en este navegador y en su Mi plan (.md):
 * da al plan, al informe PDF y a los archivos un dueño, sin cuentas ni inicio de sesión.
 */
const KEY = 'volumenplan:nombre:v1';
export const MAX_NAME = 30;

/** Limpia lo escrito: sin espacios de más ni caracteres de control, y como mucho 30 caracteres. */
export function cleanName(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, MAX_NAME);
}

/** Para nombres de archivo: "José María" → "jose-maria". */
export function nameSlug(name: string): string {
  return cleanName(name)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 24);
}

let current: string | null = null;
const listeners = new Set<() => void>();

export function loadName(): string {
  if (current == null) {
    try {
      current = cleanName(localStorage.getItem(KEY) ?? '');
    } catch {
      current = '';
    }
  }
  return current;
}

export function saveName(name: string) {
  current = cleanName(name);
  try {
    if (current) localStorage.setItem(KEY, current);
    else localStorage.removeItem(KEY);
  } catch {
    // En memoria.
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useName(): string {
  return useSyncExternalStore(subscribe, loadName, () => '');
}
