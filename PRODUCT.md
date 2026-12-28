# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack
React 19 + TypeScript + Vite, desplegado como sitio estático en GitHub Pages. Más adelante, backend en Heroku para cuentas de usuario.

## Users
Un atleta (el autor, jugador de vóley) que planifica su semana de gym frente al PC y la revisa en el teléfono. Más adelante, otros atletas con sus propias reglas.

## Product Purpose
Ver el volumen semanal por grupo muscular mientras se arma la semana: se crean las sesiones, se meten ejercicios con su número de series y cada músculo muestra al instante cuánto suma frente a su meta. El éxito es armar o reacomodar una semana sin hacer cuentas a mano.

## Positioning
Cuenta con un sistema propio de créditos por ejercicio (100/50/30 %), metas mínimas y rangos por músculo, no con un conteo genérico de "series por músculo".

## Operating Context
- Se usa al planificar y para seguir la semana: el registro serie por serie va en otra app (Lyfta); aquí la sesión se marca hecha de un toque o se registra pegando el texto de Lyfta.
- Las reglas vienen del documento "Nomenclatura y porcentajes de series" del autor.

## Capabilities and Constraints
- Cuatro pestañas: Semana (planificar), Mapa (cómo queda el cuerpo trabajado en la semana), Ejercicios (el catálogo con sus fichas) y Reglas (cómo se cuenta, modo de core y créditos ajustables). En el teléfono van arriba, debajo del título: abajo chocarían con la hoja de volumen de la Semana.
- Mapa: cuerpo de frente y espalda pintado por la meta mínima cubierta (cuatro tonos, sin meta y sin series aparte), con etiquetas y líneas al dibujo en pantallas anchas; músculo elegido con sus aportes y "Falta trabajo" a su lado, y filtro por sesión. El hombro lateral no tiene zona propia en el dibujo: su color va en la etiqueta.
- Mapa con lo hecho (28 dic 2026): por defecto cuenta lo hecho, como el número de la Semana; "Con lo programado" muestra cómo quedará. Con lo hecho, lo que solo está en plan va rayado, y etiquetas, panel y "Falta trabajo" usan los estados de la Semana (en plan, sin plan, en zona).
- Ejercicios: tarjetas con el mapa muscular pequeño, equipo, series en tu semana y técnica exigente; búsqueda, filtros y "Solo mi semana"; la ficha muestra además el papel del ejercicio en tu semana, y desde ella se añade a una sesión o se ve en el mapa.
- Selector de cuántas sesiones tiene la semana (1 a 7).
- Días y orden de las sesiones (28 dic 2026, pedido de David tras crear una sesión nueva con un día anterior a las demás): el día se elige de una lista de siete, las sesiones siempre van en el orden de la semana (cambiar el día las mueve y renumera) y una nueva toma el primer día libre después del último. "Reordenar sesiones" deja los días fijos y cambia qué sesión va en cada uno; las hechas no se mueven.
- Ejercicios con número de series dentro de cada sesión; se mueven o se duplican entre sesiones.
- Catálogo buscable por nombre (en los dos idiomas), por grupo muscular o por equipo; los básicos de cualquier gym aparecen primero.
- Ficha por ejercicio, pensada para quien es nuevo en el gym: animación de StrengthLog con pausa (179 de 182; las variantes usan la del ejercicio base y lo avisan), mapa muscular (frente y espalda, tres niveles), equipo, aviso de técnica exigente solo donde aplica, y tres claves con un error común y su fuente para los 182 ejercicios. No añade nada a las tarjetas ni a la planificación: se abre desde el nombre, desde "Ver ficha" en el teléfono o desde el buscador.
- Animaciones (27 dic 2026): de StrengthLog, que permite usarlas con enlace a la fuente en proyectos no comerciales; VolumenPlan es gratuito: una herramienta para ver de forma sencilla el volumen semanal y parte del portafolio del autor. Se piden a StrengthLog solo al abrir una ficha. Se descartaron free-exercise-db (sus imágenes no son de dominio público), Lyfta (son de Gymvisual), MuscleWiki y ExRx (no permiten copiarlas).
- Ficha breve (27 dic 2026): en la Semana, el buscador y el Mapa solo va la animación, con "Ver ficha completa" (lleva a Ejercicios con ese ejercicio abierto); con mapa y claves en el teléfono quedaba muy larga, y en el computador, una cuadrícula recargada. Sin animación, se muestra la ficha completa.
- Aductores (27 dic 2026): grupo propio de la pierna. Antes la aducción contaba como Glúteo 50 por falta de grupo.
- Core: abdomen y oblicuos por defecto (página pública); rotación y antirrotación como opción para deportes con giros, lanzamientos o golpes (el autor lo usa para el vóley). Se elige en Reglas.
- Créditos ajustables (28 dic 2026), en Reglas: solo los 89 ejercicios que reparten entre varios músculos; el principal (100) no se cambia; el resto, 0–60 en los pasos del sistema, y se pueden añadir músculos (no rotación ni antirrotación). El aviso deja claro que los del sistema siguen la técnica estándar y que cambiarlos tiene sentido si la técnica o la carga cambian lo que trabaja, o para una cuenta más estricta. Valen para toda la semana; la frecuencia solo cambia si un crédito cruza el 50.
- Importar de Lyfta: pegar el texto de entrenamiento, revisar el conteo de series efectivas por ejercicio (reglas del proyecto) y registrar la sesión como hecha (o crear una nueva ya hecha). Siempre pasa por una vista previa editable con cómo queda la sesión: completo, parcial, no hecho y extra.
- Hecho y en plan (28 dic 2026): cada sesión se marca hecha entera; dentro, cada ejercicio admite una excepción ("2 de 4"). Cuenta lo hecho en las sesiones hechas y lo programado en las demás; lo que faltó no cuenta hasta pasarlo a una sesión pendiente. El número de cada músculo es lo hecho; el estado dice si lo que falta está en plan o sin plan. Lo hecho se reordena dentro de su sesión pero no sale de ella.
- Casilla por ejercicio siempre (28 dic 2026, pedido de David: es más fácil detallar de inmediato lo que se hizo): cada ejercicio se marca también en una sesión sin marcar; cuenta como hecho al momento, la sesión queda "en parte" y, con el último, hecha. El botón de la sesión sigue para marcarla entera.
- Copia de seguridad (28 dic 2026): "Mi plan" en un .md legible y editable con todo lo del navegador (semana, semana tipo, metas, ajustes y semanas anteriores); se carga aquí o en otro dispositivo, con vista previa. Es el respaldo mientras no haya cuentas. Se acepta el .json de la primera versión.
- Fechas e historial (28 dic 2026): semanas de lunes a domingo con fecha en cada sesión y "Hoy"; aviso cuando la semana guardada ya pasó; al empezar una semana nueva, la anterior se guarda en el historial.
- Tus semanas (28 dic 2026, pedido de David: un historial que no cargue la página): sin pestaña nueva. Flechas ‹ › junto al título abren una semana anterior en el mismo tablero, Mapa y Ejercicios, solo para consultar, con un aviso arriba y "Volver a esta semana". El título abre "Tus semanas": barras de series hechas de las últimas 12 semanas, una fila por semana (avance, metas, PDF) y la edad de la última copia del plan. Se descartó una tira por músculo de 8 semanas: queda para cuando la herramienta trabaje periodizaciones o ciclos.
- Historial que no se pierde (28 dic 2026): ninguna semana se borra (pasadas 52 se guardan solo con su resumen); "Crear rutina" guarda antes lo hecho esa semana y lo junta con la rutina nueva; cargar una copia junta historiales; "Empezar semana nueva" ofrece la copia .md si la última tiene más de 4 semanas; con historial se pide almacenamiento persistente (menos en Firefox, que preguntaría). Sin cuentas ni servidor: la herramienta funciona en el navegador, sin inicio de sesión.
- Nombre (28 dic 2026, pedido de David: que el plan se sienta propio): "¿Cómo te llamas?", opcional, en la bienvenida. Va en la cabecera ("VolumenPlan de David"), en el PDF y en los nombres de archivo; se guarda solo en el navegador y en Mi plan.
- Informe PDF (28 dic 2026): visual antes que detallado. Cifras en anillos, día a día, mapa del cuerpo, músculos frente a su meta y sesiones con cada serie como un cuadro. De esta semana o de una anterior. Sin puntos medios como separador.
- Sin puntos medios (·) como separador en la interfaz: comas, palabras o espacio.
- App instalable (PWA, 28 dic 2026): se instala desde "Instalar app" (Chrome y Edge) o con los pasos de Safari en el iPhone, y funciona sin conexión. Avisa cuando hay una versión nueva y solo se actualiza al tocar "Actualizar". En el iPhone la app instalada no comparte datos con Safari: la ventana pide descargar el plan antes.
- Bienvenida (28 dic 2026): dos preguntas, sin edad, experiencia ni equipo. Qué priorizar (cuatro objetivos o zonas sueltas) y qué días (hasta 6). La rutina recomendada para ese número de días va primero y destacada, con las otras debajo; la semana se ve antes de crearla, con las series por sesión y en cuántos músculos llega a la meta mínima. Las metas que salen de ahí son las "recomendadas" (normal unas 8 series en los grupos grandes, prioridad unas 12). Luego un recorrido de cinco pasos, que se puede saltar y repetir desde "Cómo se usa". "Crear rutina" reemplaza a "Restablecer ejemplo"; el ejemplo sigue dentro de la bienvenida.
- Semana tipo (28 dic 2026): separada de esta semana. Reacomodar no la toca; "Empezar semana nueva" vuelve a ella con un resumen de una línea de la anterior; "Guardar como semana tipo" la reemplaza por la organización actual (sin los extra).
- Frecuencia por músculo: puntos por sesión bajo cada barra; cuenta una sesión con 2+ series efectivas de créditos del 50 % o más. La meta de frecuencia es la de la rutina de agosto 2026 y ya no se edita (28 dic 2026): la cumplen las sesiones donde se reparte cada músculo.
- Español por defecto, con nombres de ejercicio en español; inglés con los nombres exactos de Lyfta, para quien arma luego la rutina en esa app.
- Barra por grupo muscular, con la meta marcada, que se actualiza al agregar, quitar o mover ejercicios.
- El aporte se ve en los dos sentidos: ejercicio → músculos, y músculo → ejercicios y sesiones.
- Solo volumen: sin RIR, cargas ni repeticiones.
- PC: las 4 sesiones caben desde 1280 px; con 5 o más hay desplazamiento horizontal.
- Teléfono: una pestaña por sesión, "Mover a" y "Duplicar en" en lugar de arrastrar, y volumen en una hoja inferior.
- Metas semanales editables por músculo (mínimo y techo opcional), guardadas con el plan. En el computador, con − y + a los lados de cada campo (también se puede escribir); el mínimo nunca pasa del máximo, y lo mal escrito vuelve a la meta vigente al salir del campo. En el teléfono se escriben con el teclado numérico.
- Abierto: edición de créditos por ejercicio y una vista de análisis (volumen por sesión, esfuerzo con RIR), por decidir dónde va o si hace falta.

## Product Principles
- El volumen se lee de un vistazo; el detalle (qué aporta qué) aparece al señalar.
- Las reglas del sistema mandan: un crédito que no sale de la tabla del proyecto se marca como estimado hasta revisarlo.
- Mover un ejercicio debe ser tan rápido como pensarlo.
