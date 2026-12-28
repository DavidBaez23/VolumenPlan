import { Circle, Document, Font, Line, Page, Path, Rect, StyleSheet, Svg, Text, View } from '@react-pdf/renderer';
import { BODY_BACK, BODY_FRONT, OUTLINE_BACK, OUTLINE_FRONT, VIEWBOX_BACK, VIEWBOX_FRONT, type BodyRegion } from '../data/bodyMap';
import type { Lang } from '../i18n/strings';
import { BODY_HAIR, BODY_OFF, BODY_SKIN, SKIN } from '../lib/bodyRegions';
import { sessionColor } from '../lib/colors';
import { sessionCode } from '../lib/plan';
import type { Report, ReportMuscle, ReportSession } from '../lib/report';
import { fmt } from '../lib/volume';
import { COVER_STEPS, NO_TARGET_FILL, type MapFills } from '../lib/weekMap';

/**
 * Informe PDF de una semana: más gráfico que detallado. Tres páginas: resumen (cifras, día a día y lo que faltó),
 * músculos (mapa del cuerpo y barras frente a la meta) y sesiones (cada serie como un cuadro).
 */

export interface ReportFonts {
  regular: string;
  medium: string;
  semibold: string;
  bold: string;
  numSemibold: string;
  numBold: string;
}

let registered = false;
export function registerReportFonts(f: ReportFonts) {
  if (registered) return;
  Font.register({
    family: 'Barlow',
    fonts: [
      { src: f.regular, fontWeight: 400 },
      { src: f.medium, fontWeight: 500 },
      { src: f.semibold, fontWeight: 600 },
      { src: f.bold, fontWeight: 700 },
    ],
  });
  Font.register({ family: 'BarlowNum', fonts: [{ src: f.numSemibold, fontWeight: 600 }, { src: f.numBold, fontWeight: 700 }] });
  // Sin cortar palabras con guion.
  Font.registerHyphenationCallback((w) => [w]);
  registered = true;
}

const C = {
  navy: '#0e1b2e',
  navy2: '#16263d',
  ink: '#131a24',
  ink2: '#3b4656',
  ink3: '#5b6576',
  line: '#dde1e7',
  track: '#edf0f4',
  band: '#d3dae4',
  soft: '#f3f5f8',
  green: '#0e7c3a',
  greenSoft: '#e7f4ec',
  amber: '#b86e00',
  amberSoft: '#fff3df',
  red: '#c2410c',
  blue: '#1f5fd1',
  purple: '#6a4ce2',
  headInk: '#c9d6e6',
};

const T = {
  es: {
    title: 'Tu semana',
    titleNow: 'Tu semana hasta hoy',
    titleOf: (n: string) => `La semana de ${n}`,
    brandOf: (n: string) => `VolumenPlan de ${n}`,
    ofSets: 'de las series programadas',
    of: (a: number, b: number) => `${a} de ${b}`,
    kSessions: 'Sesiones hechas',
    kSets: 'Series hechas',
    kTargets: 'Metas de volumen cumplidas',
    kFreq: 'Metas de frecuencia cumplidas',
    dayByDay: 'Día a día',
    noDay: 'Sin día asignado',
    rest: 'Libre',
    on: 'Hecha',
    part: 'En parte',
    off: 'Sin hacer',
    upcoming: 'Por hacer',
    sets: (d: number, p: number) => (d === p ? `${d} series` : `${d} de ${p} series`),
    missing: 'Lo que faltó',
    missingNow: 'Lo que falta',
    toDo: (list: string) => `Por hacer: ${list}`,
    shortTitle: 'Músculos por debajo de su meta',
    missedTitle: 'Ejercicios sin completar',
    allTargets: 'Cumpliste todas tus metas de volumen.',
    nothingMissed: 'Hiciste todo lo programado en las sesiones hechas.',
    gap: (v: string) => `faltan ${v}`,
    more: (n: number) => `y ${n} más`,
    notDone: (list: string) => `Sin hacer: ${list}`,
    inProgress: 'Semana en curso: el informe muestra lo hecho hasta hoy.',
    musclesTitle: 'Cada músculo frente a su meta',
    musclesLead: 'Las barras muestran lo hecho. La línea marca la meta mínima y la franja gris, el rango.',
    cover: 'Meta mínima cubierta',
    covers: ['menos de 50\u00a0%', '50 a 79\u00a0%', '80 a 99\u00a0%', 'cumplida'],
    coverSin: 'sin meta',
    coverNone: 'sin series',
    front: 'Frente',
    back: 'Espalda',
    lDone: 'Hecho',
    lPending: 'Aún en plan',
    lMin: 'Meta mínima',
    zona: 'cumplida',
    pasa: (v: string) => `pasa por ${v}`,
    sin: 'sin meta',
    sessionsTitle: 'Sesión por sesión',
    sqDone: 'Serie hecha',
    sqMissed: 'Serie que faltó',
    sqPlan: 'Serie por hacer',
    sqExtra: 'Extra, sin programar',
    rules:
      'Cómo se cuenta: el músculo principal de un ejercicio suma la serie completa, un secundario la mitad y una asistencia entre un 20 y un 30\u00a0%. Una sesión cuenta para la frecuencia de un músculo si le da 2 series o más con créditos del 50\u00a0% o más.',
    page: (a: number, b: number) => `Página ${a} de ${b}`,
    made: 'Hecho con VolumenPlan',
  },
  en: {
    title: 'Your week',
    titleNow: 'Your week so far',
    titleOf: (n: string) => `${n}’s week`,
    brandOf: (n: string) => `VolumenPlan for ${n}`,
    ofSets: 'of the planned sets',
    of: (a: number, b: number) => `${a} of ${b}`,
    kSessions: 'Sessions done',
    kSets: 'Sets done',
    kTargets: 'Volume targets met',
    kFreq: 'Frequency targets met',
    dayByDay: 'Day by day',
    noDay: 'No day set',
    rest: 'Free',
    on: 'Done',
    part: 'Partly',
    off: 'Not done',
    upcoming: 'To do',
    sets: (d: number, p: number) => (d === p ? `${d} sets` : `${d} of ${p} sets`),
    missing: 'What was missed',
    missingNow: 'What’s left',
    toDo: (list: string) => `To do: ${list}`,
    shortTitle: 'Muscles below target',
    missedTitle: 'Exercises not completed',
    allTargets: 'You met every volume target.',
    nothingMissed: 'You did everything planned in the sessions you did.',
    gap: (v: string) => `${v} to go`,
    more: (n: number) => `and ${n} more`,
    notDone: (list: string) => `Not done: ${list}`,
    inProgress: 'Week in progress: this report shows what is done so far.',
    musclesTitle: 'Each muscle against its target',
    musclesLead: 'Bars show what was done. The line marks the minimum target and the grey band the range.',
    cover: 'Minimum target covered',
    covers: ['under 50%', '50 to 79%', '80 to 99%', 'met'],
    coverSin: 'no target',
    coverNone: 'no sets',
    front: 'Front',
    back: 'Back',
    lDone: 'Done',
    lPending: 'Still planned',
    lMin: 'Minimum target',
    zona: 'met',
    pasa: (v: string) => `over by ${v}`,
    sin: 'no target',
    sessionsTitle: 'Session by session',
    sqDone: 'Set done',
    sqMissed: 'Missed set',
    sqPlan: 'Set to do',
    sqExtra: 'Extra, not planned',
    rules:
      'How it counts: an exercise’s main muscle gets the full set, a secondary one half and an assisting one 20 to 30%. A session counts toward a muscle’s frequency if it gives 2 or more sets with credits of 50% or more.',
    page: (a: number, b: number) => `Page ${a} of ${b}`,
    made: 'Made with VolumenPlan',
  },
};
type Words = (typeof T)['es'];

const s = StyleSheet.create({
  page: { fontFamily: 'Barlow', fontSize: 9, color: C.ink, paddingBottom: 40, backgroundColor: '#ffffff' },
  body: { paddingHorizontal: 34 },
  head: { backgroundColor: C.navy, paddingHorizontal: 34, paddingTop: 26, paddingBottom: 22, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  brand: { fontSize: 9, fontWeight: 600, color: '#8fa6c2', letterSpacing: 1.2, marginBottom: 6 },
  title: { fontSize: 30, fontWeight: 700, color: '#ffffff', lineHeight: 1.05 },
  range: { fontSize: 12, color: C.headInk, marginTop: 6 },
  bigPct: { fontFamily: 'BarlowNum', fontSize: 44, fontWeight: 700, color: '#ffffff', textAlign: 'right', lineHeight: 1 },
  bigPctLabel: { fontSize: 10, color: C.headInk, textAlign: 'right', marginTop: 2 },
  miniHead: { backgroundColor: C.navy, paddingHorizontal: 34, paddingVertical: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  miniTitle: { fontSize: 17, fontWeight: 700, color: '#ffffff' },
  miniRange: { fontSize: 10, color: C.headInk },
  h2: { fontSize: 13, fontWeight: 700, marginTop: 20, marginBottom: 8, color: C.ink },
  note: { fontSize: 9, color: C.ink3, lineHeight: 1.4 },
  footer: { position: 'absolute', bottom: 18, left: 34, right: 34, flexDirection: 'row', justifyContent: 'space-between', fontSize: 8, color: C.ink3 },
});

const pct = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 100) : 0);

function Footer({ w }: { w: Words }) {
  return (
    <View style={s.footer} fixed>
      <Text>{w.made}</Text>
      <Text render={({ pageNumber, totalPages }) => w.page(pageNumber, totalPages)} />
    </View>
  );
}

// ---------- Piezas gráficas ----------

function arc(c: number, r: number, f: number) {
  const a = (-90 + 360 * f) * (Math.PI / 180);
  const x = c + r * Math.cos(a);
  const y = c + r * Math.sin(a);
  return `M ${c} ${c - r} A ${r} ${r} 0 ${f > 0.5 ? 1 : 0} 1 ${x.toFixed(2)} ${y.toFixed(2)}`;
}

function Ring({ value, total, color, size = 78 }: { value: number; total: number; color: string; size?: number }) {
  const c = size / 2;
  const r = c - 5;
  const f = total > 0 ? Math.min(1, value / total) : 0;
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <Circle cx={c} cy={c} r={r} stroke={C.track} strokeWidth={8} fill="none" />
        {f >= 0.999 ? (
          <Circle cx={c} cy={c} r={r} stroke={color} strokeWidth={8} fill="none" />
        ) : f > 0 ? (
          <Path d={arc(c, r, f)} stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" />
        ) : null}
      </Svg>
      <View style={{ position: 'absolute', top: 0, left: 0, width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontFamily: 'BarlowNum', fontWeight: 700, fontSize: 17, color: C.ink }}>{`${pct(value, total)}\u00a0%`}</Text>
      </View>
    </View>
  );
}

function Kpi({ label, value, total, color, w }: { label: string; value: number; total: number; color: string; w: Words }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', paddingVertical: 12, paddingHorizontal: 6, borderRadius: 10, backgroundColor: C.soft }}>
      <Ring value={value} total={total} color={color} />
      <Text style={{ fontFamily: 'BarlowNum', fontWeight: 700, fontSize: 14, marginTop: 7 }}>{w.of(value, total)}</Text>
      <Text style={{ fontSize: 9, color: C.ink2, marginTop: 2, textAlign: 'center' }}>{label}</Text>
    </View>
  );
}

function stateLook(r: ReportSession, w: Words) {
  const col = sessionColor(r.index);
  if (r.state === 'on') return { bg: col.fill, border: col.fill, ink: col.ink, tag: w.on, dashed: false };
  if (r.state === 'part') return { bg: col.lane, border: C.amber, ink: C.ink, tag: w.part, dashed: false };
  return { bg: '#ffffff', border: '#b8c1cd', ink: C.ink3, tag: r.upcoming ? w.upcoming : w.off, dashed: true };
}

/** "29 series" si se hizo todo (o más) o si sigue sin hacer; "18 de 24 series" si faltó algo. */
const setsLabel = (r: ReportSession, w: Words) => (r.state === 'part' ? w.sets(r.done, r.planned) : w.sets(r.state === 'on' ? r.done : r.planned, r.state === 'on' ? r.done : r.planned));

function DayBlock({ r, w }: { r: ReportSession; w: Words }) {
  const look = stateLook(r, w);
  return (
    <View
      style={{
        backgroundColor: look.bg,
        borderColor: look.border,
        borderWidth: r.state === 'part' ? 1.4 : 1,
        borderStyle: look.dashed ? 'dashed' : 'solid',
        borderRadius: 6,
        padding: 6,
        marginBottom: 4,
      }}
    >
      <Text style={{ fontFamily: 'BarlowNum', fontWeight: 700, fontSize: 11, color: look.ink }}>{sessionCode(r.index)}</Text>
      <Text style={{ fontSize: 8.5, fontWeight: 600, color: look.ink, marginTop: 1, lineHeight: 1.15 }}>{r.name}</Text>
      <Text style={{ fontSize: 8, fontWeight: 700, color: look.ink, marginTop: 5 }}>{look.tag}</Text>
      <Text style={{ fontFamily: 'BarlowNum', fontWeight: 600, fontSize: 8.5, color: look.ink }}>{setsLabel(r, w)}</Text>
    </View>
  );
}

function MiniBar({ m, scale, width, height = 7 }: { m: ReportMuscle; scale: number; width: number; height?: number }) {
  const x = (v: number) => Math.max(0, Math.min(width, (v / scale) * width));
  const H = height + 3;
  const y = 1.5;
  const color = m.status === 'zona' ? C.green : m.status === 'falta' ? C.amber : m.status === 'pasa' ? C.red : '#8b96a6';
  return (
    <Svg width={width} height={H}>
      <Rect x={0} y={y} width={width} height={height} rx={2} fill={C.track} />
      {m.min != null && m.max != null && <Rect x={x(m.min)} y={y} width={x(m.max) - x(m.min)} height={height} fill={C.band} />}
      {m.pending > 0.05 && <Rect x={x(m.done)} y={y} width={Math.max(1, x(m.done + m.pending) - x(m.done))} height={height} fill={color} fillOpacity={0.25} />}
      {m.done > 0.05 && <Rect x={0} y={y} width={Math.max(2, x(m.done))} height={height} rx={2} fill={color} />}
      {m.min != null && <Line x1={x(m.min)} y1={0} x2={x(m.min)} y2={H} stroke={C.navy} strokeWidth={1.2} strokeDasharray="2 1.5" />}
    </Svg>
  );
}

function statusText(m: ReportMuscle, w: Words) {
  if (m.status === 'zona') return { text: w.zona, color: C.green };
  if (m.status === 'falta') return { text: w.gap(fmt(m.gap)), color: C.amber };
  if (m.status === 'pasa') return { text: w.pasa(fmt(m.done - (m.max ?? 0))), color: C.red };
  return { text: w.sin, color: C.ink3 };
}

function BodyFigure({ view, fills, width }: { view: 'front' | 'back'; fills: MapFills; width: number }) {
  const parts = view === 'front' ? BODY_FRONT : BODY_BACK;
  const paint = fills[view];
  return (
    <Svg width={width} height={width * 2} viewBox={view === 'front' ? VIEWBOX_FRONT : VIEWBOX_BACK}>
      {(Object.entries(parts) as [BodyRegion, string][]).map(([r, d]) => (
        <Path key={r} d={d} fill={r === 'hair' ? BODY_HAIR : SKIN.has(r) ? BODY_SKIN : paint.get(r) ?? BODY_OFF} />
      ))}
      <Path d={view === 'front' ? OUTLINE_FRONT : OUTLINE_BACK} fill="none" stroke="#9aa6b5" strokeWidth={5} />
    </Svg>
  );
}

function Swatch({ color, label, border }: { color: string; label: string; border?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
      <View style={{ width: 11, height: 11, borderRadius: 3, backgroundColor: color, borderWidth: border ? 0.8 : 0, borderColor: '#b8c1cd', marginRight: 6 }} />
      <Text style={{ fontSize: 8.5, color: C.ink2 }}>{label}</Text>
    </View>
  );
}

/** Una serie = un cuadro: lleno si se hizo, con borde ámbar si faltó, gris si sigue por hacer. */
function Squares({ planned, done, extra, color, off }: { planned: number; done: number; extra: boolean; color: string; off: boolean }) {
  const n = Math.max(planned, done);
  if (n > 12) return <Text style={{ fontFamily: 'BarlowNum', fontWeight: 700, fontSize: 9 }}>{off ? planned : `${done}/${planned}`}</Text>;
  return (
    <View style={{ flexDirection: 'row' }}>
      {Array.from({ length: n }, (_, k) => {
        const isDone = !off && k < done;
        const missed = !off && k >= done;
        return (
          <View
            key={k}
            style={{
              width: 7,
              height: 7,
              marginLeft: 2,
              borderRadius: 1.5,
              backgroundColor: isDone ? (extra ? C.blue : color) : '#ffffff',
              borderWidth: isDone ? 0 : 1,
              borderColor: missed ? C.amber : '#b8c1cd',
            }}
          />
        );
      })}
    </View>
  );
}

function SessionCard({ r, w }: { r: ReportSession; w: Words }) {
  const col = sessionColor(r.index);
  const look = stateLook(r, w);
  const pillBg = r.state === 'on' ? C.greenSoft : r.state === 'part' ? C.amberSoft : C.soft;
  const pillInk = r.state === 'on' ? C.green : r.state === 'part' ? C.amber : C.ink3;
  const off = r.state === 'off';
  return (
    <View wrap={false} style={{ width: '48.5%', marginBottom: 12, borderRadius: 10, borderWidth: 1, borderColor: C.line, overflow: 'hidden' }}>
      <View style={{ height: 5, backgroundColor: col.fill }} />
      <View style={{ padding: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={{ fontFamily: 'BarlowNum', fontWeight: 700, fontSize: 10, color: col.ink, backgroundColor: col.fill, borderRadius: 4, paddingHorizontal: 4, paddingVertical: 1.5, marginRight: 6 }}>
            {sessionCode(r.index)}
          </Text>
          <Text style={{ flex: 1, fontSize: 11.5, fontWeight: 700 }}>{r.name}</Text>
          <Text style={{ fontSize: 8, fontWeight: 700, color: pillInk, backgroundColor: pillBg, borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2 }}>{look.tag}</Text>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4, marginBottom: 6 }}>
          <Text style={{ fontSize: 8.5, color: C.ink3 }}>{r.date ?? ''}</Text>
          <Text style={{ fontFamily: 'BarlowNum', fontWeight: 600, fontSize: 9, color: C.ink2 }}>{setsLabel(r, w)}</Text>
        </View>
        {r.items.map((it, k) => (
          <View key={k} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 2.5, borderTopWidth: k ? 0.5 : 0, borderTopColor: C.line }}>
            <Text style={{ flex: 1, fontSize: 8.5, color: !off && it.marked && it.done === 0 && !it.extra ? C.ink3 : C.ink, paddingRight: 6 }}>
              {it.name}
              {it.extra ? <Text style={{ color: C.blue, fontWeight: 600 }}>{`  ${w.sqExtra}`}</Text> : null}
            </Text>
            <Squares planned={it.extra ? it.done : it.planned} done={it.done} extra={it.extra} color={col.fill} off={off || !it.marked} />
          </View>
        ))}
      </View>
    </View>
  );
}

// ---------- Documento ----------

export function ReportDocument({ report: r, lang }: { report: Report; lang: Lang }) {
  const w = T[lang];
  const [setsDone, setsPlanned] = r.kpi.sets;
  const groups = [...new Set(r.muscles.map((m) => m.group))];
  const missed = r.missed.slice(0, 9);
  const short = r.short.slice(0, 7);

  return (
    <Document title={`${r.name ? w.titleOf(r.name) : w.title} ${r.range}`} author={r.name || 'VolumenPlan'} creator="VolumenPlan" producer="VolumenPlan">
      {/* 1. Resumen */}
      <Page size="A4" style={s.page}>
        <View style={s.head}>
          <View>
            <Text style={s.brand}>{r.name ? w.brandOf(r.name).toUpperCase() : 'VOLUMENPLAN'}</Text>
            <Text style={s.title}>{r.inProgress ? w.titleNow : w.title}</Text>
            <Text style={s.range}>{r.range.charAt(0).toUpperCase() + r.range.slice(1)}</Text>
          </View>
          <View>
            <Text style={s.bigPct}>{`${pct(setsDone, setsPlanned)}\u00a0%`}</Text>
            <Text style={s.bigPctLabel}>{w.ofSets}</Text>
          </View>
        </View>
        <View style={s.body}>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 18 }}>
            <Kpi label={w.kSessions} value={r.kpi.sessions[0]} total={r.kpi.sessions[1]} color={C.navy} w={w} />
            <Kpi label={w.kSets} value={setsDone} total={setsPlanned} color={C.blue} w={w} />
            <Kpi label={w.kTargets} value={r.kpi.targets[0]} total={r.kpi.targets[1]} color={C.green} w={w} />
            <Kpi label={w.kFreq} value={r.kpi.freq[0]} total={r.kpi.freq[1]} color={C.purple} w={w} />
          </View>
          {r.inProgress && <Text style={[s.note, { marginTop: 8 }]}>{w.inProgress}</Text>}

          <Text style={s.h2}>{w.dayByDay}</Text>
          <View style={{ flexDirection: 'row', gap: 5 }}>
            {r.days.map((d, k) => (
              <View key={k} style={{ flex: 1 }}>
                <Text style={{ fontSize: 8.5, fontWeight: 600, color: C.ink2, marginBottom: 4, textAlign: 'center' }}>{d.label}</Text>
                <View style={{ minHeight: 92, borderRadius: 7, backgroundColor: C.soft, padding: 4 }}>
                  {d.sessions.length === 0 ? (
                    <Text style={{ fontSize: 8.5, color: '#9aa4b2', textAlign: 'center', marginTop: 38 }}>{w.rest}</Text>
                  ) : (
                    d.sessions.map((x) => <DayBlock key={x.index} r={x} w={w} />)
                  )}
                </View>
              </View>
            ))}
          </View>
          {r.undated.length > 0 && (
            <View style={{ marginTop: 8 }}>
              <Text style={{ fontSize: 8.5, fontWeight: 600, color: C.ink2, marginBottom: 4 }}>{w.noDay}</Text>
              <View style={{ flexDirection: 'row', gap: 5 }}>
                {r.undated.map((x) => (
                  <View key={x.index} style={{ width: 100 }}>
                    <DayBlock r={x} w={w} />
                  </View>
                ))}
              </View>
            </View>
          )}

          <View style={{ flexDirection: 'row', marginTop: 20 }}>
            <View style={{ width: 196, marginRight: 22 }}>
              <Text style={[s.h2, { marginTop: 0 }]}>{w.cover}</Text>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <View style={{ alignItems: 'center' }}>
                  <BodyFigure view="front" fills={r.fills} width={92} />
                  <Text style={{ fontSize: 8, color: C.ink3, marginTop: 2 }}>{w.front}</Text>
                </View>
                <View style={{ alignItems: 'center' }}>
                  <BodyFigure view="back" fills={r.fills} width={92} />
                  <Text style={{ fontSize: 8, color: C.ink3, marginTop: 2 }}>{w.back}</Text>
                </View>
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 }}>
                {[...COVER_STEPS].reverse().map((c, k) => (
                  <View key={c} style={{ width: '50%' }}>
                    <Swatch color={c} label={w.covers[3 - k]} />
                  </View>
                ))}
                <View style={{ width: '50%' }}>
                  <Swatch color={NO_TARGET_FILL} label={w.coverSin} />
                </View>
                <View style={{ width: '50%' }}>
                  <Swatch color={BODY_OFF} label={w.coverNone} border />
                </View>
              </View>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[s.h2, { marginTop: 0 }]}>{r.inProgress ? w.missingNow : w.missing}</Text>
              <Text style={{ fontSize: 9.5, fontWeight: 700, color: C.ink2, marginBottom: 6 }}>{w.shortTitle}</Text>
              {short.length === 0 ? (
                <Text style={[s.note, { color: C.green, fontWeight: 600 }]}>{w.allTargets}</Text>
              ) : (
                short.map((m) => (
                  <View key={m.id} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 5 }}>
                    <Text style={{ width: 84, fontSize: 8.5 }}>{m.name}</Text>
                    <MiniBar m={m} scale={Math.max(m.min ?? 1, m.done + m.pending) * 1.08} width={110} />
                    <Text style={{ flex: 1, textAlign: 'right', fontSize: 8.5, fontWeight: 700, color: C.amber }}>{w.gap(fmt(m.gap))}</Text>
                  </View>
                ))
              )}
              {r.short.length > short.length && <Text style={s.note}>{w.more(r.short.length - short.length)}</Text>}

              <Text style={{ fontSize: 9.5, fontWeight: 700, color: C.ink2, marginTop: 14, marginBottom: 6 }}>{w.missedTitle}</Text>
              {missed.length === 0 ? (
                <Text style={[s.note, { color: C.green, fontWeight: 600 }]}>{w.nothingMissed}</Text>
              ) : (
                missed.map((x, k) => {
                  const col = sessionColor(x.index);
                  return (
                    <View key={k} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                      <Text style={{ fontFamily: 'BarlowNum', fontWeight: 700, fontSize: 8, color: col.ink, backgroundColor: col.fill, borderRadius: 3, paddingHorizontal: 3, paddingVertical: 1, marginRight: 6 }}>
                        {sessionCode(x.index)}
                      </Text>
                      <Text style={{ flex: 1, fontSize: 8.5 }}>{x.name}</Text>
                      <Squares planned={x.planned} done={x.done} extra={false} color={col.fill} off={false} />
                    </View>
                  );
                })
              )}
              {r.missed.length > missed.length && <Text style={s.note}>{w.more(r.missed.length - missed.length)}</Text>}
              {r.notDone.some((x) => !x.upcoming) && (
                <Text style={[s.note, { marginTop: 6 }]}>{w.notDone(r.notDone.filter((x) => !x.upcoming).map((x) => `${sessionCode(x.index)} ${x.name}`).join(', '))}</Text>
              )}
              {r.notDone.some((x) => x.upcoming) && (
                <Text style={[s.note, { marginTop: 4 }]}>{w.toDo(r.notDone.filter((x) => x.upcoming).map((x) => `${sessionCode(x.index)} ${x.name}`).join(', '))}</Text>
              )}
            </View>
          </View>
        </View>
        <Footer w={w} />
      </Page>

      {/* 2. Músculos */}
      <Page size="A4" style={s.page}>
        <View style={s.miniHead}>
          <Text style={s.miniTitle}>{w.musclesTitle}</Text>
          <Text style={s.miniRange}>{r.range}</Text>
        </View>
        <View style={s.body}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 14, marginBottom: 6 }}>
            <Text style={[s.note, { flex: 1 }]}>{w.musclesLead}</Text>
            <View style={{ width: 14, height: 8, borderRadius: 2, backgroundColor: C.green, marginLeft: 12, marginRight: 4 }} />
            <Text style={{ fontSize: 8.5, color: C.ink2, marginRight: 12 }}>{w.lDone}</Text>
            {r.inProgress && (
              <>
                <View style={{ width: 14, height: 8, borderRadius: 2, backgroundColor: C.green, opacity: 0.25, marginRight: 4 }} />
                <Text style={{ fontSize: 8.5, color: C.ink2, marginRight: 12 }}>{w.lPending}</Text>
              </>
            )}
            <View style={{ width: 0, height: 11, borderLeftWidth: 1.2, borderLeftColor: C.navy, borderLeftStyle: 'dashed', marginRight: 4 }} />
            <Text style={{ fontSize: 8.5, color: C.ink2 }}>{w.lMin}</Text>
          </View>
          {groups.map((g) => (
            <View key={g} style={{ marginTop: 10 }} wrap={false}>
              <Text style={{ fontSize: 10.5, fontWeight: 700, color: C.ink, paddingBottom: 3, marginBottom: 5, borderBottomWidth: 0.8, borderBottomColor: C.line }}>
                {r.muscles.find((m) => m.group === g)?.groupName}
              </Text>
              {r.muscles
                .filter((m) => m.group === g)
                .map((m) => {
                  const st = statusText(m, w);
                  return (
                    <View key={m.id} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                      <Text style={{ width: 118, fontSize: 9.5 }}>{m.name}</Text>
                      <MiniBar m={m} scale={r.scale} width={280} height={11} />
                      <View style={{ flex: 1, alignItems: 'flex-end' }}>
                        <Text style={{ fontFamily: 'BarlowNum', fontWeight: 700, fontSize: 10.5 }}>
                          {fmt(m.done)}
                          {m.min != null ? <Text style={{ fontWeight: 600, color: C.ink3 }}>{` / ${m.max != null ? `${m.min} a ${m.max}` : m.min}`}</Text> : null}
                        </Text>
                        <Text style={{ fontSize: 8, fontWeight: 600, color: st.color }}>{st.text}</Text>
                      </View>
                    </View>
                  );
                })}
            </View>
          ))}
        </View>
        <Footer w={w} />
      </Page>

      {/* 3. Sesiones */}
      <Page size="A4" style={s.page}>
        <View style={s.miniHead} fixed>
          <Text style={s.miniTitle}>{w.sessionsTitle}</Text>
          <Text style={s.miniRange}>{r.range}</Text>
        </View>
        <View style={s.body}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 12, marginBottom: 10 }}>
            <Squares planned={1} done={1} extra={false} color={C.ink2} off={false} />
            <Text style={{ fontSize: 8.5, color: C.ink2, marginLeft: 4, marginRight: 14 }}>{w.sqDone}</Text>
            <Squares planned={1} done={0} extra={false} color={C.ink2} off={false} />
            <Text style={{ fontSize: 8.5, color: C.ink2, marginLeft: 4, marginRight: 14 }}>{w.sqMissed}</Text>
            <Squares planned={1} done={0} extra={false} color={C.ink2} off />
            <Text style={{ fontSize: 8.5, color: C.ink2, marginLeft: 4, marginRight: 14 }}>{w.sqPlan}</Text>
            <Squares planned={1} done={1} extra color={C.ink2} off={false} />
            <Text style={{ fontSize: 8.5, color: C.ink2, marginLeft: 4 }}>{w.sqExtra}</Text>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
            {r.sessions.map((x) => (
              <SessionCard key={x.index} r={x} w={w} />
            ))}
          </View>
          <Text style={[s.note, { marginTop: 6 }]}>{w.rules}</Text>
        </View>
        <Footer w={w} />
      </Page>
    </Document>
  );
}
