import { EXERCISES, EXERCISE_BY_ID } from '../data/exercises';
import { MUSCLES, MUSCLE_EN, type MuscleId } from '../data/muscles';
import { exerciseNameById, muscleName } from '../i18n/names';
import type { Lang } from '../i18n/strings';
import type { CoreMode } from './core';
import { sanitizeCustom, type CustomCredits } from './credits';
import { isIsoDate, longDate, mondayOf, parseIso, weekRangeLong } from './dates';
import { matchExercise, normName } from './lyftaMatch';
import { cleanName } from './name';
import { sessionCode } from './plan';
import { HISTORY_SESSIONS } from './history';
import type { Plan, PlanItem, Session, Target } from './types';
import { toTemplate, type HistoryWeek, type WeekSummary, type WeekTemplate } from './week';

/**
 * "Mi plan" en Markdown: se lee como un documento normal, se puede editar a mano y VolumenPlan lo vuelve a cargar.
 * Cada ejercicio es una línea "- Nombre: 4 series" (con ", hechas 3", ", no se hizo" o "[extra]" si hace falta).
 * El lector entiende los títulos y los nombres en español o en inglés.
 */

export interface SavedPlan {
  plan: Plan;
  template: WeekTemplate;
  core: CoreMode;
  credits: CustomCredits;
  lyftaNames: Record<string, string>;
  history: HistoryWeek[];
  /** Nombre de la persona, si lo dio en la bienvenida. */
  name?: string;
}

const T = {
  es: {
    title: 'Mi plan de VolumenPlan',
    name: 'Nombre',
    saved: (when: string) => `Guardado el ${when.replace(/\.$/, '')}.`,
    how: 'Para cargarlo, abre VolumenPlan, entra a Copia de seguridad y elige este archivo. Puedes editarlo: cada ejercicio va en una línea con sus series.',
    week: (range: string) => `Esta semana, ${range}`,
    template: 'Semana tipo',
    targets: 'Metas propias',
    recommended: 'Metas recomendadas',
    headFreq: '| Músculo | Mínimo | Máximo | Sesiones |',
    settings: 'Ajustes',
    lyfta: 'Nombres de Lyfta aprendidos',
    history: 'Semanas anteriores',
    histWeek: (range: string) => `Semana ${range}`,
    histSummary: (s: WeekSummary) => `Cumpliste ${s.met} de ${s.targets} metas e hiciste ${s.done} de ${s.planned} series.`,
    sets: (n: number) => `${n} ${n === 1 ? 'serie' : 'series'}`,
    done: (n: number) => `hechas ${n}`,
    notDone: 'no se hizo',
    doneTag: 'hecha',
    head: '| Músculo | Mínimo | Máximo |',
    noTarget: 'sin meta',
    noCap: 'sin techo',
    core: (m: CoreMode) => `Core: ${m === 'detallado' ? 'rotación y antirrotación' : 'abdomen y oblicuos'}`,
    creditsOf: (name: string) => `Créditos de ${name}`,
    noTargets: 'Ninguna: se usan las del sistema.',
  },
  en: {
    title: 'My VolumenPlan plan',
    name: 'Name',
    saved: (when: string) => `Saved on ${when.replace(/\.$/, '')}.`,
    how: 'To load it, open VolumenPlan, go to Backup and choose this file. You can edit it: each exercise goes on one line with its sets.',
    week: (range: string) => `This week, ${range}`,
    template: 'Typical week',
    targets: 'Own targets',
    recommended: 'Recommended targets',
    headFreq: '| Muscle | Minimum | Maximum | Sessions |',
    settings: 'Settings',
    lyfta: 'Learned Lyfta names',
    history: 'Previous weeks',
    histWeek: (range: string) => `Week of ${range}`,
    histSummary: (s: WeekSummary) => `You met ${s.met} of ${s.targets} targets and did ${s.done} of ${s.planned} sets.`,
    sets: (n: number) => `${n} ${n === 1 ? 'set' : 'sets'}`,
    done: (n: number) => `done ${n}`,
    notDone: 'not done',
    doneTag: 'done',
    head: '| Muscle | Minimum | Maximum |',
    noTarget: 'no target',
    noCap: 'no cap',
    core: (m: CoreMode) => `Core: ${m === 'detallado' ? 'rotation and anti-rotation' : 'abs and obliques'}`,
    creditsOf: (name: string) => `Credits for ${name}`,
    noTargets: 'None: the system targets apply.',
  },
};

// ---------- Escribir ----------

function itemLine(s: Session, i: PlanItem, lang: Lang): string {
  const w = T[lang];
  let line = `- ${exerciseNameById(i.exerciseId, lang)}: ${w.sets(i.sets)}`;
  if (s.done && i.extra) line += ' [extra]';
  else if (s.done && i.done != null && i.done !== i.sets) line += i.done === 0 ? `, ${w.notDone}` : `, ${w.done(i.done)}`;
  // En una sesión sin marcar, lo marcado por separado siempre lleva sus series hechas.
  else if (!s.done && i.done != null) line += `, ${w.done(i.done)}`;
  return line;
}

function sessionBlock(s: Session, index: number, level: string, lang: Lang, withDone: boolean): string[] {
  const head = `${level} ${sessionCode(index)} ${s.name}${s.day ? ` (${s.day})` : ''}${withDone && s.done ? ` [${T[lang].doneTag}]` : ''}`;
  return [head, ...s.items.map((i) => itemLine(withDone ? s : { ...s, done: false }, i, lang)), ''];
}

export function planToMd(data: SavedPlan, lang: Lang, now = new Date()): string {
  const w = T[lang];
  const when = `${longDate(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`, lang)}, ${now.toLocaleTimeString(lang === 'es' ? 'es-CO' : 'en-US', { hour: 'numeric', minute: '2-digit' })}`;
  const weekStart = data.plan.weekStart ?? mondayOf(now);
  const out: string[] = ['<!-- volumenplan 1 -->', `# ${w.title}`, '', w.saved(when), w.how, ''];

  out.push(`## ${w.week(weekRangeLong(weekStart, lang))}`, `<!-- semana ${weekStart} -->`, '');
  data.plan.sessions.forEach((s, k) => out.push(...sessionBlock(s, k, '###', lang, true)));

  out.push(`## ${w.template}`, '');
  data.template.sessions.forEach((s, k) => out.push(...sessionBlock(s, k, '###', lang, false)));

  out.push(`## ${w.targets}`, '');
  const targets = Object.entries(data.plan.targets ?? {}) as [MuscleId, Target][];
  if (targets.length === 0) out.push(w.noTargets, '');
  else {
    out.push(w.head, '|---|---|---|');
    for (const [id, t] of targets) out.push(`| ${muscleName(id, lang)} | ${t.min ?? w.noTarget} | ${t.min == null ? '' : t.max ?? w.noCap} |`);
    out.push('');
  }

  const rec = Object.entries(data.plan.recommended ?? {}) as [MuscleId, Target][];
  if (rec.length) {
    out.push(`## ${w.recommended}`);
    const p = data.plan.profile;
    if (p) out.push(`<!-- perfil zonas=${p.zones.join(',')} dias=${p.days.join(',')} rutina=${p.split} -->`);
    out.push('', w.headFreq, '|---|---|---|---|');
    for (const [id, t] of rec) out.push(`| ${muscleName(id, lang)} | ${t.min ?? w.noTarget} | ${t.min == null ? '' : t.max ?? w.noCap} | ${t.freq ?? ''} |`);
    out.push('');
  }

  out.push(`## ${w.settings}`, '');
  if (data.name) out.push(`- ${w.name}: ${data.name}`);
  out.push(`- ${w.core(data.core)}`);
  for (const [id, c] of Object.entries(data.credits)) {
    const list = (Object.entries(c) as [MuscleId, number][])
      .sort((a, b) => b[1] - a[1])
      .map(([m, v]) => `${muscleName(m, lang)} ${Math.round(v * 100)}`)
      .join(', ');
    out.push(`- ${w.creditsOf(exerciseNameById(id, lang))}: ${list}`);
  }
  out.push('');

  const learned = Object.entries(data.lyftaNames);
  if (learned.length) {
    out.push(`## ${w.lyfta}`, '');
    for (const [k, id] of learned) out.push(`- ${k}: ${exerciseNameById(id, lang)}`);
    out.push('');
  }

  if (data.history.length) {
    out.push(`## ${w.history}`, '');
    for (const h of data.history) {
      out.push(`### ${w.histWeek(weekRangeLong(h.weekStart, lang))}`, `<!-- semana ${h.weekStart} -->`, w.histSummary(h.summary), '');
      h.sessions.forEach((s, k) => out.push(...sessionBlock(s, k, '####', lang, true)));
    }
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
}

// ---------- Leer ----------

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

let nameIndex: Map<string, string> | null = null;
function exerciseIdFor(name: string): string | null {
  if (!nameIndex) {
    nameIndex = new Map();
    for (const ex of EXERCISES) for (const n of [ex.name, ex.es, ...(ex.aka ?? [])]) nameIndex.set(norm(n), ex.id);
  }
  return nameIndex.get(norm(name)) ?? matchExercise(name)?.exerciseId ?? null;
}

const muscleIndex = new Map<string, MuscleId>();
for (const m of MUSCLES) for (const n of [m.name, m.short, MUSCLE_EN[m.id].name, MUSCLE_EN[m.id].short]) muscleIndex.set(norm(n), m.id);
const muscleIdFor = (name: string) => muscleIndex.get(norm(name)) ?? null;

type Section = 'week' | 'template' | 'targets' | 'recommended' | 'settings' | 'lyfta' | 'history' | null;
function sectionOf(title: string): Section {
  const t = norm(title);
  if (t.startsWith('metas recomendadas') || t.startsWith('recommended targets')) return 'recommended';
  if (t.startsWith('esta semana') || t.startsWith('this week')) return 'week';
  if (t.startsWith('semana tipo') || t.startsWith('typical week')) return 'template';
  if (t.startsWith('metas') || t.includes('targets')) return 'targets';
  if (t.startsWith('ajustes') || t.startsWith('settings')) return 'settings';
  if (t.includes('lyfta')) return 'lyfta';
  if (t.startsWith('semanas anteriores') || t.startsWith('previous weeks')) return 'history';
  return null;
}

const NO_VALUE = new Set(['sin meta', 'sin techo', 'no target', 'no cap', '-', '–', '—', '']);
const num = (v: string): number | null => {
  const n = Number(v.replace(',', '.'));
  return Number.isFinite(n) && n >= 0 && n <= 60 ? n : null;
};

export type MdRead = { ok: true; saved: SavedPlan; unknown: string[] } | { ok: false; error: 'plan' };

export function mdToPlan(text: string): MdRead {
  const unknown = new Set<string>();
  const week: Session[] = [];
  const template: Session[] = [];
  const history: { weekStart: string | null; summary: WeekSummary | null; sessions: Session[] }[] = [];
  const targets: Partial<Record<MuscleId, Target>> = {};
  const recommended: Partial<Record<MuscleId, Target>> = {};
  let profile: Plan['profile'] | undefined;
  const credits: Record<string, Record<string, number>> = {};
  const lyftaNames: Record<string, string> = {};
  let core: CoreMode = 'simple';
  let name = '';
  let weekStart: string | null = null;
  let section: Section = null;
  let session: Session | null = null;

  const listFor = (): Session[] | null =>
    section === 'week' ? week : section === 'template' ? template : section === 'history' && history.length ? history[history.length - 1].sessions : null;

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;

    const h2 = line.match(/^##\s+(.+)$/);
    if (h2 && !line.startsWith('###')) {
      section = sectionOf(h2[1]);
      session = null;
      continue;
    }

    const date = line.match(/^<!--\s*(?:semana|week)\s+(\d{4}-\d{2}-\d{2})\s*-->$/i);
    if (date) {
      if (section === 'week') weekStart = date[1];
      else if (section === 'history' && history.length) history[history.length - 1].weekStart = date[1];
      continue;
    }
    const prof = line.match(/^<!--\s*(?:perfil|profile)\s+(?:zonas|zones)=([\w,]*)\s+(?:dias|days)=([\d,]*)\s+(?:rutina|split)=(\w+)\s*-->$/i);
    if (prof) {
      profile = { zones: prof[1].split(',').filter(Boolean), days: prof[2].split(',').filter(Boolean).map(Number), split: prof[3] };
      continue;
    }
    if (line.startsWith('<!--')) continue;

    // En "Semanas anteriores", ### es una semana y #### una sesión; en las demás, ### es una sesión.
    if (section === 'history' && /^###\s/.test(line)) {
      history.push({ weekStart: null, summary: null, sessions: [] });
      session = null;
      continue;
    }
    const sh = line.match(/^#{3,4}\s+(.+)$/);
    if (sh && (section === 'week' || section === 'template' || section === 'history')) {
      const list = listFor();
      if (!list) continue;
      let title = sh[1];
      const done = /\[(hecha|done)\]/i.test(title);
      title = title.replace(/\[[^\]]*\]/g, '').trim();
      const dayMatch = title.match(/\(([^()]*)\)\s*$/);
      const day = dayMatch ? dayMatch[1].trim() : '';
      if (dayMatch) title = title.slice(0, dayMatch.index).trim();
      title = title.replace(/^S\d+\s+/i, '').trim();
      const id = `${section === 'history' ? `h${history.length}-` : ''}s${list.length + 1}`;
      session = { id, name: title, day, items: [] };
      if (done && section !== 'template') session.done = true;
      list.push(session);
      continue;
    }

    if (section === 'history' && history.length && /(metas|targets)/i.test(line) && !line.startsWith('-')) {
      const n = (line.match(/\d+/g) ?? []).map(Number);
      if (n.length >= 4) history[history.length - 1].summary = { met: n[0], targets: n[1], done: n[2], planned: n[3] };
      continue;
    }

    const item = line.match(/^[-*]\s+(.+)$/);
    if (item && session && (section === 'week' || section === 'template' || section === 'history')) {
      const body = item[1];
      const m = body.match(/^(.+?):\s*(.+)$/) ?? body.match(/^(.+?)\s+(\d+\s*(?:series|serie|sets|set)?.*)$/i);
      if (!m) continue;
      const exId = exerciseIdFor(m[1]);
      const sets = Number((m[2].match(/\d+/) ?? ['0'])[0]);
      if (!exId) {
        unknown.add(m[1].trim());
        continue;
      }
      if (!(sets > 0)) continue;
      const it: PlanItem = { uid: `${session.id}-${session.items.length}`, exerciseId: exId, sets: Math.min(20, sets) };
      if (session.done) {
        if (/\[extra\]/i.test(m[2])) it.extra = true;
        else if (/(no se hizo|not done)/i.test(m[2])) it.done = 0;
        else {
          const d = m[2].match(/(?:hechas?|done)\s*(\d+)/i);
          if (d && Number(d[1]) !== sets) it.done = Math.min(20, Number(d[1]));
        }
      } else {
        const d = m[2].match(/(?:hechas?|done)\s*(\d+)/i);
        if (d && Number(d[1]) >= 1) it.done = Math.min(20, Number(d[1]));
      }
      session.items.push(it);
      continue;
    }

    if ((section === 'targets' || section === 'recommended') && line.startsWith('|')) {
      const cells = line.split('|').slice(1, -1).map((c) => c.trim());
      const id = cells[0] ? muscleIdFor(cells[0]) : null;
      if (!id) continue;
      const min = NO_VALUE.has(norm(cells[1] ?? '')) ? null : num(cells[1]);
      const maxRaw = NO_VALUE.has(norm(cells[2] ?? '')) ? null : num(cells[2] ?? '');
      const t: Target = { min, max: min == null || maxRaw == null || maxRaw < min ? null : maxRaw };
      if (section === 'recommended') {
        const f = NO_VALUE.has(norm(cells[3] ?? '')) ? null : num(cells[3] ?? '');
        t.freq = f != null && Number.isInteger(f) && f <= 7 ? f : null;
        recommended[id] = t;
      } else targets[id] = t;
      continue;
    }

    if (section === 'settings' && item) {
      const body = item[1];
      const nm = body.match(/^(?:nombre|name)\s*:\s*(.+)$/i);
      if (nm) {
        name = cleanName(nm[1]);
        continue;
      }
      if (/^core\s*:/i.test(body)) {
        core = /rotaci|rotation/i.test(body) ? 'detallado' : 'simple';
        continue;
      }
      const c = body.match(/^(?:cr[eé]ditos de|credits for)\s+(.+?):\s*(.+)$/i);
      if (c) {
        const exId = exerciseIdFor(c[1]);
        if (!exId) {
          unknown.add(c[1].trim());
          continue;
        }
        const map: Record<string, number> = {};
        for (const part of c[2].split(',')) {
          const pm = part.trim().match(/^(.+?)\s+(\d+)\s*%?$/);
          const mid = pm ? muscleIdFor(pm[1]) : null;
          if (pm && mid) map[mid] = Number(pm[2]) / 100;
        }
        credits[exId] = map;
      }
      continue;
    }

    if (section === 'lyfta' && item) {
      const m = item[1].match(/^(.+?):\s*(.+)$/);
      const exId = m ? exerciseIdFor(m[2]) : null;
      if (m && exId) lyftaNames[normName(m[1])] = exId;
    }
  }

  const sessions = week.filter((s) => s.name || s.items.length).slice(0, 7);
  if (sessions.length === 0) return { ok: false, error: 'plan' };
  const start = weekStart && isIsoDate(weekStart) ? mondayOf(parseIso(weekStart)) : mondayOf(new Date());
  const plan: Plan = { version: 1, title: '', weekStart: start, sessions, targets };
  if (Object.keys(recommended).length) plan.recommended = recommended;
  if (profile) plan.profile = profile;
  const hist: HistoryWeek[] = history
    .filter((h): h is { weekStart: string; summary: WeekSummary; sessions: Session[] } => !!h.weekStart && isIsoDate(h.weekStart) && !!h.summary)
    // Las metas de cada semana anterior no van en el archivo: se toman las de ahora.
    .map((h) => ({ weekStart: mondayOf(parseIso(h.weekStart)), sessions: h.sessions.slice(0, HISTORY_SESSIONS), targets, summary: h.summary }));
  return {
    ok: true,
    unknown: [...unknown],
    saved: {
      plan,
      template: template.length ? toTemplate(template.slice(0, 7)) : toTemplate(sessions),
      core,
      credits: sanitizeCustom(credits),
      lyftaNames: Object.fromEntries(Object.entries(lyftaNames).filter(([, id]) => !!EXERCISE_BY_ID[id])),
      history: hist,
      ...(name ? { name } : {}),
    },
  };
}
