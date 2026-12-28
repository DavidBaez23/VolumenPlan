import { nameSlug } from './name';
import type { CoreMode } from './core';
import { sanitizeCustom, type CustomCredits } from './credits';
import { cleanLearned } from './lyftaMatch';
import { historyFrom, planFrom, summaryFrom, templateFrom } from './storage';
import { mdToPlan, type SavedPlan } from './planMd';
import type { Plan } from './types';
import { toTemplate, weekProgress, type HistoryWeek, type WeekSummary, type WeekTemplate } from './week';

/**
 * Copia de seguridad en el formato .json de la primera versión. Hoy la copia se descarga en Markdown (planMd.ts);
 * el .json se sigue aceptando al cargar.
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
  history?: HistoryWeek[];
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
      history: historyFrom(b.history),
    },
  };
}

export type SavedRead = { ok: true; saved: SavedPlan; unknown: string[] } | { ok: false; error: BackupError };

/** Lee un archivo de "Mi plan": Markdown (el de hoy) o .json (el de la primera versión). */
export function readSaved(text: string): SavedRead {
  if (text.trimStart().startsWith('{')) {
    const r = readBackup(text);
    if (!r.ok) return r;
    const { plan, template, core, credits, lyftaNames, history } = r.backup;
    return { ok: true, unknown: [], saved: { plan, template, core, credits, lyftaNames, history: history ?? [] } };
  }
  const r = mdToPlan(text);
  if (!r.ok) return { ok: false, error: /volumenplan/i.test(text) ? 'plan' : 'app' };
  return r;
}

/** Lo que se muestra de una copia antes de descargarla o cargarla. */
export interface BackupInfo {
  sessions: number;
  sessionsDone: number;
  sets: number;
  targets: number;
  credits: number;
  weeks: number;
}

export function backupInfo(b: Pick<Backup, 'plan' | 'credits'> & { history?: HistoryWeek[] }): BackupInfo {
  const p = weekProgress(b.plan.sessions);
  return {
    sessions: p.sessions,
    sessionsDone: p.sessionsDone,
    sets: p.total,
    targets: Object.keys(b.plan.targets ?? {}).length,
    credits: Object.keys(b.credits).length,
    weeks: b.history?.length ?? 0,
  };
}

const stamp = (now: Date) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

/** Nombre del archivo: volumenplan-mi-plan-2026-12-28.md */
export const backupFileName = (now = new Date(), lang: 'es' | 'en' = 'es', name = '') =>
  `volumenplan-${nameSlug(name) ? `${nameSlug(name)}-` : ''}${lang === 'es' ? 'mi-plan' : 'my-plan'}-${stamp(now)}.md`;

/** Nombre del informe: volumenplan-semana-2026-12-28.pdf (con el lunes de la semana). */
export const reportFileName = (weekStart: string, lang: 'es' | 'en' = 'es', name = '') =>
  `volumenplan-${nameSlug(name) ? `${nameSlug(name)}-` : ''}${lang === 'es' ? 'semana' : 'week'}-${weekStart}.pdf`;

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
