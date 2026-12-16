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

- De 1 a 7 sesiones, con nombre y día editables.
- Arrastrar ejercicios entre sesiones (o `Alt` + flechas con el teclado).
- Al pasar el cursor por un ejercicio, cada músculo muestra cuánto le aporta ("+2 de este").
- Al pasar el cursor por la barra de un músculo, se resaltan los ejercicios que la llenan y cuánto pone cada sesión.
- Orden por grupo muscular o por lo que más falta.
- Buscador del catálogo de ejercicios (incluye los nombres de Lyfta).
- En el teléfono: pestañas por sesión, "Mover a" en lugar de arrastrar y una hoja inferior con el volumen.
- El plan se guarda en el navegador; "Restablecer ejemplo" vuelve a la semana de muestra.

<img src="docs/telefono.png" alt="VolumenPlan en el teléfono: ejercicio seleccionado y su aporte por músculo" width="300">

## Cómo correrlo

Requiere Node 22 o superior.

```bash
npm install
npm run dev      # servidor de desarrollo
npm test         # tests de las reglas de volumen
npm run build    # build de producción en dist/
```

## Despliegue

Cada push a `main` despliega en GitHub Pages con el workflow `.github/workflows/deploy.yml`. Solo hace falta activarlo una vez: **Settings → Pages → Source: GitHub Actions**. El build usa rutas relativas, así que el mismo `dist/` sirve en cualquier hosting estático.

## Dónde están las reglas

| Archivo | Qué define |
|---|---|
| `src/data/muscles.ts` | Grupos musculares y sus metas semanales |
| `src/data/exercises.ts` | Catálogo de ejercicios y sus créditos |
| `src/data/defaultPlan.ts` | Semana de ejemplo |
| `src/lib/volume.ts` | Cálculo de volumen y estado frente a la meta |
| `src/lib/plan.ts` | Edición del plan (mover, añadir, quitar, series) |

## Stack

React 19, TypeScript, Vite y Vitest. Sin librerías de UI: el arrastre usa la API nativa del navegador y los estilos son CSS propio. Tipografía Barlow servida desde el propio build. El diseño siguió las reglas de [Impeccable](https://github.com/pbakaus/impeccable); las decisiones están en `PRODUCT.md` y `DESIGN.md`.

## Próximos pasos

- Editar créditos y metas desde la interfaz.
- Cuentas de usuario y planes en la nube (backend desplegado en Heroku).
- Exportar e importar planes.
