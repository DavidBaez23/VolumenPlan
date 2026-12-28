import { pdf } from '@react-pdf/renderer';
import regular from '@fontsource/barlow/files/barlow-latin-400-normal.woff?url';
import medium from '@fontsource/barlow/files/barlow-latin-500-normal.woff?url';
import semibold from '@fontsource/barlow/files/barlow-latin-600-normal.woff?url';
import bold from '@fontsource/barlow/files/barlow-latin-700-normal.woff?url';
import numSemibold from '@fontsource/barlow-semi-condensed/files/barlow-semi-condensed-latin-600-normal.woff?url';
import numBold from '@fontsource/barlow-semi-condensed/files/barlow-semi-condensed-latin-700-normal.woff?url';
import type { Lang } from '../i18n/strings';
import { buildReport, type ReportInput } from '../lib/report';
import { ReportDocument, registerReportFonts } from './WeekReportPdf';

/**
 * Arma el PDF de una semana en el navegador. Este módulo (y la librería de PDF) se carga solo al pedir un informe:
 * la página no paga por él.
 */
export async function renderReport(input: ReportInput, lang: Lang): Promise<Blob> {
  registerReportFonts({ regular, medium, semibold, bold, numSemibold, numBold });
  const report = buildReport(input, lang);
  return pdf(<ReportDocument report={report} lang={lang} />).toBlob();
}
