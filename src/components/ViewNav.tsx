import { useI18n } from '../i18n/I18n';
import { viewHref, VIEWS, type View } from '../lib/view';

/** Semana · Mapa · Ejercicios · Reglas. En el teléfono va arriba, debajo del título, para no chocar con la hoja de volumen. */
export function ViewNav({ view, variant }: { view: View; variant: 'shell' | 'phone' }) {
  const { t } = useI18n();
  const label: Record<View, string> = { semana: t.viewWeek, mapa: t.viewMap, ejercicios: t.viewLibrary, reglas: t.viewRules };
  return (
    <nav className={`viewnav viewnav--${variant}`} aria-label={t.viewNav}>
      {VIEWS.map((v) => (
        <a key={v} className="viewnav__tab" href={viewHref(v)} aria-current={view === v ? 'page' : undefined}>
          {label[v]}
        </a>
      ))}
    </nav>
  );
}
