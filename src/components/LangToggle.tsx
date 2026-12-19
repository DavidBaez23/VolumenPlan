import { useI18n } from '../i18n/I18n';
import { LANGS, STRINGS, type Lang } from '../i18n/strings';

/** ES / EN. El idioma activo se marca con fondo y aria-pressed, no solo con color. */
export function LangToggle({ onChange, variant = 'shell' }: { onChange: (l: Lang) => void; variant?: 'shell' | 'phone' }) {
  const { lang, t } = useI18n();
  return (
    <div className={`lang lang--${variant}`} role="group" aria-label={t.langGroup}>
      {LANGS.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={lang === l}
          aria-label={STRINGS[l].langName}
          title={STRINGS[l].langName}
          onClick={() => onChange(l)}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
