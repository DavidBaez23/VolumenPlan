import { useI18n } from '../i18n/I18n';
import type { PlanItem } from '../lib/types';
import { Alert, Check, Close, Plus } from './Icons';

/** Cómo quedó un ejercicio de una sesión hecha: icono y texto, nunca solo color. */
export function DoneState({ item, doneSets, missing }: { item: PlanItem; doneSets: number; missing: number }) {
  const { t } = useI18n();
  if (item.extra) {
    return (
      <span className="cstate cstate--extra">
        <Plus size={11} strokeWidth={2.8} /> {t.cardExtra}
      </span>
    );
  }
  if (doneSets === 0) {
    return (
      <span className="cstate cstate--none">
        <Close size={11} strokeWidth={2.8} /> {t.cardNotDone} · {t.cardDoneOf(0, item.sets)}
      </span>
    );
  }
  if (missing > 0) {
    return (
      <span className="cstate cstate--part">
        <Alert size={12} /> {t.cardDoneOf(doneSets, item.sets)} · {t.cardMissed(missing)}
      </span>
    );
  }
  return (
    <span className="cstate cstate--ok">
      <Check size={12} /> {doneSets === item.sets ? t.cardDoneFull : t.cardDoneOf(doneSets, item.sets)}
    </span>
  );
}
