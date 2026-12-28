import type { Exercise } from '../data/exercises';
import { useI18n } from '../i18n/I18n';
import { useCore } from '../lib/CoreContext';

/** Detrás del reparto de créditos: "ajustado" si la persona lo cambió en Reglas; si no, "estimado" cuando aplica. */
export function CreditMark({ ex }: { ex: Exercise }) {
  const { t } = useI18n();
  const { custom } = useCore();
  if (custom[ex.id]) return <span className="est est--own"> · {t.adjusted}</span>;
  return ex.status === 'estimado' ? <span className="est"> · {t.estimated}</span> : null;
}
