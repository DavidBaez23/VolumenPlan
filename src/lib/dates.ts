import type { Lang } from '../i18n/strings';

/**
 * Fechas de la semana: siempre de lunes a domingo, guardadas como 'AAAA-MM-DD' (fecha local, sin hora),
 * para que no cambien con la zona horaria.
 */

const pad = (n: number) => String(n).padStart(2, '0');

export const isoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function parseIso(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export const isIsoDate = (v: unknown): v is string =>
  typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(parseIso(v).getTime()) && isoDate(parseIso(v)) === v;

export function addDays(iso: string, n: number): string {
  const d = parseIso(iso);
  d.setDate(d.getDate() + n);
  return isoDate(d);
}

/** El lunes de la semana de una fecha. */
export function mondayOf(d: Date): string {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const dow = (x.getDay() + 6) % 7; // lunes = 0
  x.setDate(x.getDate() - dow);
  return isoDate(x);
}

export const todayIso = (now = new Date()) => isoDate(now);

/** Relación de una semana con hoy: ya pasó, es esta o es una que viene. */
export function weekWhen(weekStart: string, now = new Date()): 'past' | 'current' | 'future' {
  const thisMonday = mondayOf(now);
  return weekStart < thisMonday ? 'past' : weekStart > thisMonday ? 'future' : 'current';
}

/** Semana que empieza al pulsar "Empezar semana nueva": la siguiente a la guardada, o esta si la guardada ya pasó. */
export function nextWeekStart(current: string, now = new Date()): string {
  const following = addDays(current, 7);
  const thisMonday = mondayOf(now);
  return following > thisMonday ? following : thisMonday;
}

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
const DAY_NAMES: string[][] = [
  ['lunes', 'lun', 'monday', 'mon'],
  ['martes', 'mar', 'tuesday', 'tue'],
  ['miercoles', 'mie', 'wednesday', 'wed'],
  ['jueves', 'jue', 'thursday', 'thu'],
  ['viernes', 'vie', 'friday', 'fri'],
  ['sabado', 'sab', 'saturday', 'sat'],
  ['domingo', 'dom', 'sunday', 'sun'],
];

/** Día de la semana (lunes = 0) que nombra el texto del día de una sesión, o null ("Por definir", texto libre). */
export function dayIndex(label: string): number | null {
  const n = norm(label);
  const k = DAY_NAMES.findIndex((names) => names.includes(n));
  return k >= 0 ? k : null;
}

/** Fecha de una sesión dentro de su semana, si su día es un día de la semana. */
export function sessionDate(weekStart: string, day: string): string | null {
  const k = dayIndex(day);
  return k == null ? null : addDays(weekStart, k);
}

const locale = (lang: Lang) => (lang === 'es' ? 'es-CO' : 'en-US');
function parts(iso: string, lang: Lang, opts: Intl.DateTimeFormatOptions) {
  const out: Partial<Record<Intl.DateTimeFormatPartTypes, string>> = {};
  for (const p of new Intl.DateTimeFormat(locale(lang), opts).formatToParts(parseIso(iso))) out[p.type] = p.value.replace(/\./g, '');
  return out;
}
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "28 dic" / "Dec 28" */
export function shortDate(iso: string, lang: Lang): string {
  const p = parts(iso, lang, { day: 'numeric', month: 'short' });
  return lang === 'es' ? `${p.day} ${p.month}` : `${p.month} ${p.day}`;
}

/** "28 de diciembre de 2026" / "December 28, 2026" */
export function longDate(iso: string, lang: Lang): string {
  const p = parts(iso, lang, { day: 'numeric', month: 'long', year: 'numeric' });
  return lang === 'es' ? `${p.day} de ${p.month} de ${p.year}` : `${p.month} ${p.day}, ${p.year}`;
}

/** "28 dic al 3 ene" / "Dec 28 to Jan 3" */
export function weekRangeShort(weekStart: string, lang: Lang): string {
  const end = addDays(weekStart, 6);
  return `${shortDate(weekStart, lang)} ${lang === 'es' ? 'al' : 'to'} ${shortDate(end, lang)}`;
}

/** "del 21 al 27 de diciembre de 2026", "del 28 de diciembre de 2026 al 3 de enero de 2027" / "December 21 to 27, 2026" */
export function weekRangeLong(weekStart: string, lang: Lang): string {
  const end = addDays(weekStart, 6);
  const a = parts(weekStart, lang, { day: 'numeric', month: 'long', year: 'numeric' });
  const b = parts(end, lang, { day: 'numeric', month: 'long', year: 'numeric' });
  if (lang === 'es') {
    if (a.year !== b.year) return `del ${a.day} de ${a.month} de ${a.year} al ${b.day} de ${b.month} de ${b.year}`;
    if (a.month !== b.month) return `del ${a.day} de ${a.month} al ${b.day} de ${b.month} de ${b.year}`;
    return `del ${a.day} al ${b.day} de ${b.month} de ${b.year}`;
  }
  if (a.year !== b.year) return `${a.month} ${a.day}, ${a.year} to ${b.month} ${b.day}, ${b.year}`;
  if (a.month !== b.month) return `${a.month} ${a.day} to ${b.month} ${b.day}, ${b.year}`;
  return `${a.month} ${a.day} to ${b.day}, ${b.year}`;
}

/** Nombre corto del día con su número: "Mié 30" / "Wed 30" */
export function dayShort(iso: string, lang: Lang): string {
  const p = parts(iso, lang, { weekday: 'short', day: 'numeric' });
  return `${cap(p.weekday ?? '')} ${p.day}`;
}

/** Nombre del día: "Miércoles" / "Wednesday" */
export function dayName(iso: string, lang: Lang): string {
  return cap(parts(iso, lang, { weekday: 'long' }).weekday ?? '');
}
