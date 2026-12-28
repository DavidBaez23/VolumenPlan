# Design

Herramienta de trabajo (modo *Operate*): la interfaz se aparta y deja ver el volumen. Controles estándar, densidad media, un solo gesto propio.

## Gesto propio

La barra de cada músculo está partida en segmentos, uno por ejercicio, con el color de la sesión de donde sale. El color une las dos mitades de la pantalla: la ficha de la sesión a la izquierda y su parte en cada barra a la derecha. Al señalar un ejercicio o una barra, todo lo que no tiene relación se atenúa.

## Color

| Rol | Valor |
|---|---|
| Fondo | `#F2F3F5` |
| Superficie | `#FFFFFF` |
| Carril de sesión | `#E8EBEF` |
| Tinta principal / secundaria | `#131A24` / `#3B4656`, `#4F5A6B`, `#556070` |
| Barra superior | `#0E1B2E` |
| Pista de barra / rango de meta | `#EDF0F4` / `#D3DAE4` |
| Foco | `#1F5FD1` |

Sesiones, en orden fijo (paleta categórica validada para daltonismo en pares adyacentes): `#257de0`, `#f47230`, `#00b894`, `#f2a600`, `#ee7fac`, `#008a17`, `#6a4ce2`. El texto sobre ellas es casi negro, salvo en verde y violeta (blanco).

Estados, siempre con icono y texto, nunca solo color: falta `#B86E00`, en zona `#0E7C3A`, se pasa `#C2410C`.

Mapa muscular de la ficha: una rampa ordinal de un solo azul, validada (claro a oscuro, con el paso claro a 2:1 del gris del cuerpo): asistencia `#6AABF1`, secundario `#2370CD`, principal `#0E3D7E`. El cuerpo sin trabajo va en `#E9EDF1`, la piel en `#F3F5F8`, con 2 px blancos entre regiones. La leyenda es la misma lista de músculos por nivel, así que el dibujo nunca depende solo del color.

## Tipografía

Barlow para toda la interfaz y Barlow Semi Condensed para las cifras, con números tabulares. Escala fija en px: 12–13.5 para etiquetas, 15 para títulos de sesión, 18 para títulos de sección.

## Marcas

- Meta mínima: línea vertical discontinua de 1.5 px.
- Rango (mínimo a máximo): banda gris dentro de la pista.
- Separación entre segmentos: 2 px del color de la superficie.
- Meta cambiada por el usuario: el número de la meta en azul de foco, y un contador en el botón "Editar metas" (con el texto "1 meta cambiada" al pasar el cursor y para lectores de pantalla), así el estado no depende solo del color. El botón va en la misma fila que "Por grupo / Lo que falta" para no empujar la lista hacia abajo; la nota de qué significa un campo vacío solo aparece mientras se editan.
- Editor de metas en el computador: − y + a los lados de cada número dentro de una sola pieza (no las flechas verticales de las series). El número entra rodando desde abajo al subir y desde arriba al bajar (170 ms; nada con movimiento reducido). "—" = sin meta, "∞" = sin techo.
- Crédito estimado: la palabra *estimado* en cursiva tras los créditos, nunca un color solo.
- Hecho y en plan: lo hecho, en el color sólido de la sesión; lo que sigue en plan, el mismo color aclarado con rayas a −45° (`.seg--plan`, una capa de `background-image` sobre el color). En la barra va primero lo hecho, para leerla como un avance. La leyenda lo dice ("Hecho", "En plan") y el estado lleva icono: reloj para "en plan", alerta para "sin plan", palomita para cumplida.
- Sesión hecha: un círculo de 24 px en la cabecera de la columna; al marcarla se llena de verde (`--zona`) y la palomita se dibuja (300 ms). En el teléfono, una píldora "Marcar hecha" / "Hecha" junto al nombre, y una palomita en la pestaña de la sesión.
- Casillas de tres estados, en la sesión y en cada ejercicio de una sesión hecha: vacía (gris) = sin hacer; verde con palomita = hecho; ámbar con una raya = en parte. La de la sesión se comporta como una casilla "seleccionar todo": en parte → todo hecho. En el teléfono la casilla del ejercicio ocupa el lugar del asa ⠿ (en una sesión hecha no se reordena). La vista previa al pasar el cursor (palomita tenue) solo en dispositivos con cursor.
- Ejercicio de una sesión hecha: una línea con icono y texto ("Hecho", "2 de 4 · faltó 2", "No se hizo", "Extra, sin plan"), nunca solo color. Si faltó algo, una franja ámbar al pie con "Pasarlas a" y las sesiones pendientes.
- Barra de la semana: 200 px, un tramo por sesión proporcional a sus series, sólido o rayado; al lado "42 de 102 series hechas · 2 de 4 sesiones hechas". El resumen de la semana anterior, en una franja verde que se cierra.
- Copia de seguridad: un botón en la barra superior (y al pie de la Semana en el teléfono) abre una ventana con tres tarjetas: "Guardar mi plan" (.md), "Cargar mi plan" e "Informe de la semana" (PDF). Antes de cargar, una franja azul con el archivo, lo que trae y, en ámbar, los ejercicios que no se reconocen; los errores en rojo con icono.
- Separadores: nunca el punto medio (·). Se separa con comas, con palabras ("y", "de") o con espacio entre elementos (gap). Los créditos van "Pecho, H. ant. 50, Tríceps 50" y las marcas entre paréntesis: "(estimado)", "(ajustado)".
- Fechas: "Esta semana" con el rango corto al lado ("28 dic al 3 ene"); en cada sesión, su fecha tras el día, y "Hoy" como una pastilla azul.
- Informe PDF (A4): gráfico antes que detallado. Página 1 con cabecera azul noche, el porcentaje de series en grande, cuatro anillos, el día a día en siete columnas (sesión sólida si se hizo, borde ámbar si en parte, borde punteado si no), el mapa del cuerpo y lo que faltó. Página 2, barras por músculo con la línea de la meta y el color del estado (verde cumplida, ámbar falta, naranja pasa). Página 3, tarjetas de sesión con un cuadro por serie (lleno hecha, borde ámbar faltó, gris por hacer, azul extra).
- Frecuencia: bajo la barra, un punto de 8 px por sesión con el color de la sesión; los de sesiones sin hacer, tenues (38 %). Lleno = cuenta; aro = aporta sin llegar; gris = nada. Al lado "N× / meta" en cifras tabulares; bajo la meta lleva el icono de alerta, igual que el volumen que falta. Va en una segunda línea para no ensanchar la fila.

## Movimiento

150–250 ms, solo para comunicar estado: crecer una barra, atenuar lo que no aplica, subir la hoja del teléfono. Desactivado con `prefers-reduced-motion`.

Hoja inferior del teléfono: tres alturas (oculta, solo la barra de título; corta, el resumen; completa, todos los músculos del modo de core: 19 o 21).
- Mientras se arrastra sigue al dedo sin transición; al soltar se acomoda en la altura más cercana con `transform` (380 ms, curva de salida), o en la siguiente si el gesto fue rápido.
- Al tocar un ejercicio sube sola a la altura corta y vuelve a bajar al soltar la selección; la tarjeta tocada se desplaza para quedar por encima de la hoja.
- Al abrir el buscador la hoja se aparta del todo y el formulario sube al principio de la lista, para que el teclado no tape los resultados.
- Siempre hay un botón para ocultar o mostrar: el gesto es un atajo, no la única forma.

Ordenar en el teléfono: asa ⠿ a la izquierda de cada tarjeta (solo con dos o más ejercicios). Al arrastrarla, la tarjeta sube un poco y sigue al dedo, las demás se apartan con una transición de 160 ms y la lista se desplaza sola cerca de los bordes. Deslizar sobre el resto de la tarjeta sigue desplazando la lista.

## Quitar un ejercicio (computador)

La X va en la esquina superior izquierda de la tarjeta, lejos de las flechas de series de la derecha. Al pasar el cursor (o con el foco del teclado) el círculo se llena de rojo (`#C2410C`) desde el centro en 180 ms y la X queda blanca; un clic quita el ejercicio. Tooltip: "Quitar ejercicio". Con movimiento reducido, el rojo aparece por opacidad en lugar de crecer.

## Ficha del ejercicio

Dos versiones. La breve se abre desde la Semana, el buscador y el Mapa: un diálogo de 460 px (en el teléfono, una tarjeta centrada a lo ancho, no a pantalla completa) con el nombre, el nombre de Lyfta, la animación con su crédito y abajo "Ver ficha completa", que lleva a `#ejercicios/<id>` con la ficha abierta, y "Añadir a la sesión" si viene del buscador. Si el ejercicio no tiene animación, se abre la completa.

La completa, en la pestaña Ejercicios: diálogo modal (pantalla completa en el teléfono) con nombre y nombre de Lyfta; a la izquierda, la animación de StrengthLog (cuadrada, 300 px, con su crédito debajo) y el mapa de frente y de espalda más pequeño (250 px); a la derecha, equipo, el aviso de técnica exigente solo si aplica, qué trabaja por nivel, tres claves numeradas, un error común y la fuente de las claves. En el teléfono todo va en una columna: animación (hasta 360 px), mapa y texto; en el panel de la biblioteca, animación de 320 px y mapa de 220 px.

Las animaciones de StrengthLog son videos reales en un gym, cuadrados; van en un cuadro con fondo blanco (por si alguna no es cuadrada, como la foto fija de la plancha), borde de 1 px y radio de 12 px. El botón de pausa es un círculo blanco de 38 px (44 px en el teléfono) en la esquina inferior derecha: un GIF no se puede detener, así que pausar dibuja el cuadro actual en un canvas y lo muestra en su lugar. Con movimiento reducido empieza en pausa. Si es de una variante cercana, una línea debajo lo dice (la Prensa HSR lleva un aviso propio sobre el tempo). Si no carga ni del CDN ni del original, queda un recuadro bajo con "Verla en StrengthLog". Sin animación (Kelso, crunch inverso, Garhammer), el mapa ocupa la columna. Se abre desde el botón ⓘ de la tarjeta, a la izquierda de duplicar, que aparece al pasar el cursor como él (el nombre no es un enlace, para no estorbar al arrastrar), desde "Ver ficha" en las acciones del teléfono o desde el botón ⓘ del buscador; desde el buscador trae "Añadir a la sesión". Escape, el botón de cerrar o un clic en el fondo la cierran. Se carga aparte la primera vez que se abre.

## Días y orden de las sesiones

El día de cada sesión es un select que se ve como texto gris con una flecha pequeña (ancho según el día elegido). Al cambiarlo, las columnas (y en el teléfono las pestañas) se deslizan a su nuevo lugar en 300 ms, sin animación con movimiento reducido. "Reordenar sesiones" es un diálogo de 460 px: a la izquierda, los días fijos en recuadros grises (día y fecha); a la derecha, una tarjeta por sesión de 56 px con asa ⠿ (arrastrar, o flechas desde el asa), su chip y sus series. Lo que cambia de día lleva borde azul y "antes el sábado"; las hechas van en una línea gris con candado debajo. En el computador se abre con ⇄ junto a − y +.

## Pestañas

Semana · Mapa · Ejercicios · Reglas. En el computador, una segunda fila de la barra superior, con el subrayado azul claro (`#6AABF1`) en la activa; los controles de sesiones (−, número, +) e "Importar de Lyfta" solo se ven en Semana. La barra lleva solo el nombre de la app, sin el título del plan. En el teléfono, una fila oscura de cuatro pestañas iguales debajo del título: arriba, porque abajo chocaría con la hoja de volumen. Son enlaces (`#mapa`, `#ejercicios`, `#reglas`) con `aria-current`, así funcionan el botón atrás y recargar. La Semana del teléfono sigue montada en las otras pestañas para volver a la misma sesión.

## Mapa de la semana

- Color por meta mínima cubierta, rampa ordinal de un solo azul en cuatro pasos (validada): menos del 50 % `#6AABF1`, 50–79 % `#3D88E0`, 80–99 % `#1F5FB4`, cumplida `#0E3D7E`. Trabajado sin meta `#B7C0CC`; sin series, el gris del cuerpo `#E9EDF1`. Con una sesión elegida, el mismo color mide lo que esa sesión cubre de la meta semanal.
- Qué cuenta: control segmentado "Hecho | Con lo programado" arriba a la izquierda del dibujo, con la línea de metas cubiertas al lado. Con lo hecho, un músculo sin nada hecho pero con series en plan se raya a 45° en azul claro `#9CC4F6` sobre el gris del cuerpo (patrón del SVG; en la etiqueta y la leyenda, el mismo rayado en CSS), para no confundirlo con lo que no se trabaja. El reloj marca lo que está en plan, como en la Semana.
- Cada región la pinta un solo músculo: el deltoide de frente es del hombro anterior, el de espalda del posterior, y el rombo de la espalda es de la espalda alta/media. El hombro lateral (y, en el modo detallado, la rotación o la antirrotación que no pinta los oblicuos) no tiene zona propia: su color va en el cuadrito de su etiqueta. Tocar una región compartida otra vez pasa al siguiente músculo.
- Pantalla ancha (1000 px o más de mapa): un lienzo de 1180 × 660 con tres columnas de etiquetas (a la izquierda del frente, entre las figuras y a la derecha de la espalda), cada una a 58 unidades de la anterior como mínimo, y una línea con codo hasta un punto de la región. Las etiquetas son botones con el nombre, las series frente a la meta y el estado con icono; usan unidades del ancho del contenedor para escalar con el dibujo.
- Más angosto y en el teléfono: frente y espalda sin etiquetas, y un selector de músculo en el panel.
- En el computador, a la derecha del mapa va una columna de 320 px, fija al desplazar: el músculo elegido y debajo "Falta trabajo" (icono de alerta y los cinco músculos más lejos de su meta). Por debajo de 960 px la columna baja bajo el mapa. Sin notas debajo del mapa: el ancho del mapa grande se limita por la altura de la ventana (sin bajar de 940 px) para que la leyenda se vea sin desplazar.
- El músculo elegido va contorneado en negro; el señalado con el cursor, con un contorno discontinuo. El panel repite la barra partida por sesiones de la Semana, la frecuencia y de dónde sale el volumen.

## Ejercicios

Rejilla de tarjetas (190 px mínimo; dos columnas en el teléfono): mapa pequeño, nombre, créditos, equipo, las sesiones donde está con el color de cada una y el aviso de técnica exigente con icono. Los mapas pequeños reutilizan una sola copia del dibujo con `<use>` y variables de color, para no repetir las siluetas en cada tarjeta; se muestran de 48 en 48. La ficha va al lado y fija en pantallas de 1100 px o más, y como diálogo en las demás; suma "En tu semana" (sesiones, lo que suma, si es la única fuente de un músculo), añadir a una sesión y ver en el mapa.

## Reglas

Dos columnas en el computador: a la izquierda, fijas, "Cómo se cuenta" (los tres niveles con sus muestras de color, un ejemplo en un recuadro gris y la regla de frecuencia) y el modo de core; a la derecha, los créditos por ejercicio. Por debajo de 1100 px, una columna. El aviso sobre cuándo ajustar va en texto gris, y la nota de frecuencia ("desde 50 también cuenta para la frecuencia") en un recuadro azul claro con borde izquierdo. La lista se agrupa por la zona del músculo principal; cada fila se abre y muestra un renglón por músculo: el principal con candado y "100" en gris, y los demás con un control segmentado 0 · 20 · 30 · 50 · 60 y, si cambió, "Sistema: 30". La muestra de color sigue el nivel del valor (vacía en 0). "Ajustado" va en azul después del reparto, en las filas y en las tarjetas de la Semana y de Ejercicios. En el teléfono, el control segmentado ocupa todo el ancho, bajo el nombre del músculo.

## Bienvenida y recorrido

Diálogo de 760 × 720 px (pantalla completa en el teléfono, con el pie fijo y botones de 48 px). Arriba, dos rayas de progreso y "Paso 1 de 2"; la X solo cuando se vuelve a abrir (la primera vez la salida es "Ver un ejemplo", un enlace azul subrayado). Cada pregunta es un título de 24 px y una línea de ayuda; el paso entra con 220 ms de deslizamiento corto y el foco va al título.

- Paso 1: cuatro tarjetas con el mapa del cuerpo pequeño (prioridad en el azul más oscuro `#0E3D7E`, lo demás en el claro `#6AABF1`); la elegida lleva borde y anillo azul de foco y fondo `#F3F7FE`. Debajo, ocho pastillas de zona (llenas en azul noche cuando están activas) y "Personalizado" si la mezcla no es un objetivo. Cierra con dos barras, Normal 8 y Prioridad 12.
- Paso 2: siete botones de día de 52 × 48 px, el conteo y, justo debajo, la línea de cobertura (check verde si llega a todas, alerta ámbar si no, con la sugerencia). La rutina recomendada es una tarjeta más alta con la pastilla verde "Recomendada para N días"; las demás, más bajas, bajo "Otras opciones". "Tu semana" muestra una celda gris por día con el día, la sesión y sus series.
- Recorrido: el resto de la página se oscurece con una sombra de 9999 px alrededor de un hueco redondeado con borde blanco, que se mueve de paso a paso en 300 ms. La tarjeta (320 px) va debajo, arriba o al lado del elemento, la primera que quepa; en el teléfono ocupa el ancho en la mitad de la pantalla donde no está el elemento. Puntos de avance (el actual, una raya de 16 px), "Saltar", "Anterior" y "Siguiente" o "Listo". Esc cierra, las flechas avanzan.

## App instalable

Ícono: las tres barras del favicon (azul, naranja, verde) sobre azul noche `#0E1B2E`; en la versión enmascarable y la del iPhone, a sangre y con las barras más pequeñas para que el recorte no las toque. Avisos: una píldora azul noche con borde blanco al 22 %, abajo al centro en el computador y arriba en el teléfono (la hoja de volumen ocupa abajo). "Actualizar" es un botón blanco; "Luego" y la X, texto gris claro. La ventana de instalar en el iPhone muestra en un recuadro ámbar claro que hay que descargar el plan antes, y luego tres pasos con el ícono de Compartir, el de agregar y un 3. Instalada en el iPhone, la barra de estado queda sobre el azul de la cabecera.

## Tus semanas

Junto al título de la semana, dos flechas de 30 px con borde (en el teléfono, sin borde y de 32 px, alrededor del rango de fechas, que va subrayado con puntos para decir que se toca). El título es un botón con un chevron hacia abajo. Al abrir una semana anterior, una franja azul `#233A5F` sigue a la cabecera con un candado, "Estás viendo la semana…" y "Volver a esta semana" en blanco: se lee como un modo de toda la página, también en Mapa y Ejercicios. El tablero se ve igual pero sin controles: casillas y círculos de sesión fijos (`span`), nombres de solo lectura, el día como texto, sin flechas de series, sin quitar, duplicar ni añadir; el número de series queda solo. En la barra de la semana, solo el informe PDF de esa semana.

"Tus semanas" (520 px): una gráfica de barras de las últimas 12 semanas en un azul `#257DE0` (validado contra el blanco), barras de 22 px como máximo con la punta redondeada de 4 px sobre la base y 2 px entre columnas; la semana en curso rayada a 45° con su borde, las semanas sin registro como un punto gris en la base. Solo dos valores escritos (el más alto y el de ahora); el resto se lee en la línea de abajo al pasar el puntero o enfocar una barra. Fechas cada tres semanas. Debajo, una fila por semana con la barra de avance (72 px), series y metas, y su botón PDF aparte; la que se ve en el tablero lleva el borde azul doble (2 px). Al final, la copia del plan: gris si es reciente, ámbar claro si tiene más de 4 semanas o nunca se hizo, con el botón azul noche en ese caso. En el teléfono se desplaza la ventana entera, no la lista.

## Lo que se evita

Anillos de progreso, cifras gigantes con etiqueta pequeña, tarjetas dentro de tarjetas, barras de color en un solo borde, emojis como iconos, etiquetas encima de los títulos.
