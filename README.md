# VolumenPlan

Planificador de volumen semanal para entrenamiento de fuerza. Armas tu semana por sesiones, metes los ejercicios con sus series y ves al instante cuántas series efectivas recibe cada grupo muscular frente a su meta.

![VolumenPlan en escritorio: sesiones a la izquierda, volumen por músculo a la derecha](docs/escritorio.png)

## Qué lo hace distinto

No cuenta "una serie = un músculo". Cada ejercicio reparte **créditos** entre los músculos que trabaja:

| Rol del músculo en el ejercicio | Crédito |
|---|---|
| Motor principal | 100 % |
| Secundario fuerte | 50–60 % |
| Asistencia o estabilización | 30 % |

Así, 4 series de press inclinado con mancuernas suman 4 a Pecho, 2 a Hombro anterior y 2 a Tríceps. Las metas son por grupo (mínimo y, en algunos, un techo), y la barra de cada músculo va partida por colores según la sesión de donde viene el volumen: se ve cuánto llevas y en qué días se reparte.

## Funciones

### Bienvenida

La primera vez, dos preguntas arman una semana completa:

1. **¿Qué quieres priorizar?** Cuatro objetivos con su mapa del cuerpo (equilibrado, salto y potencia, tren superior, tren inferior) o las zonas sueltas (pierna, glúteo, pantorrilla, espalda, pecho, hombro, brazos, core). Lo prioritario sube su meta unas 4 series por semana (en los grupos grandes, de 8 a 12); lo demás se queda en un mínimo que se sostiene con pocos días.
2. **¿Qué días puedes entrenar?** Con los días elegidos (hasta 6) se propone la rutina: cuerpo completo con 1 a 3 días, torso y pierna con 4, torso y pierna más empuje, tirón y pierna con 5, empuje, tirón y pierna dos veces con 6, cada una con sus alternativas. Debajo, cómo queda la semana (sesión y series por día) y en cuántos músculos se llega a la meta mínima; si no se llega en todos, lo dice y sugiere un día más.

"Crear mi semana" pone las sesiones con ejercicios básicos de cualquier gym y sube series (hasta 5 por ejercicio y 28 por sesión) hasta acercar cada músculo a su meta. Esas metas pasan a ser las **recomendadas**: "Volver a las metas recomendadas" regresa a ellas. "Ver un ejemplo" carga la semana de muestra en su lugar. Después, "Crear rutina" vuelve a abrir la bienvenida con lo elegido la última vez; reemplaza esta semana y la semana tipo, y el historial se conserva: si ya marcaste algo esta semana, pasa antes a Tus semanas y se junta con lo que hagas con la rutina nueva.

Luego un recorrido de cinco pasos señala las sesiones, el volumen por músculo, cómo marcar lo hecho, la barra de la semana y las demás pestañas. Se puede saltar, y "Cómo se usa" lo repite.

El paso 1 empieza con "¿Cómo te llamas?", opcional. El nombre se guarda solo en el navegador y en Mi plan (.md). Lo usa la cabecera ("VolumenPlan de David", con el primer nombre), el informe PDF ("VolumenPlan de David Báez" arriba del título) y los nombres de los archivos (`volumenplan-david-baez-mi-plan-2026-12-28.md`). Cargar un plan con nombre lo recupera. Se cambia al volver a "Crear rutina".

### Pestañas

Cuatro pestañas, arriba en el computador y en el teléfono: **Semana**, **Mapa**, **Ejercicios** y **Reglas**. La pestaña abierta queda en la dirección (`#mapa`, `#ejercicios`, `#reglas`), así que el botón atrás y recargar la página funcionan.

### Semana

La pestaña Semana sirve para planificar y para seguir la semana mientras pasa. Cada serie está **programada** o **hecha**:

- **Marcar una sesión como hecha**: el círculo de su cabecera (en el teléfono, "Marcar hecha"). Lo programado pasa a hecho de un toque.
- **Marcar cada ejercicio**: todos los ejercicios tienen su casilla, también en una sesión sin marcar, para ir marcando mientras entrenas. Lo marcado cuenta como hecho al momento y lo demás sigue en plan; la sesión queda "en parte" (casilla ámbar con una raya) y, al marcar el último ejercicio, queda hecha sola. En un ejercicio marcado, sus flechas cuentan lo hecho ("2 de 4, faltó 2"); en 0 vuelve a estar en plan.
- **En una sesión hecha**, desmarcar un ejercicio lo deja a la vista como "No se hizo (0 de 3)", sin borrarlo, con la opción de pasarlo a otra sesión. Tocar la casilla de una sesión en parte marca todo como hecho; tocar una sesión completa la vuelve a dejar pendiente. Si desmarcas todos los ejercicios, la sesión vuelve a estar pendiente.
- **Registrar desde Lyfta**: "Importar de Lyfta" marca la sesión como hecha con las series efectivas reales. Antes de registrar se ve cómo queda: completo, parcial, no hecho y extra (lo que hiciste sin tenerlo programado).
- **Barras y números**: lo hecho va en color sólido y lo que sigue programado, rayado. El número de cada músculo es lo hecho; debajo dice si lo que falta ya está en plan ("8 en plan", con un reloj) o si ni con el plan llegas ("3 sin plan", con alerta). En la frecuencia, los puntos de sesiones sin hacer van tenues.
- **Reacomodar**: lo pendiente se sigue arrastrando entre sesiones. Lo hecho se reordena dentro de su sesión (arrastrándolo, o desde el asa ⠿ en el teléfono) pero no sale de ella, y una sesión hecha no recibe ejercicios de otra. Lo que faltó en una sesión hecha no cuenta en ningún lado hasta que lo pasas a otra con "Pasarlas a S3 · S4" (si ese ejercicio ya está ahí, se suman las series).
- **Fechas reales**: cada semana va de lunes a domingo ("Esta semana 28 dic al 3 ene"). Cada sesión muestra su fecha según su día, y la de hoy lleva la marca "Hoy". Si la semana guardada ya pasó, un aviso ofrece empezar la nueva.
- **Semana tipo**: reacomodar esta semana no cambia tu semana tipo. "Empezar semana nueva" guarda esta semana en Tus semanas y vuelve a la semana tipo en las fechas de la semana siguiente (las metas se quedan), con un resumen de una línea de la que termina ("cumpliste 11 de 15 metas e hiciste 82 de 102 series"). Si esta semana quedó mejor organizada, "Guardar como semana tipo". Lo extra no pasa a la semana tipo.
- **Tus semanas**: al empezar una semana nueva, la que termina se guarda tal como quedó. Las flechas ‹ › junto al título de la semana abren las anteriores en el mismo tablero, con su Mapa y su volumen de entonces; se ven y se descargan en PDF, pero no se editan, y un aviso arriba lleva de vuelta ("Volver a esta semana"). Tocar el título abre "Tus semanas": las series hechas en las últimas 12 semanas en barras (la actual rayada, las que no tienen registro como un punto), una fila por semana con su avance, sus metas y su PDF, y cuándo guardaste la última copia del plan, con "Descargar ahora".
- **Que no se pierda**: ninguna semana se borra. Las últimas 52 se guardan completas y las más viejas, solo con su resumen (series y metas). "Crear rutina" a mitad de semana guarda antes lo hecho. Cargar una copia junta las semanas de los dos lados (si se repite una, se queda la de más series hechas). "Empezar semana nueva" ofrece descargar la copia del plan, ya marcado si la última tiene más de 4 semanas o nunca se hizo. Con semanas guardadas, la página pide al navegador que no borre sus datos si le falta espacio (Chrome, Edge y Safari lo deciden sin preguntar; en Firefox solo se pide desde la app instalada). Aun así, los datos viven en este navegador: la copia `.md` es lo que de verdad los protege.
- **Informe PDF**: un PDF visual de la semana, en tres páginas. La primera trae las cifras con anillos (sesiones, series, metas de volumen y de frecuencia), el día a día, el mapa del cuerpo con la meta cubierta y lo que faltó. La segunda, cada músculo en barras frente a su meta. La tercera, cada sesión con sus series como cuadros (hecha, faltó o por hacer). Se genera en el navegador; la librería de PDF se descarga solo al pedir un informe.
- **Barra "Esta semana"**: un tramo por sesión, sólido si se hizo y rayado si no, con las series hechas de las que suma la semana.

Además:

- De 1 a 7 sesiones, con nombre editable y el día elegido de la lista de la semana (los días que ya usa otra sesión dicen cuál, "Miércoles (S2)").
- Las sesiones siempre van en el orden de la semana: cambiar el día lleva la sesión a su lugar (se desliza) y S1, S2… se renumeran. Una sesión nueva toma el primer día libre después del último; una nueva registrada desde Lyfta sin día, el de hoy.
- **Reordenar sesiones** (⇄ junto al número de sesiones; en el teléfono, en las herramientas de abajo): los días de entrenamiento se quedan y se arrastra qué sesión va en cada uno, por ejemplo para cambiar el orden de la rutina que armó la bienvenida. Se ve "antes el sábado" en lo que cambia, y nada se aplica hasta "Aplicar". Las sesiones hechas no se mueven.
- Arrastrar ejercicios entre sesiones (o `Alt` + flechas con el teclado). Con `Ctrl` o `Alt` al soltar, el ejercicio se duplica en lugar de moverse; también hay un botón de duplicar en cada tarjeta.
- Al pasar el cursor por un ejercicio, cada músculo muestra cuánto le aporta ("+2 de este").
- Al pasar el cursor por la barra de un músculo, se resaltan los ejercicios que la llenan y cuánto pone cada sesión.
- Orden por grupo muscular o por lo que más falta.
- Catálogo de 182 ejercicios, filtrable por grupo muscular y por equipo (barra, mancuernas, kettlebell, polea, máquina, peso corporal u otro) y ordenado por cuánto le acredita cada uno. Primero aparecen los más comunes (los básicos que tiene casi cualquier gym) y debajo el resto.
- Ficha de cada ejercicio, completa en la pestaña Ejercicios: la animación de [StrengthLog](https://www.strengthlog.com/exercise-directory/) con un botón de pausa, un mapa muscular de frente y de espalda con lo que trabaja en tres tonos (principal, secundario y asistencia), el equipo que necesita, tres claves de técnica y un error común con la fuente enlazada y, en los ejercicios de técnica exigente (sentadilla, peso muerto, rumano, búlgara, hack, cosaca, Copenhague…), el aviso de empezar liviano. Los 182 ejercicios tienen claves; 179 tienen animación. Las variantes usan la del ejercicio base y lo avisan (la Prensa HSR, por ejemplo, la de la prensa, y sus claves explican el tempo de 3 s y 3 s). Con "reducir movimiento" activado en el sistema, la animación empieza en pausa. En la Semana (botón ⓘ de la tarjeta, "Ver ficha" en el teléfono o ⓘ del buscador, que permite añadir el ejercicio) y en el Mapa se abre una versión breve, solo con la animación y el botón "Ver ficha completa"; los ejercicios sin animación muestran ahí la ficha completa.
- Aductores como grupo propio de la pierna (meta de partida: 6 series y 1 sesión). La aducción en máquina o en polea y el Copenhague dinámico les dan 100 %; las sentadillas profundas y la prensa, lo mismo que al glúteo (en la sentadilla completa crecen casi igual, Kubo 2019); bisagras y zancadas, 30 %.
- Core en dos modos, en la pestaña Reglas: por defecto, abdomen y oblicuos (la rotación y la antirrotación cuentan como oblicuos); para deportes con giros, lanzamientos o golpes, core rotacional y core antirrotación como grupos propios. El modo se recuerda en el navegador.
- Español e inglés con un botón ES / EN. En español (el idioma por defecto) los ejercicios tienen nombre en español, como "Press Banca Plano con Mancuernas". En inglés llevan el nombre exacto de [Lyfta](https://lyfta.app), para armar aquí el volumen y luego la rutina en esa app. El buscador encuentra en los dos idiomas.
- Metas semanales editables por músculo (mínimo y techo opcional): "Editar metas" está junto al orden de la lista; en el computador se suben y bajan con − y + (el mínimo nunca pasa del máximo) y en el teléfono se escriben. "Volver a las metas recomendadas" las restablece (las de la bienvenida o, si no se pasó por ella, las del sistema). La meta de frecuencia no se edita: es la del sistema, y la semana la cumple según en cuántas sesiones repartes cada músculo.
- Frecuencia por músculo: un punto por sesión bajo cada barra. Una sesión cuenta si le da al grupo 2 o más series efectivas sumando solo los créditos del 50 % o más; si aporta menos, el punto queda como aro. Al lado, cuántas sesiones cuentan frente a la meta (por defecto, la de la tabla de frecuencias de la rutina de agosto 2026).
- Quitar un ejercicio en el computador: la X aparece en la esquina izquierda de la tarjeta, lejos de las flechas de series, y se llena de rojo al pasar el cursor.
- Las tarjetas de un ejercicio repetido muestran en qué otras sesiones está ("También en S3").
- Importar de Lyfta: se pega el texto de entrenamiento que comparte la app y se ve, ejercicio por ejercicio, cuántas series efectivas cuenta y por qué. No cuentan el calentamiento, las feeder ni las series vacías; izquierda + derecha = 1 y una serie de un lado sin pareja no cuenta; Myo Reps (rest-pause), drop set y las demás técnicas cuentan 1. Cada número y cada emparejamiento con el catálogo se puede corregir antes de registrar la sesión como hecha (o crear una nueva ya hecha), y los emparejamientos corregidos se recuerdan.
- Eliminar cualquier sesión desde su cabecera (o la última con "−"). Si tiene ejercicios, una ventana pide confirmación; vacía, se quita directo. Siempre queda al menos una.
- En el teléfono: pestañas por sesión; los ejercicios se ordenan dentro de la sesión arrastrándolos desde el asa ⠿ (la lista se desplaza sola cerca de los bordes, y con teclado se usan las flechas sobre el asa); "Mover a" y "Duplicar en" para pasarlos a otra sesión; y una hoja inferior con el volumen y las metas que se arrastra entre tres alturas (oculta, corta y completa). Sube sola al tocar un ejercicio y se aparta mientras buscas uno para añadir.
- El plan, lo hecho y la semana tipo se guardan en el navegador; "Crear rutina" arma otra semana desde la bienvenida, que también ofrece la de muestra.
- Copia de seguridad ("Mi plan"): un archivo `.md` que se lee como un documento y se puede editar a mano, con esta semana y lo hecho, la semana tipo, las metas propias y las recomendadas (con lo elegido en la bienvenida), el modo de core, los créditos ajustados, los nombres de Lyfta aprendidos y las semanas anteriores. Se carga aquí o en otro dispositivo (reemplaza la semana, la semana tipo y los ajustes, y junta las semanas anteriores); los nombres de ejercicio valen en español o en inglés (Lyfta), y antes de cargar se ve qué trae el archivo y qué ejercicios no se reconocen. También se acepta el `.json` de la primera versión.

### Mapa

![Pestaña Mapa: el cuerpo de frente y de espalda pintado por la meta cubierta, con una etiqueta por músculo](docs/mapa.png)

- El cuerpo de frente y de espalda pintado según cuánto de su meta mínima cubre cada músculo, en cuatro tonos de azul (menos del 50 %, 50–79 %, 80–99 % y cumplida), gris para los grupos sin meta y gris claro para los que no reciben series.
- **Hecho o con lo programado**: por defecto el mapa cuenta lo hecho, igual que el número de la Semana: solo las sesiones marcadas hechas, y lo que faltó en ellas no cuenta. Un músculo sin nada hecho pero con series en plan va rayado. "Con lo programado" muestra cómo quedará la semana. Arriba del dibujo, una línea dice cuántas metas mínimas se cubren ("Lo hecho cubre 6 de 16 metas mínimas"). La elección se recuerda en el navegador.
- Con lo hecho, las etiquetas, el músculo elegido y "Falta trabajo" usan los estados de la Semana ("3 en plan", "7 sin plan", "en zona"); la barra del músculo es la de la Semana (hecho sólido, en plan rayado), la frecuencia separa sesiones hechas y en plan, y en "De dónde sale" lo programado lleva el chip rayado y un reloj.
- En el computador, cada músculo lleva su etiqueta con una línea al dibujo: nombre, series frente a la meta y estado ("faltan 5.1", "en zona", "sin meta"). El dibujo y las etiquetas crecen y se encogen juntos con el ancho; en ventanas angostas y en el teléfono queda el dibujo solo, con un selector de músculo.
- Tocar un músculo (en el dibujo o en su etiqueta) muestra de qué ejercicios y sesiones sale su volumen, con su frecuencia; el nombre de cada ejercicio abre su ficha. Los hombros comparten zona en el dibujo: tocar uno otra vez pasa del anterior (o posterior) al lateral.
- Filtro por sesión: con una sesión elegida, el mapa muestra lo que esa sesión aporta a la meta semanal de cada músculo. Con lo hecho, una sesión pendiente se ve rayada y el mapa lo avisa.
- "Falta trabajo", a la derecha bajo el músculo elegido, lista cinco músculos: con lo hecho, primero los que ni con el plan llegan y luego lo que falta hacer de lo programado; con lo programado, los más lejos de su meta mínima.

### Ejercicios

- El catálogo completo en tarjetas con su mapa muscular pequeño, el equipo, en qué sesiones de tu semana está y con cuántas series, y el aviso de técnica exigente. Se busca por nombre en los dos idiomas y se filtra por músculo, por equipo y por "Solo mi semana".
- Al elegir una tarjeta se ve su ficha (al lado en pantallas anchas, en una ventana en el teléfono) con lo que el ejercicio hace en tu semana: en qué sesiones está, cuánto suma a cada músculo y si es tu única fuente de alguno. Desde ahí se añade a cualquier sesión o se abre el mapa en su músculo principal.

<img src="docs/telefono.png" alt="VolumenPlan en el teléfono: ejercicio seleccionado y su aporte por músculo" width="300">

### Reglas

- Cómo se cuentan las series: principal 100, secundario 50–60, asistencia 20–30; de dónde sale el reparto; unilateral = 1 serie; la regla de frecuencia, y qué significan "estimado" y "ajustado".
- El modo de core (abdomen y oblicuos, o rotación y antirrotación).
- Créditos por ejercicio: se pueden ajustar los 89 ejercicios que reparten entre varios músculos; los 93 de un solo músculo (como la elevación de talones) no. El principal va con candado. Los demás van en pasos de 0, 20, 30, 50 y 60 (más sería un segundo principal), y se pueden añadir músculos, salvo rotación y antirrotación. El aviso explica cuándo tiene sentido cambiarlos: si la técnica o la carga cambian lo que trabaja (los pies más lejos en el Hip Thrust), o para llevar una cuenta más estricta.
- Un ajuste vale para el ejercicio en toda la semana y se guarda en el navegador. Mueve el volumen, el mapa, los tonos de la ficha y la importación de Lyfta; la frecuencia solo cambia si el crédito cruza el 50 (por ejemplo, Isquios 30 → 50 en un Hip Thrust de 4 series hace que esa sesión cuente para isquios). El principal siempre cuenta igual.
- Los ejercicios ajustados llevan la marca *ajustado* en las tarjetas, y la ficha completa enlaza a sus créditos (`#reglas/<id>`). Se restablecen uno por uno o todos a la vez.

### App instalable y sin conexión

VolumenPlan es una PWA: se instala como app y funciona sin internet (en el gym, por ejemplo), porque el plan ya vive en el navegador.

- **Instalar**: en Chrome y Edge (Android y computador), el botón "Instalar app" (arriba en el computador, en las herramientas de abajo en el teléfono) lanza el aviso del navegador. En el iPhone no hay aviso: el botón explica los pasos de Safari (Compartir, "Agregar a pantalla de inicio", "Agregar"). En el iPhone la app instalada guarda sus datos aparte de Safari, así que la ventana pide antes descargar el plan para cargarlo luego en la app. Si ya está instalada o el navegador no deja instalarla, el botón no aparece.
- **Sin conexión**: al abrir la página por primera vez se guarda todo lo necesario (unos 1,2 MB: la página, las pestañas y las tipografías) y aparece "Listo: VolumenPlan ya funciona sin conexión". El informe PDF (1,3 MB) se guarda la primera vez que se pide, y las animaciones de StrengthLog ya vistas (hasta 40, un mes).
- **Versiones nuevas**: la app revisa cada hora y al volver a ella. Si hay una nueva, avisa "Hay una versión nueva de VolumenPlan" con "Actualizar" y "Luego"; nunca se recarga sola en medio de un cambio. Los datos se conservan al actualizar.
- Instalada, pide al navegador que no borre sus datos cuando le falte espacio.

## Créditos confirmados y estimados

Los ejercicios del proyecto de entrenamiento usan la tabla de créditos ya revisada y se marcan `confirmado`. El resto del catálogo aplica el mismo método (100 / 50 / 30 %) y se muestra con la etiqueta *estimado* hasta revisarlo. Los nombres en inglés son los de Lyfta; los pocos ejercicios que no están en su catálogo tienen un nombre en inglés propio y conservan el del proyecto como alias.

## Cómo correrlo

Requiere Node 22 o superior.

```bash
npm install
npm run dev      # servidor de desarrollo
npm test         # tests de las reglas de volumen
npm run build    # build de producción en dist/
```

## Despliegue

Cada push a `main` despliega en GitHub Pages con el workflow `.github/workflows/deploy.yml`. Solo hace falta activarlo una vez: **Settings → Pages → Source: GitHub Actions**. El build usa rutas relativas, así que el mismo `dist/` sirve en cualquier hosting estático, con su service worker (`sw.js`) y su manifiesto (`manifest.webmanifest`).

## Dónde están las reglas

| Archivo | Qué define |
|---|---|
| `src/data/muscles.ts` | Grupos musculares y sus metas semanales |
| `src/data/exercises.ts` | Catálogo de ejercicios, sus créditos (`confirmado` o `estimado`) y la lista de los más comunes |
| `src/data/exerciseNames.es.ts` | Nombre en español de cada ejercicio |
| `src/data/equipment.ts` | Equipo de cada ejercicio (del nombre de Lyfta, con excepciones) y categorías del filtro |
| `src/data/fichas.ts` | Claves de técnica, error común y fuente de cada ficha; ejercicios de técnica exigente |
| `src/data/images.ts` | Animación de StrengthLog de cada ejercicio, la página que la enlaza y si es de una variante cercana |
| `src/data/bodyMap.ts` | Siluetas del mapa muscular (generado; ver la licencia abajo) |
| `src/lib/core.ts` | Modos de core: qué grupos se muestran y cómo se pliegan sus créditos |
| `src/lib/credits.ts` | Créditos ajustados: qué ejercicios se ajustan, el principal fijo, los pasos y cómo se guardan |
| `src/i18n/strings.ts` | Textos de la interfaz en español e inglés |
| `src/data/defaultPlan.ts` | Semana de ejemplo |
| `src/lib/onboarding.ts` | Bienvenida: zonas y objetivos, metas recomendadas (normal y prioridad), rutinas por número de días, sus ejercicios de partida y cómo se suben las series |
| `src/lib/volume.ts` | Cálculo de volumen (hecho y en plan) y estado frente a la meta |
| `src/lib/weekMap.ts` | Colores del mapa de la semana, qué músculo pinta cada región y dónde va cada etiqueta |
| `src/data/bodyAnchors.ts` | Cajas de las regiones del dibujo y el punto al que apunta cada etiqueta |
| `src/lib/plan.ts` | Edición del plan (mover, duplicar, añadir, quitar, series, metas, marcar hecha, pasar lo que faltó, registrar desde Lyfta) |
| `src/lib/planMd.ts` | "Mi plan" en Markdown: cómo se escribe y cómo se lee (también escrito a mano) |
| `src/lib/backup.ts` | Lectura del `.json` de la primera versión y nombres de los archivos |
| `src/lib/dates.ts` | Semanas de lunes a domingo, fecha de cada sesión y formatos de fecha |
| `src/lib/report.ts` | Datos del informe: cifras, día a día, músculos frente a su meta y lo que faltó |
| `src/report/WeekReportPdf.tsx` | El informe PDF: diseño de sus tres páginas |
| `src/lib/week.ts` | Hecho y en plan: qué cuenta en cada sesión, cómo se cruza un registro con lo programado, semana tipo y resumen |

## Stack

React 19, TypeScript, Vite y Vitest. La app instalable usa [vite-plugin-pwa](https://vite-pwa-org.netlify.app) (Workbox). El informe PDF usa [@react-pdf/renderer](https://react-pdf.org) (MIT), cargado solo al pedir un informe. Sin librerías de UI: el arrastre usa la API nativa del navegador y los estilos son CSS propio. Tipografía Barlow servida desde el propio build. El diseño siguió las reglas de [Impeccable](https://github.com/pbakaus/impeccable); las decisiones están en `PRODUCT.md` y `DESIGN.md`.

## Licencia

VolumenPlan es gratuito y sin fines comerciales. El código está bajo la [PolyForm Noncommercial License 1.0.0](LICENSE.md): se puede usar, estudiar, cambiar y compartir para cualquier fin no comercial (personal, educativo, investigación, organizaciones sin ánimo de lucro), conservando el aviso de copyright de David Báez. El uso comercial no está permitido. Va en línea con las animaciones de StrengthLog, que solo se permiten en proyectos no comerciales.

En la página, "Créditos y licencias" (al pie) resume todo esto.

## Fuentes y licencias

- **Animaciones de las fichas:** de [StrengthLog](https://www.strengthlog.com/exercise-directory/). Su directorio de ejercicios permite usar sus descripciones, imágenes y videos en un sitio propio si se enlaza a StrengthLog como fuente y el proyecto no es comercial, como VolumenPlan, que es gratuito; cada ficha enlaza la página de donde sale su animación. No se copian al repositorio: el navegador las pide a StrengthLog solo al abrir una ficha (primero la versión de 600 px de su CDN y, si falla, el archivo original). Sin animación que sirva: Kelso, crunch inverso y Garhammer.
- **Claves de técnica:** escritas con palabras propias a partir de las guías de ejercicios de [StrengthLog](https://www.strengthlog.com/exercise-directory/) (la del ejercicio o, en las variantes de máquina, polea o agarre, la del ejercicio base), del [ACE](https://www.acefitness.org/resources/everyone/exercise-library/) (kickback con mancuerna y crunch inverso) y de [REP Fitness](https://repfitness.com/blogs/training/medicine-ball-rotational-throw) (lanzamiento rotacional). Cada ficha enlaza la suya.
- **Siluetas del mapa muscular:** adaptadas de [react-native-body-highlighter](https://www.npmjs.com/package/react-native-body-highlighter) (licencia MIT, © 2022 ELABBASSI Hicham). El aviso completo está en `public/THIRD-PARTY-NOTICES.txt`, que se publica con el sitio.
- **Tipografías:** Barlow y Barlow Semi Condensed, de [The Barlow Project](https://github.com/jpt/barlow) (SIL Open Font License 1.1), incluidas con @fontsource. Su licencia también va en `public/THIRD-PARTY-NOTICES.txt`.
- **Nombres de Lyfta:** los nombres de ejercicio en inglés siguen los de [Lyfta](https://lyfta.app) para facilitar el paso a esa app. VolumenPlan no está afiliado a Lyfta ni a StrengthLog.

## Próximos pasos

- Una vista de análisis (volumen por sesión, esfuerzo real con el RIR de las sesiones importadas): pendiente de decidir dónde va y si hace falta.
- Cuentas de usuario y planes en la nube (backend desplegado en Heroku).
- Más plantillas en la bienvenida (con poco equipo, en casa).
