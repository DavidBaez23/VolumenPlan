import { describe, expect, it } from 'vitest';
import { DEFAULT_PLAN } from '../data/defaultPlan';
import { backupFileName, reportFileName } from './backup';
import { cleanName, nameSlug } from './name';
import { mdToPlan, planToMd } from './planMd';
import { buildReport } from './report';
import { toTemplate } from './week';

const NOW = new Date(2026, 11, 28, 10, 0);

describe('nombre', () => {
  it('se limpia y da nombres de archivo legibles', () => {
    expect(cleanName('  José   María \n')).toBe('José María');
    expect(cleanName('<script>')).toBe('script');
    expect(cleanName('x'.repeat(50))).toHaveLength(30);
    expect(nameSlug('José María')).toBe('jose-maria');
    expect(backupFileName(NOW, 'es', 'David Báez')).toBe('volumenplan-david-baez-mi-plan-2026-12-28.md');
    expect(backupFileName(NOW, 'es')).toBe('volumenplan-mi-plan-2026-12-28.md');
    expect(reportFileName('2026-12-28', 'es', 'David')).toBe('volumenplan-david-semana-2026-12-28.pdf');
  });

  it('va en Mi plan (.md) y vuelve al cargarlo', () => {
    const base = { plan: DEFAULT_PLAN, template: toTemplate(DEFAULT_PLAN.sessions), core: 'simple' as const, credits: {}, lyftaNames: {}, history: [] };
    const md = planToMd({ ...base, name: 'David' }, 'es', NOW);
    expect(md).toContain('- Nombre: David');
    const r = mdToPlan(md);
    expect(r.ok && r.saved.name).toBe('David');
    const none = mdToPlan(planToMd(base, 'en', NOW));
    expect(none.ok && none.saved.name).toBeUndefined();
  });

  it('el informe lo lleva', () => {
    const r = buildReport({ weekStart: '2026-12-28', sessions: DEFAULT_PLAN.sessions, targets: {}, mode: 'simple', custom: {}, name: 'David' }, 'es', NOW);
    expect(r.name).toBe('David');
  });
});
