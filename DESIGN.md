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
- Meta cambiada por el usuario: el número de la meta en azul de foco, y el conteo ("1 meta cambiada") junto a "Editar metas", así el estado no depende solo del color.
- Crédito estimado: la palabra *estimado* en cursiva tras los créditos, nunca un color solo.
- Frecuencia: bajo la barra, un punto de 8 px por sesión con el color de la sesión. Lleno = cuenta; aro = aporta sin llegar; gris = nada. Al lado "N× / meta" en cifras tabulares; bajo la meta lleva el icono de alerta, igual que el volumen que falta. Va en una segunda línea para no ensanchar la fila.

## Movimiento

150–250 ms, solo para comunicar estado: crecer una barra, atenuar lo que no aplica, subir la hoja del teléfono. Desactivado con `prefers-reduced-motion`.

Hoja inferior del teléfono: tres alturas (oculta, solo la barra de título; corta, el resumen; completa, todos los músculos del modo de core: 18 o 20).
- Mientras se arrastra sigue al dedo sin transición; al soltar se acomoda en la altura más cercana con `transform` (380 ms, curva de salida), o en la siguiente si el gesto fue rápido.
- Al tocar un ejercicio sube sola a la altura corta y vuelve a bajar al soltar la selección; la tarjeta tocada se desplaza para quedar por encima de la hoja.
- Al abrir el buscador la hoja se aparta del todo y el formulario sube al principio de la lista, para que el teclado no tape los resultados.
- Siempre hay un botón para ocultar o mostrar: el gesto es un atajo, no la única forma.

Ordenar en el teléfono: asa ⠿ a la izquierda de cada tarjeta (solo con dos o más ejercicios). Al arrastrarla, la tarjeta sube un poco y sigue al dedo, las demás se apartan con una transición de 160 ms y la lista se desplaza sola cerca de los bordes. Deslizar sobre el resto de la tarjeta sigue desplazando la lista.

## Ficha del ejercicio

Diálogo modal (pantalla completa en el teléfono): nombre y nombre de Lyfta, mapa de frente y de espalda, equipo, el aviso de técnica exigente solo si aplica, qué trabaja por nivel, tres claves numeradas, un error común y la fuente. Se abre desde el botón ⓘ de la tarjeta, a la izquierda de duplicar y quitar, que aparece al pasar el cursor como ellos (el nombre no es un enlace, para no estorbar al arrastrar), desde "Ver ficha" en las acciones del teléfono o desde el botón ⓘ del buscador; desde el buscador trae "Añadir a la sesión". Escape, el botón de cerrar o un clic en el fondo la cierran. Se carga aparte la primera vez que se abre.

## Lo que se evita

Anillos de progreso, cifras gigantes con etiqueta pequeña, tarjetas dentro de tarjetas, barras de color en un solo borde, emojis como iconos, etiquetas encima de los títulos.
