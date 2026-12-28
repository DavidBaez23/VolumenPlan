import { describe, expect, it } from 'vitest';
import { DEFAULT_PLAN } from '../data/defaultPlan';
import { backupFileName, backupInfo, makeBackup, readBackup } from './backup';
import { planReducer } from './plan';
import { toTemplate } from './week';

const plan = planReducer(DEFAULT_PLAN, { type: 'markDone', sessionId: 's1', done: true });
const full = makeBackup(
  {
    plan: { ...plan, targets: { cuad: { min: 7, max: null } } },
    template: toTemplate(DEFAULT_PLAN.sessions),
    core: 'detallado',
    credits: { jalon: { dor: 1, esp: 0.3 } },
    lyftaNames: { 'sled hack squat': 'hack' },
    summary: { met: 11, targets: 15, done: 82, planned: 102 },
  },
  new Date('2026-12-28T06:00:00Z'),
);

describe('copia de seguridad', () => {
  it('ida y vuelta: lo que se descarga es lo que se carga', () => {
    const read = readBackup(JSON.stringify(full));
    expect(read.ok).toBe(true);
    if (!read.ok) return;
    expect(read.backup.plan.sessions[0].done).toBe(true);
    expect(read.backup.plan.targets).toEqual({ cuad: { min: 7, max: null } });
    expect(read.backup.core).toBe('detallado');
    expect(read.backup.credits).toEqual({ jalon: { dor: 1, esp: 0.3 } });
    expect(read.backup.lyftaNames).toEqual({ 'sled hack squat': 'hack' });
    expect(read.backup.summary).toEqual({ met: 11, targets: 15, done: 82, planned: 102 });
    expect(read.backup.savedAt).toBe('2026-12-28T06:00:00.000Z');
  });

  it('rechaza lo que no es una copia', () => {
    expect(readBackup('esto no es json')).toEqual({ ok: false, error: 'json' });
    expect(readBackup(JSON.stringify({ hola: 1 }))).toEqual({ ok: false, error: 'app' });
    expect(readBackup(JSON.stringify({ app: 'VolumenPlan', plan: { sessions: [] } }))).toEqual({ ok: false, error: 'plan' });
  });

  it('limpia lo que no se entiende sin perder el resto', () => {
    const dirty = JSON.parse(JSON.stringify(full));
    dirty.plan.sessions[0].items.push({ uid: 'x', exerciseId: 'noExiste', sets: 3 });
    dirty.core = 'raro';
    dirty.lyftaNames = { a: 'noExiste', b: 'hack' };
    delete dirty.template;
    const read = readBackup(JSON.stringify(dirty));
    expect(read.ok).toBe(true);
    if (!read.ok) return;
    expect(read.backup.plan.sessions[0].items.some((i) => i.exerciseId === 'noExiste')).toBe(false);
    expect(read.backup.core).toBe('simple');
    expect(read.backup.lyftaNames).toEqual({ b: 'hack' });
    // Sin semana tipo en la copia, la semana de la copia hace de semana tipo.
    expect(read.backup.template.sessions).toHaveLength(4);
  });

  it('resume lo que trae y nombra el archivo con la fecha', () => {
    expect(backupInfo(full)).toEqual({ sessions: 4, sessionsDone: 1, sets: 102, targets: 1, credits: 1, weeks: 0 });
    expect(backupFileName(new Date(2026, 11, 28))).toBe('volumenplan-mi-plan-2026-12-28.md');
  });
});
