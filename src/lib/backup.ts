import type { CoreMode } from './core';
import { sanitizeCustom, type CustomCredits } from './credits';
import { cleanLearned } from './lyftaMatch';
import { planFrom, summaryFrom, templateFrom } from './storage';
import type { Plan } from './types';
import { toTemplate, weekProgress, type WeekSummary, type WeekTemplate } from './week';

/**
 * Copia de seguridad: todo lo que la persona guarda en este navegador, en un archivo .json.
 * Sirve para no perderlo al borrar los datos del navegador y para llevarlo a otro dispositivo.
 */
export interface Backup {
  app: 'VolumenPlan';
  version: 1;
  /** Cuándo se descargó (ISO). */
  savedAt: string;
  plan: Plan;
  template: WeekTemplate;
  core: CoreMode;
  credits: CustomCredits;
  lyftaNames: Record<string, string>;
  summary: WeekSummary | null;
}

export function makeBackup(parts: Omit<Backup, 'app' | 'version' | 'savedAt'>, now = new Date()): Backup {
  return { app: 'VolumenPlan', version: 1, savedAt: now.toISOString(), ...parts };
}

export type BackupError = 'json' | 'app' | 'plan';
export type BackupRead = { ok: true; backup: Backup } | { ok: false; error: BackupError };

/** Lee y limpia una copia. Lo que no se entienda se descarta; sin un plan válido, no es una copia. */
export function readBackup(text: string): BackupRead {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: 'json' };
  }
  const b = raw as Partial<Backup> | null;
  if (!b || typeof b !== 'object' || b.app !== 'VolumenPlan') return { ok: false, error: 'app' };
  const plan = planFrom(b.plan);
  if (!plan) return { ok: false, error: 'plan' };
  const savedAt = typeof b.savedAt === 'string' && !Number.isNaN(Date.parse(b.savedAt)) ? b.savedAt : '';
  return {
    ok: true,
    backup: {
      app: 'VolumenPlan',
      version: 1,
      savedAt,
      plan,
      template: templateFrom(b.template) ?? toTemplate(plan.sessions),
      core: b.core === 'detallado' ? 'detallado' : 'simple',
      credits: sanitizeCustom(b.credits),
      lyftaNames: cleanLearned(b.lyftaNames),
      summary: summaryFrom(b.summary),
    },
  };
}

/** Lo que se muestra de una copia antes de descargarla o cargarla. */
export interface BackupInfo {
  sessions: number;
  sessionsDone: number;
  sets: number;
  targets: number;
  credits: number;
}

export function backupInfo(b: Pick<Backup, 'plan' | 'credits'>): BackupInfo {
  const p = weekProgress(b.plan.sessions);
  return {
    sessions: p.sessions,
    sessionsDone: p.sessionsDone,
    sets: p.total,
    targets: Object.keys(b.plan.targets ?? {}).length,
    credits: Object.keys(b.credits).length,
  };
}

/** Nombre del archivo: volumenplan-copia-2026-12-28.json */
export function backupFileName(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `volumenplan-copia-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.json`;
}

const LAST_KEY = 'volumenplan:ultima-copia';

export function loadLastBackup(): string | null {
  try {
    return localStorage.getItem(LAST_KEY);
  } catch {
    return null;
  }
}

export function saveLastBackup(iso: string): void {
  try {
    localStorage.setItem(LAST_KEY, iso);
  } catch {
    // En memoria.
  }
}
