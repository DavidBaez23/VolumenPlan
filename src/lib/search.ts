import { categoryOf, type EquipCategory } from '../data/equipment';
import { EXERCISES, type Credits, type Exercise } from '../data/exercises';
import type { MuscleId } from '../data/muscles';
import type { Lang } from '../i18n/strings';

export const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Se busca en los dos idiomas a la vez: el nombre de Lyfta, el español y los alias del proyecto.
const INDEX = EXERCISES.map((e) => ({ ex: e, text: normalize([e.name, e.es, ...(e.aka ?? [])].join(' ')), equip: categoryOf(e.id) }));

export interface CatalogQuery {
  q: string;
  muscle: MuscleId | '';
  equip: EquipCategory | '';
  credits: (ex: Exercise) => Credits;
  label: (ex: Exercise) => string;
  lang: Lang;
  /** Solo estos ejercicios (p. ej. los de la semana). */
  only?: ReadonlySet<string>;
}

/**
 * Ejercicios que coinciden con la búsqueda, separados en los básicos de cualquier gym y el resto.
 * Con un músculo elegido, primero los que más le acreditan; si no (o a igual crédito), por nombre.
 */
export function searchCatalog({ q, muscle, equip, credits, label, lang, only }: CatalogQuery): { common: Exercise[]; more: Exercise[] } {
  const tokens = normalize(q).split(/\s+/).filter(Boolean);
  const found = INDEX.filter(
    (r) =>
      (!only || only.has(r.ex.id)) &&
      tokens.every((tk) => r.text.includes(tk)) &&
      (!muscle || credits(r.ex)[muscle] != null) &&
      (!equip || r.equip === equip),
  ).map((r) => r.ex);
  const byName = (a: Exercise, b: Exercise) => label(a).localeCompare(label(b), lang);
  const order = muscle
    ? (a: Exercise, b: Exercise) => (credits(b)[muscle] ?? 0) - (credits(a)[muscle] ?? 0) || byName(a, b)
    : byName;
  const sorted = found.sort(order);
  return { common: sorted.filter((e) => e.common), more: sorted.filter((e) => !e.common) };
}
