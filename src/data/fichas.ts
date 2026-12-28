import type { Lang } from '../i18n/strings';

// Claves de técnica de la ficha: tres claves y un error común, en español e inglés, escritas con
// palabras propias a partir de la fuente de cada ejercicio, que se enlaza en la ficha. Casi todas son
// guías de StrengthLog (de la página del ejercicio, o del ejercicio base cuando es una variante de máquina,
// polea o agarre); el kickback con mancuerna y el crunch inverso, del ACE (American Council on Exercise);
// el lanzamiento rotacional, de REP Fitness, y los propios del proyecto (Katana, Kelso, pullover unilateral,
// Garhammer, FHL), de la fuente que cita cada uno. Cubren los 182 ejercicios del catálogo.

export interface Source {
  name: string;
  url: string;
}

export interface Ficha {
  cues: Record<Lang, [string, string, string]>;
  mistake: Record<Lang, string>;
  source: Source;
}

const SL = (slug: string): Source => ({ name: 'StrengthLog', url: `https://www.strengthlog.com/${slug}/` });
const ACE = (url: string): Source => ({ name: 'ACE (American Council on Exercise)', url });
const REP: Source = { name: 'REP Fitness', url: 'https://repfitness.com/blogs/training/medicine-ball-rotational-throw' };

type Three = [string, string, string];
const f = (source: Source, es: Three, esMistake: string, en: Three, enMistake: string): Ficha => ({
  cues: { es, en },
  mistake: { es: esMistake, en: enMistake },
  source,
});

export const FICHAS: Record<string, Ficha> = {
  // ---------- Pecho ----------
  benchPress: f(
    SL('bench-press'),
    [
      'Acuéstate con las escápulas juntas y hacia abajo, glúteos y cabeza en el banco y los pies firmes.',
      'Agarra un poco más abierto que los hombros y baja la barra controlada hasta cerca del esternón.',
      'Empuja hasta estirar los brazos, con las muñecas rectas sobre los codos; respira arriba.',
    ],
    'Agarrar la barra sin el pulgar o rebotarla en el pecho.',
    [
      'Lie with your shoulder blades pulled down and back, glutes and head on the bench, feet planted.',
      'Grip slightly wider than your shoulders and lower the bar under control to near your sternum.',
      'Press to straight arms with wrists stacked over elbows; breathe at the top.',
    ],
    'Using a thumbless grip or bouncing the bar off your chest.',
  ),
  pressPlano: f(
    SL('dumbbell-chest-press'),
    [
      'Acuéstate con las mancuernas sobre el pecho, las escápulas juntas y los pies firmes.',
      'Bájalas controlado a los lados del pecho, con los codos a unos 45° del torso.',
      'Empuja hasta estirar los brazos exhalando; aprovecha el recorrido más largo que da la mancuerna.',
    ],
    'Abrir los codos en cruz o dejar que las mancuernas se vayan hacia la cabeza.',
    [
      'Lie with the dumbbells over your chest, shoulder blades together, feet planted.',
      'Lower them under control beside your chest, elbows about 45° from your torso.',
      'Press to straight arms as you exhale; use the longer range dumbbells allow.',
    ],
    'Flaring the elbows straight out or letting the dumbbells drift toward your head.',
  ),
  inclineBenchBarbell: f(
    SL('incline-bench-press'),
    [
      'Pon el banco a 30-45° y saca la barra con los brazos estirados sobre los hombros.',
      'Bájala controlada hasta la parte alta del pecho, debajo de las clavículas.',
      'Empuja hasta estirar los brazos con las escápulas juntas y los glúteos en el banco.',
    ],
    'Inclinar demasiado el banco: el trabajo pasa del pecho a los hombros.',
    [
      'Set the bench to 30–45° and unrack with straight arms over your shoulders.',
      'Lower the bar under control to your upper chest, just below the collarbones.',
      'Press to straight arms, keeping shoulder blades together and glutes on the bench.',
    ],
    'Setting the bench too upright, which shifts the work from chest to shoulders.',
  ),
  pressInclinado: f(
    SL('dumbbell-incline-press'),
    [
      'Pon el banco a 30-45°, junta las escápulas y apoya los pies completos en el piso.',
      'Empieza con las mancuernas sobre los hombros y bájalas controlado hasta la altura del pecho alto.',
      'Empuja hasta estirar los brazos, exhalando al subir.',
    ],
    'Cargar tanto peso que se acorta el recorrido, o doblar las muñecas hacia atrás.',
    [
      'Set the bench to 30–45°, pull your shoulder blades together and keep your whole foot on the floor.',
      'Start with the dumbbells over your shoulders and lower them under control to upper-chest level.',
      'Press to straight arms, exhaling on the way up.',
    ],
    'Using so much weight that the range shrinks, or letting your wrists bend back.',
  ),
  declineBench: f(
    SL('decline-bench-press'),
    [
      'Pon el banco en declive, junta las escápulas hacia abajo y saca el pecho.',
      'Agarra un poco más abierto que los hombros y baja la barra controlada hasta tocar el pecho.',
      'Empuja hasta estirar los brazos exhalando; toma aire arriba antes de cada repetición.',
    ],
    'Hacerlo sin topes de seguridad: en declive no puedes rodar la barra si fallas.',
    [
      'Set the bench to a decline, pull your shoulder blades down and lift your chest.',
      'Grip slightly wider than your shoulders and lower the bar under control to your chest.',
      'Press to straight arms as you exhale; breathe at the top before each rep.',
    ],
    'Training without safety arms: on a decline you cannot roll the bar off if you fail.',
  ),
  smithBench: f(
    SL('smith-machine-bench-press'),
    [
      'Ubica el banco para que la barra baje sobre la parte baja del pecho.',
      'Junta las escápulas, agarra un poco más abierto que los hombros y quita los seguros girando la barra.',
      'Baja controlado hasta tocar el pecho y empuja exhalando; la máquina guía una trayectoria recta.',
    ],
    'Dejar el banco mal ubicado, de modo que la barra baje hacia el cuello o el abdomen.',
    [
      'Position the bench so the bar comes down over your lower chest.',
      'Pull your shoulder blades together, grip slightly wider than shoulders and rotate the bar to unhook it.',
      'Lower under control to your chest and press as you exhale; the machine keeps the path straight.',
    ],
    'Placing the bench wrong, so the bar comes down toward your neck or belly.',
  ),
  chestPress: f(
    SL('machine-chest-press'),
    [
      'Ajusta el asiento para que las manijas queden a la altura de la mitad del pecho.',
      'Empuja las manijas al frente hasta estirar los brazos, sin golpear los codos al final.',
      'Vuelve controlado hasta sentir el estiramiento del pecho, con la espalda en el respaldo.',
    ],
    'Despegar la espalda o los hombros del respaldo para mover más peso.',
    [
      'Adjust the seat so the handles sit at mid-chest height.',
      'Press the handles forward to straight arms without snapping your elbows.',
      'Return under control until you feel the chest stretch, back against the pad.',
    ],
    'Peeling your back or shoulders off the pad to move more weight.',
  ),
  seatedFly: f(
    SL('machine-chest-fly'),
    [
      'Ajusta el asiento y las manijas a la altura del pecho, con la espalda contra el respaldo.',
      'Deja los codos un poco flexionados y en el mismo ángulo todo el recorrido.',
      'Junta las manijas al frente sin impulso y vuelve despacio.',
    ],
    'Doblar los codos hasta convertirlo en un press, o despegar la espalda del respaldo.',
    [
      'Set the seat and handles at chest height, back against the pad.',
      'Keep a slight bend in the elbows and hold that angle the whole way.',
      'Bring the handles together in front without momentum, then return slowly.',
    ],
    'Bending the elbows until it becomes a press, or letting your back leave the pad.',
  ),
  pecDeck: f(
    SL('pec-deck'),
    [
      'Ajusta el asiento para que los brazos queden horizontales, con los codos en los cojines.',
      'Empuja los cojines al frente hasta que se toquen.',
      'Regresa despacio, sin dejar que el peso te abra los brazos de golpe.',
    ],
    'Asiento muy alto o muy bajo: el hombro termina haciendo el trabajo del pecho.',
    [
      'Adjust the seat so your upper arms are horizontal, elbows on the pads.',
      'Press the pads forward until they meet.',
      'Let them return slowly, without the weight yanking your arms open.',
    ],
    'Seat too high or too low, so the shoulder ends up doing the chest’s work.',
  ),
  cableFly: f(
    SL('standing-cable-chest-fly'),
    [
      'Ponte en el centro de la polea doble, da un paso al frente e inclínate un poco con el abdomen firme.',
      'Con los codos un poco flexionados y fijos, junta las manijas al frente moviendo solo los hombros.',
      'Vuelve controlado; de arriba hacia abajo enfatiza el pecho bajo, de abajo hacia arriba el alto.',
    ],
    'Doblar los codos hasta convertirlo en un press, o balancear el cuerpo para ayudarte.',
    [
      'Stand centered between the pulleys, step forward and lean slightly with your core braced.',
      'With a slight, fixed bend in the elbows, bring the handles together moving only at the shoulders.',
      'Return under control; high-to-low stresses the lower chest, low-to-high the upper chest.',
    ],
    'Bending the elbows into a press, or swinging your body to help.',
  ),
  dbFly: f(
    SL('dumbbell-chest-fly'),
    [
      'Acuéstate con las escápulas juntas, el pecho arriba y los pies en el piso.',
      'Con los codos un poco flexionados y fijos, abre los brazos hacia los lados tan profundo como controles.',
      'Vuelve juntando las mancuernas sobre el pecho: el movimiento sale del hombro, no del codo.',
    ],
    'Usar mucho peso y doblar los brazos, lo que lo convierte en un press.',
    [
      'Lie with your shoulder blades tucked, chest up and feet on the floor.',
      'With a slight, fixed elbow bend, open your arms out to the sides as deep as you control.',
      'Bring the dumbbells back over your chest: the motion is at the shoulder, not the elbow.',
    ],
    'Going too heavy and bending the arms, which turns it into a press.',
  ),
  pushUp: f(
    SL('push-up'),
    [
      'Manos un poco más abiertas que los hombros y el cuerpo en línea recta de la cabeza a los pies.',
      'Baja tan profundo como puedas con el abdomen firme, inhalando.',
      'Empuja hasta estirar los brazos; con las manos en alto es más fácil, con los pies en alto más difícil.',
    ],
    'Dejar caer la cadera o subirla, perdiendo la línea del cuerpo.',
    [
      'Hands slightly wider than your shoulders, body in a straight line from head to feet.',
      'Lower as deep as you can with your core braced, inhaling.',
      'Push back to straight arms; hands raised makes it easier, feet raised makes it harder.',
    ],
    'Letting your hips sag or pike up, breaking the body line.',
  ),
  chestDip: f(
    SL('bar-dip'),
    [
      'Agarra las paralelas al ancho de los hombros y sube con los brazos estirados y los hombros abajo.',
      'Inclina un poco el torso al frente y baja controlado hasta que los hombros pasen apenas los codos.',
      'Empuja hasta estirar los brazos, sin balancearte.',
    ],
    'Encoger los hombros hacia las orejas o hacer medias repeticiones.',
    [
      'Grip the bars shoulder-width apart and start with straight arms, shoulders down.',
      'Lean your torso slightly forward and lower under control until shoulders are just below elbows.',
      'Press back to straight arms without swinging.',
    ],
    'Shrugging your shoulders toward your ears or doing half reps.',
  ),

  // ---------- Espalda ----------
  jalon: f(
    SL('lat-pulldown-with-pronated-grip'),
    [
      'Ajusta el rodillo para que los muslos queden fijos y siéntate con el pecho arriba.',
      'Agarre prono, un poco más abierto que los hombros; tira hacia el pecho llevando los codos abajo.',
      'Sube controlado hasta estirar los brazos por completo.',
    ],
    'Echarte atrás para hacer impulso o tirar solo con los brazos.',
    [
      'Set the thigh pad so your legs stay locked in, and sit with your chest up.',
      'Overhand grip slightly wider than shoulders; pull to your chest leading with the elbows.',
      'Let the bar rise under control until your arms are fully straight.',
    ],
    'Leaning back for momentum or pulling only with your arms.',
  ),
  closeGripPulldown: f(
    SL('close-grip-lat-pulldown'),
    [
      'Agarra más cerrado que los hombros y siéntate con los muslos bajo el rodillo y el pecho arriba.',
      'Tira de la barra hasta debajo del mentón o la parte alta del pecho, inhalando.',
      'Sube despacio hasta estirar los brazos por completo, exhalando.',
    ],
    'Recortar el recorrido arriba, sin dejar que los brazos se estiren.',
    [
      'Grip narrower than your shoulders, thighs under the pad, chest up.',
      'Pull the bar to below your chin or your upper chest as you inhale.',
      'Return slowly until your arms are fully straight, exhaling.',
    ],
    'Cutting the range short at the top instead of letting the arms straighten.',
  ),
  dominadaProna: f(
    SL('pull-up'),
    [
      'Cuélgate con las palmas al frente, un poco más abierto que los hombros, mirando la barra.',
      'Sube hasta pasar el mentón por la barra, bajando las escápulas mientras subes.',
      'Baja controlado hasta estirar los brazos por completo.',
    ],
    'Balancearte con las piernas o abrir demasiado el agarre.',
    [
      'Hang with palms facing away, slightly wider than shoulders, looking at the bar.',
      'Pull until your chin clears the bar, drawing your shoulder blades down as you rise.',
      'Lower under control to fully straight arms.',
    ],
    'Kipping with your legs or gripping too wide.',
  ),
  dominadaSupina: f(
    SL('chin-up'),
    [
      'Cuélgate con las palmas hacia ti, al ancho de los hombros, con el pecho arriba.',
      'Sube hasta que el mentón pase la barra o la barra toque la parte alta del pecho.',
      'Baja controlado hasta estirar los brazos; si aún no salen, usa una banda bajo los pies.',
    ],
    'Quedarte a mitad de camino abajo, sin estirar los brazos.',
    [
      'Hang with palms facing you, shoulder-width apart, chest up.',
      'Pull until your chin clears the bar or the bar touches your upper chest.',
      'Lower under control to straight arms; if you can’t do one yet, loop a band under your feet.',
    ],
    'Stopping halfway down instead of straightening your arms.',
  ),
  assistedPullup: f(
    SL('assisted-pull-up'),
    [
      'Elige la asistencia: más peso en la pila es más ayuda. Apoya rodillas o pies en la plataforma.',
      'Agarre prono un poco más abierto que los hombros; sube hasta pasar el mentón por la barra.',
      'Baja controlado hasta estirar los brazos y quita asistencia a medida que progresas.',
    ],
    'Dejar que la plataforma te lance hacia arriba y no controlar la bajada.',
    [
      'Choose the assistance: more weight on the stack means more help. Kneel or stand on the pad.',
      'Overhand grip slightly wider than shoulders; pull until your chin clears the bar.',
      'Lower under control to straight arms, and reduce the assistance as you progress.',
    ],
    'Letting the pad launch you up and dropping down without control.',
  ),
  straightArmPulldown: f(
    SL('straight-arm-lat-pulldown'),
    [
      'Agarre prono un poco más abierto que los hombros; inclínate un poco y flexiona las rodillas.',
      'Con los brazos estirados, lleva la barra hacia los muslos contrayendo los dorsales.',
      'Vuelve despacio hasta la altura de la cabeza sin doblar los codos.',
    ],
    'Doblar los codos y convertirlo en un jalón o un pushdown de tríceps.',
    [
      'Overhand grip slightly wider than shoulders; lean forward a little and soften the knees.',
      'With straight arms, sweep the bar down toward your thighs by squeezing the lats.',
      'Return slowly to head height without bending the elbows.',
    ],
    'Bending the elbows, which turns it into a pulldown or a triceps pushdown.',
  ),
  dbPullover: f(
    SL('dumbbell-pullover'),
    [
      'Acuéstate en el banco y sostén una mancuerna sobre el pecho con los brazos casi estirados.',
      'Bájala detrás de la cabeza manteniendo los codos un poco flexionados y fijos.',
      'Vuelve por el mismo arco hasta encima del pecho; prioriza sentir el músculo sobre la carga.',
    ],
    'Doblar y estirar los codos en cada repetición, como en una extensión de tríceps.',
    [
      'Lie on the bench holding one dumbbell over your chest with nearly straight arms.',
      'Lower it behind your head, keeping a slight, fixed bend in the elbows.',
      'Return along the same arc to over your chest; chase the muscle feel, not the load.',
    ],
    'Bending and straightening the elbows each rep, like a triceps extension.',
  ),
  gironda: f(
    SL('cable-close-grip-seated-row'),
    [
      'Siéntate con las rodillas un poco flexionadas, la espalda recta y la mirada al frente.',
      'Deja ir las escápulas al frente al estirar; luego júntalas tirando de la manija hacia el abdomen bajo.',
      'Vuelve controlado con el abdomen firme, sin balancearte.',
    ],
    'Hacer impulso con la espalda o abrir los codos.',
    [
      'Sit with knees slightly bent, back straight, eyes forward.',
      'Let your shoulder blades reach forward, then squeeze them back as you pull to your lower belly.',
      'Return under control with your core braced, without rocking.',
    ],
    'Using your back for momentum or flaring the elbows.',
  ),
  remoAbierto: f(
    SL('cable-wide-grip-seated-row'),
    [
      'Agarra la barra un poco más abierta que los hombros e inclínate apenas al frente para empezar.',
      'Tira hacia el abdomen enderezando el torso y junta las escápulas al final.',
      'Vuelve despacio estirando los brazos y dejando que las escápulas se separen.',
    ],
    'Echar el torso muy atrás para mover más peso.',
    [
      'Grip the bar slightly wider than your shoulders and lean forward a touch to start.',
      'Pull toward your belly as you sit tall, squeezing the shoulder blades at the end.',
      'Return slowly, straightening your arms and letting the shoulder blades spread.',
    ],
    'Throwing your torso far back to move more weight.',
  ),
  seatedRowMachine: f(
    SL('seated-machine-row'),
    [
      'Ajusta el asiento y el apoyo del pecho para que las manijas queden a la altura del pecho bajo.',
      'Tira de las manijas hacia ti tanto como puedas, juntando las escápulas.',
      'Vuelve despacio hasta estirar los brazos; la máquina da la trayectoria, tú concéntrate en contraer.',
    ],
    'Despegar el pecho del apoyo para ayudarte con el cuerpo.',
    [
      'Set the seat and chest pad so the handles line up with your lower chest.',
      'Pull the handles toward you as far as you can, squeezing your shoulder blades.',
      'Return slowly to straight arms; the machine sets the path, you focus on squeezing.',
    ],
    'Leaving the chest pad to help with your body.',
  ),
  bentOverRow: f(
    SL('barbell-row'),
    [
      'Pies al ancho de los hombros, agarre prono un poco más abierto y espalda neutra, ni redonda ni arqueada.',
      'Inclínate llevando la cadera atrás y tira de la barra hacia el abdomen juntando las escápulas.',
      'Baja controlado y deja que las escápulas se separen abajo.',
    ],
    'Balancear la cadera para subir la barra, casi siempre por usar demasiado peso.',
    [
      'Feet shoulder-width, overhand grip a bit wider, back neutral: neither rounded nor arched.',
      'Hinge with your hips back and row the bar to your belly, squeezing the shoulder blades.',
      'Lower under control and let your shoulder blades spread at the bottom.',
    ],
    'Swinging with your hips to raise the bar, usually from using too much weight.',
  ),
  oneArmDbRow: f(
    SL('dumbbell-row'),
    [
      'Apoya la mano y la rodilla del otro lado en el banco, con la espalda plana y paralela al piso.',
      'Tira de la mancuerna llevando el codo hacia el techo, cerca del cuerpo.',
      'Baja controlado; hacia la cadera carga más la espalda, hacia el hombro más el bíceps.',
    ],
    'Girar el torso o hacer impulso para subir la mancuerna.',
    [
      'Put the opposite hand and knee on the bench, back flat and parallel to the floor.',
      'Row the dumbbell by driving the elbow toward the ceiling, close to your body.',
      'Lower under control; pulling toward the hip loads the back more, toward the shoulder the biceps.',
    ],
    'Twisting your torso or using momentum to lift the dumbbell.',
  ),
  tbarRow: f(
    SL('chest-supported-dumbbell-row'),
    [
      'Apoya el pecho en el cojín con la cabeza neutra y los pies firmes en la plataforma.',
      'Tira de las manijas hacia las costillas bajas con los codos cerca del cuerpo.',
      'Junta las escápulas arriba, haz una pausa breve y baja despacio.',
    ],
    'Hacer impulso o encoger los hombros al tirar.',
    [
      'Rest your chest on the pad, head neutral, feet firm on the platform.',
      'Row the handles toward your lower ribs, elbows close to your body.',
      'Squeeze your shoulder blades at the top, pause briefly and lower slowly.',
    ],
    'Using momentum or shrugging as you pull.',
  ),
  invertedRow: f(
    SL('inverted-row'),
    [
      'Pon una barra en el rack a una altura en la que cuelgues con los brazos estirados y los talones en el piso.',
      'Agarre prono un poco más abierto que los hombros; tira hasta que el pecho toque la barra.',
      'Baja controlado; con la barra más alta es más fácil, con los pies elevados más difícil.',
    ],
    'Dejar caer la cadera: el cuerpo va rígido, como en una plancha.',
    [
      'Set a bar in a rack at a height where you hang with straight arms and heels on the floor.',
      'Overhand grip slightly wider than shoulders; pull until your chest touches the bar.',
      'Lower under control; a higher bar is easier, raised feet are harder.',
    ],
    'Letting your hips sag: keep your body rigid like a plank.',
  ),
  facePull: f(
    SL('face-pull'),
    [
      'Pon la cuerda en la polea alta, agarre prono, y da uno o dos pasos atrás con glúteos y abdomen firmes.',
      'Tira hacia la frente con los codos altos, abriendo los brazos y girando los antebrazos hacia arriba.',
      'Vuelve despacio y controlado.',
    ],
    'Bajar los codos y tirar hacia el pecho: se convierte en un remo alto.',
    [
      'Set the rope on a high pulley, overhand grip, and step back with glutes and core tight.',
      'Pull toward your forehead with elbows high, spreading your arms as your forearms rotate up.',
      'Return slowly and under control.',
    ],
    'Dropping the elbows and pulling to your chest, which turns it into a high row.',
  ),
  reverseFly: f(
    SL('reverse-machine-fly'),
    [
      'Siéntate de frente al apoyo y ajusta las manijas para agarrarlas a la altura de los hombros.',
      'Con los codos un poco flexionados, lleva los brazos hacia atrás y hacia los lados.',
      'Vuelve controlado, sin dejar que el peso golpee la pila.',
    ],
    'Cargar tanto peso que el cuerpo se balancea y la espalda toma el trabajo.',
    [
      'Sit facing the pad and set the handles so you grab them at shoulder height.',
      'With a slight elbow bend, sweep your arms back and out to the sides.',
      'Return under control without letting the stack slam.',
    ],
    'Going so heavy that your body rocks and your back takes over.',
  ),
  rearDeltFly: f(
    SL('reverse-dumbbell-flyes'),
    [
      'Inclínate llevando la cadera atrás, espalda recta y abdomen firme, con las mancuernas colgando.',
      'Con los codos un poco flexionados y fijos, súbelas hacia los lados hasta la línea del cuerpo.',
      'Baja despacio; usa poco peso para poder controlar.',
    ],
    'Balancear el cuerpo o encoger los hombros para subir más peso.',
    [
      'Hinge forward with a straight back and braced core, dumbbells hanging down.',
      'With a slight, fixed elbow bend, raise them out to the sides until level with your body.',
      'Lower slowly; pick a light weight you can control.',
    ],
    'Swinging your body or shrugging to lift more weight.',
  ),
  shrugs: f(
    SL('dumbbell-shrug'),
    [
      'Sostén las mancuernas a los lados con los brazos estirados, buena postura y el abdomen firme.',
      'Sube los hombros recto hacia las orejas tan alto como puedas y haz una pausa breve.',
      'Baja despacio; usa straps si el agarre te limita.',
    ],
    'Girar los hombros en círculos o doblar los brazos.',
    [
      'Hold the dumbbells at your sides with straight arms, good posture and a braced core.',
      'Lift your shoulders straight up toward your ears as high as you can and pause briefly.',
      'Lower slowly; use straps if your grip gives out first.',
    ],
    'Rolling your shoulders in circles or bending your arms.',
  ),
  barbellShrug: f(
    SL('barbell-shrug'),
    [
      'Sostén la barra frente a los muslos con los brazos estirados y el agarre al ancho de los hombros.',
      'Sube los hombros recto hacia las orejas tan alto como puedas.',
      'Baja controlado, sin doblar los codos.',
    ],
    'Adelantar la cabeza o girar los hombros en círculos.',
    [
      'Hold the bar in front of your thighs with straight arms, hands shoulder-width apart.',
      'Lift your shoulders straight up toward your ears as high as you can.',
      'Lower under control without bending your elbows.',
    ],
    'Pushing your head forward or rolling your shoulders.',
  ),
  uprightRow: f(
    SL('barbell-upright-row'),
    [
      'De pie, agarra la barra un poco más cerrada que los hombros, con las palmas hacia ti.',
      'Sube la barra pegada al cuerpo hasta el mentón, con los codos hacia los lados.',
      'Si molesta el hombro, detente antes de que los brazos pasen la altura de los hombros.',
    ],
    'Subir con las muñecas en vez de con los codos, o agarrar demasiado abierto.',
    [
      'Stand tall and grip the bar a bit narrower than your shoulders, palms facing you.',
      'Lift the bar close to your body up to your chin, elbows out to the sides.',
      'If your shoulders complain, stop before your upper arms pass shoulder height.',
    ],
    'Lifting with your wrists instead of your elbows, or gripping too wide.',
  ),
  extLumbar: f(
    SL('back-extension'),
    [
      'Ajusta el cojín para que apoye en la parte alta de los muslos y deje doblar la cadera.',
      'Con los brazos cruzados al pecho, sube hasta que el cuerpo quede en línea recta y aprieta los glúteos.',
      'Baja despacio, sin balancearte; empieza sin peso y progresa poco a poco.',
    ],
    'Subir más allá de la línea del cuerpo, arqueando la espalda baja.',
    [
      'Set the pad on the top of your thighs so your hips can bend freely.',
      'Arms crossed over your chest, rise until your body is a straight line and squeeze your glutes.',
      'Lower slowly without swinging; start with no weight and progress gradually.',
    ],
    'Rising past a straight line by arching your lower back.',
  ),
  hyper45: f(
    SL('back-extension'),
    [
      'Ajusta el cojín a la parte alta de los muslos, con los pies firmes en la plataforma.',
      'Baja doblando la cadera con la espalda neutra y sube hasta que el cuerpo quede en línea recta.',
      'Hazlo lento y aprieta los glúteos arriba; añade un disco al pecho solo cuando domines la técnica.',
    ],
    'Rebotar abajo o arquear de más la espalda arriba.',
    [
      'Set the pad on the top of your thighs, feet firm on the platform.',
      'Hinge down with a neutral spine and rise until your body forms a straight line.',
      'Move slowly and squeeze your glutes at the top; hold a plate only once the form is solid.',
    ],
    'Bouncing at the bottom or over-arching at the top.',
  ),

  // ---------- Hombro ----------
  shoulderPress: f(
    SL('seated-dumbbell-shoulder-press'),
    [
      'Siéntate en un banco con respaldo alto, pies firmes y las mancuernas a la altura de los hombros.',
      'Con el abdomen firme y el pecho arriba, empuja hasta estirar los brazos sin bloquear los codos.',
      'Baja controlado hasta los hombros, sin rebotar.',
    ],
    'Arquear demasiado la espalda baja o hacer impulso con el cuerpo.',
    [
      'Sit on a bench with an upright back, feet planted, dumbbells at shoulder height.',
      'Brace your core, chest up, and press to straight arms without locking the elbows.',
      'Lower under control back to your shoulders, no bouncing.',
    ],
    'Arching your lower back too much or using body momentum.',
  ),
  leverShoulderPress: f(
    SL('machine-shoulder-press'),
    [
      'Ajusta el asiento para que las manijas queden a la altura de los hombros.',
      'Empuja hacia arriba hasta estirar los brazos, con la espalda apoyada en el respaldo.',
      'Baja controlado hasta la posición de inicio.',
    ],
    'Despegar la espalda del respaldo y arquearla para mover más peso.',
    [
      'Adjust the seat so the handles start at shoulder height.',
      'Press up to straight arms with your back against the pad.',
      'Lower under control to the start.',
    ],
    'Arching your back off the pad to move more weight.',
  ),
  barbellOhp: f(
    SL('overhead-press'),
    [
      'Pon la barra en el rack a la altura del pecho, agarra un poco más abierto que los hombros y sácala sobre ellos.',
      'Inhala, aprieta el abdomen y empuja la barra hasta estirar los brazos sobre la cabeza.',
      'Baja controlado hasta los hombros; en el press estricto las piernas no ayudan.',
    ],
    'Echar la cadera al frente y arquear la espalda para empujar.',
    [
      'Rack the bar at chest height, grip slightly wider than shoulders and unrack it onto your shoulders.',
      'Inhale, brace your core and press the bar to straight arms overhead.',
      'Lower under control to your shoulders; in a strict press the legs stay out of it.',
    ],
    'Pushing your hips forward and arching your back to press.',
  ),
  arnoldPress: f(
    SL('arnold-press'),
    [
      'Empieza con las mancuernas frente al pecho y las palmas hacia ti.',
      'Empuja hacia arriba girando las palmas hasta que miren al frente con los brazos estirados.',
      'Baja deshaciendo el giro hasta volver a la posición inicial.',
    ],
    'Separar el giro y el empuje, o hacerlos con impulso: es un solo movimiento controlado.',
    [
      'Start with the dumbbells in front of your chest, palms facing you.',
      'Press up while rotating your palms until they face forward with arms straight.',
      'Lower while undoing the rotation, back to the start.',
    ],
    'Splitting the twist and the press, or using momentum: it is one controlled motion.',
  ),
  frontRaise: f(
    SL('dumbbell-front-raise'),
    [
      'De pie, sostén las mancuernas frente a la cadera con los brazos estirados.',
      'Súbelas al frente, controlado, hasta la altura de los hombros.',
      'Baja despacio; usa poco peso y siente el hombro anterior.',
    ],
    'Usar mucho peso y balancear el cuerpo para subirlas.',
    [
      'Stand holding the dumbbells in front of your hips with straight arms.',
      'Raise them forward under control to shoulder height.',
      'Lower slowly; go light and feel the front delts.',
    ],
    'Going too heavy and swinging your body to lift them.',
  ),
  lateralMancuerna: f(
    SL('dumbbell-lateral-raise'),
    [
      'De pie, mancuernas a los lados, codos un poco flexionados, columna neutra y abdomen firme.',
      'Súbelas hacia los lados hasta que los brazos queden paralelos al piso.',
      'Baja despacio, sin impulso; elige poco peso y siente el hombro.',
    ],
    'Usar demasiado peso y balancear el cuerpo.',
    [
      'Stand with dumbbells at your sides, elbows slightly bent, spine neutral, core braced.',
      'Raise them out to the sides until your upper arms are parallel to the floor.',
      'Lower slowly without momentum; pick a light weight and feel the delts.',
    ],
    'Using too much weight and swinging.',
  ),
  lateralCable: f(
    SL('cable-lateral-raise'),
    [
      'Agarra la manija de la polea baja con la mano más lejana a la máquina y párate de lado, cerca.',
      'Sube el brazo hacia el lado, controlado, hasta que quede horizontal.',
      'Baja despacio; la polea mantiene la tensión en todo el recorrido.',
    ],
    'Elegir mucho peso: aquí rinde más poco peso con técnica estricta.',
    [
      'Hold the low-pulley handle in the hand farther from the machine and stand sideways, close to it.',
      'Raise your arm out to the side under control until it is horizontal.',
      'Lower slowly; the cable keeps tension through the whole range.',
    ],
    'Picking too much weight: light and strict works better here.',
  ),
  lateralMaquina: f(
    SL('machine-lateral-raise'),
    [
      'Ajusta el asiento para que los cojines apoyen en los codos.',
      'Sube los brazos hacia los lados hasta que queden horizontales.',
      'Baja controlado; técnica estricta y peso moderado.',
    ],
    'Encoger los hombros hacia las orejas al subir.',
    [
      'Adjust the seat so the pads rest against your elbows.',
      'Raise your arms out to the sides until they are horizontal.',
      'Lower under control; strict form, moderate weight.',
    ],
    'Shrugging your shoulders toward your ears as you lift.',
  ),

  // ---------- Brazos ----------
  barbellCurl: f(
    SL('barbell-curl'),
    [
      'Agarre supino al ancho de los hombros, pies a la altura de la cadera y abdomen firme.',
      'Sube la barra doblando los codos, pegados a los costados, sin mover el cuerpo.',
      'Baja controlado y mantén las muñecas rectas.',
    ],
    'Balancear el cuerpo o mover los codos: si pasa, baja el peso.',
    [
      'Underhand grip shoulder-width apart, feet hip-width, core braced.',
      'Curl the bar by bending the elbows, kept at your sides, without moving your body.',
      'Lower under control and keep your wrists straight.',
    ],
    'Swinging your body or moving your elbows: if it happens, lower the weight.',
  ),
  ezCurl: f(
    SL('ez-curl'),
    [
      'Agarra la barra Z por las partes anguladas, palmas arriba, con los pies al ancho de los hombros.',
      'Sube la barra hacia el pecho con los codos pegados al cuerpo y haz una pausa arriba.',
      'Baja despacio, sin balancearte.',
    ],
    'Llevar los codos al frente al final: el hombro toma el trabajo del bíceps.',
    [
      'Hold the EZ bar on the angled parts, palms up, feet shoulder-width apart.',
      'Curl the bar toward your chest with elbows tucked and pause at the top.',
      'Lower slowly, without swinging.',
    ],
    'Letting the elbows drift forward at the top, which hands the work to your shoulders.',
  ),
  curlSupinado: f(
    SL('dumbbell-curl'),
    [
      'Mancuernas a los lados con las palmas al frente, rodillas suaves, pecho arriba y hombros atrás.',
      'Sube doblando los codos, controlado, con los brazos pegados al cuerpo o un poco adelante.',
      'Baja igual de controlado y mantén la tensión abajo.',
    ],
    'Balancear el cuerpo o doblar las muñecas.',
    [
      'Dumbbells at your sides, palms forward, knees soft, chest up, shoulders back.',
      'Curl by bending the elbows under control, upper arms at your sides or slightly forward.',
      'Lower with the same control and keep tension at the bottom.',
    ],
    'Swinging your body or bending your wrists.',
  ),
  hammer: f(
    SL('hammer-curl'),
    [
      'Sostén las mancuernas con agarre neutro, palmas mirando a los muslos, y el abdomen firme.',
      'Sube sin girar las muñecas, con los codos cerca del cuerpo.',
      'Baja controlado, sin que los brazos se vayan hacia atrás.',
    ],
    'Girar las muñecas durante el curl o balancearte con mucho peso.',
    [
      'Hold the dumbbells with a neutral grip, palms facing your thighs, core braced.',
      'Curl without twisting your wrists, elbows close to your body.',
      'Lower under control without letting your upper arms travel back.',
    ],
    'Twisting your wrists during the curl or swinging with heavy weights.',
  ),
  scott: f(
    SL('barbell-preacher-curl'),
    [
      'Ajusta el banco Scott para que el borde del cojín quede bajo las axilas con los brazos estirados.',
      'Con los brazos apoyados en el cojín, baja la barra controlado hasta donde estés cómodo.',
      'Sube de nuevo sin despegar los brazos del cojín.',
    ],
    'Doblar las muñecas o usar tanto peso que el cuerpo se balancea.',
    [
      'Set the preacher pad so its top sits under your armpits with arms extended.',
      'Arms on the pad, lower the bar under control as far as is comfortable.',
      'Curl back up without lifting your arms off the pad.',
    ],
    'Bending your wrists or going so heavy that your body swings.',
  ),
  inclineCurl: f(
    SL('incline-dumbbell-curl'),
    [
      'Siéntate en un banco inclinado y deja colgar los brazos rectos hacia el piso.',
      'Sube las mancuernas doblando los codos, sin que los brazos se vayan al frente.',
      'Baja controlado hasta estirar del todo: ese estiramiento es la ventaja de este curl.',
    ],
    'Despegar la espalda del banco para hacer impulso.',
    [
      'Sit on an incline bench and let your arms hang straight toward the floor.',
      'Curl the dumbbells by bending the elbows, without swinging the upper arms forward.',
      'Lower under control all the way: that stretch is the point of this curl.',
    ],
    'Lifting your back off the bench for momentum.',
  ),
  cableCurl: f(
    SL('cable-curl-with-bar'),
    [
      'Pon la barra en la polea baja, agarre supino al ancho de los hombros, y da un paso atrás.',
      'Sube la barra doblando los codos, controlado.',
      'Mantén el brazo quieto o un poco adelante y baja despacio.',
    ],
    'Dejar que los codos se vayan hacia atrás durante el curl.',
    [
      'Attach a bar to the low pulley, underhand grip shoulder-width apart, and step back.',
      'Curl the bar by bending the elbows, under control.',
      'Keep the upper arm still or slightly forward and lower slowly.',
    ],
    'Letting your elbows travel back during the curl.',
  ),
  concentrationCurl: f(
    SL('concentration-curl'),
    [
      'Siéntate en un banco con una mancuerna y apoya el codo en la cara interna del muslo.',
      'Sube la mancuerna doblando el codo, controlado.',
      'Baja hasta estirar el brazo; termina un lado y cambia.',
    ],
    'Despegar el codo del muslo o ayudarte con el torso.',
    [
      'Sit on a bench with one dumbbell and brace your elbow against your inner thigh.',
      'Curl the dumbbell by bending the elbow, under control.',
      'Lower to a straight arm; finish one side, then switch.',
    ],
    'Lifting the elbow off your thigh or helping with your torso.',
  ),
  pushdownBarra: f(
    SL('tricep-pushdown-with-bar'),
    [
      'De frente a la polea alta, agarra la barra prona a la altura del pecho alto, con los codos pegados.',
      'Empuja hacia abajo hasta estirar los brazos: solo se mueve el codo.',
      'Sube controlado; si te inclinas, hazlo desde la cadera, sin arquear la espalda.',
    ],
    'Usar tanto peso que el cuerpo ayuda con impulso.',
    [
      'Face the high pulley, overhand grip, bar at upper-chest level, elbows at your sides.',
      'Push down until your arms are straight: only the elbow moves.',
      'Let it rise under control; if you lean, hinge at the hips instead of arching.',
    ],
    'Going so heavy that your body helps with momentum.',
  ),
  pushdownCuerda: f(
    SL('tricep-pushdown-with-rope'),
    [
      'Pon la cuerda en la polea alta, da un paso atrás y bájala hasta que los brazos queden verticales.',
      'Empuja hacia abajo hasta estirar los brazos, con los codos pegados a los costados.',
      'Deja subir la cuerda despacio: solo se mueve el codo.',
    ],
    'Inclinarte y arquear la espalda para mover más peso.',
    [
      'Rope on the high pulley; step back and pull it down until your upper arms are vertical.',
      'Push down to straight arms with your elbows at your sides.',
      'Let the rope rise slowly: only the elbow moves.',
    ],
    'Leaning in and arching your back to move more weight.',
  ),
  trasnuca: f(
    SL('overhead-cable-triceps-extension-upper-position'),
    [
      'De espaldas a la polea, sostén la cuerda detrás de la cabeza con los brazos junto a las orejas.',
      'Inclínate un poco desde la cadera, con la espalda recta y el abdomen firme.',
      'Estira los codos hasta extender los brazos sin bloquearlos y vuelve despacio: solo se mueve el codo.',
    ],
    'Abrir los codos o arquear la espalda baja.',
    [
      'Face away from the pulley, rope behind your head, upper arms next to your ears.',
      'Lean slightly from the hips with a straight back and light core tension.',
      'Straighten your elbows without locking them and return slowly: only the elbow moves.',
    ],
    'Flaring your elbows or arching your lower back.',
  ),
  fondos: f(
    SL('bar-dip'),
    [
      'Agarra las paralelas al ancho de los hombros y sube con los brazos estirados y los hombros abajo.',
      'Con el torso erguido y los codos hacia atrás, baja hasta que los hombros lleguen a la altura de los codos.',
      'Empuja hasta estirar los brazos, sin balancearte.',
    ],
    'Encoger los hombros hacia las orejas o abrir los codos.',
    [
      'Grip the bars shoulder-width apart and start with straight arms, shoulders down.',
      'Torso upright and elbows back, lower until your shoulders reach elbow height.',
      'Press back to straight arms without swinging.',
    ],
    'Shrugging toward your ears or flaring your elbows.',
  ),
  skullCrusher: f(
    SL('barbell-lying-triceps-extension'),
    [
      'Acuéstate con la cabeza al borde del banco y la barra sobre ti, brazos estirados y agarre al ancho de los hombros.',
      'Fija las muñecas y baja la barra hacia atrás de la cabeza, con los codos a la misma distancia.',
      'Extiende de nuevo hasta arriba con el abdomen firme.',
    ],
    'Abrir los codos, arquear la espalda baja o acortar el recorrido.',
    [
      'Lie with your head at the end of the bench, bar above you, arms straight, shoulder-width grip.',
      'Lock your wrists and lower the bar behind your head, keeping the elbows the same width apart.',
      'Extend back up with your core braced.',
    ],
    'Flaring the elbows, arching your lower back or cutting the range short.',
  ),
  dbTricepsExt: f(
    SL('dumbbell-standing-triceps-extension'),
    [
      'Sentado con la espalda recta, sube la mancuerna sobre la cabeza con los brazos estirados.',
      'Bájala detrás de la cabeza con los brazos quietos y verticales.',
      'Extiende de nuevo hasta arriba sin mover los hombros.',
    ],
    'Dejar que los codos se abran o se vayan al frente al bajar.',
    [
      'Sitting tall, lift the dumbbell overhead with straight arms.',
      'Lower it behind your head, keeping your upper arms still and vertical.',
      'Extend back up without moving your shoulders.',
    ],
    'Letting the elbows flare or drift forward as you lower.',
  ),
  dbKickback: f(
    ACE('https://www.acefitness.org/resources/everyone/exercise-library/55/triceps-kickback/'),
    [
      'Inclínate con la espalda recta y apoya la otra mano en el muslo o en un banco.',
      'Pega el brazo al torso, paralelo al piso, con el codo doblado a unos 90°.',
      'Estira el codo hasta extender el brazo y vuelve despacio sin mover el brazo ni girar el torso.',
    ],
    'Mover el hombro o balancear la mancuerna en vez de extender solo el codo.',
    [
      'Hinge forward with a straight back and rest your free hand on your thigh or a bench.',
      'Keep your upper arm against your torso, parallel to the floor, elbow bent about 90°.',
      'Straighten the elbow fully and return slowly without moving the upper arm or twisting.',
    ],
    'Moving the shoulder or swinging the dumbbell instead of extending only the elbow.',
  ),
  closeGripBench: f(
    SL('close-grip-bench-press'),
    [
      'Acuéstate con las escápulas juntas y agarra más cerrado que en el press normal, cerca del ancho de los hombros.',
      'Baja la barra controlada hasta la parte baja del pecho, donde terminan las costillas.',
      'Empuja hasta estirar los brazos; espera mover menos peso que en el press banca.',
    ],
    'Agarrar demasiado cerrado, lo que fuerza las muñecas.',
    [
      'Lie with your shoulder blades together and grip narrower than a regular bench, about shoulder-width.',
      'Lower the bar under control to your lower chest, where the ribs end.',
      'Press to straight arms; expect to use less weight than on the bench press.',
    ],
    'Gripping too narrow, which strains the wrists.',
  ),
  wristCurlBarra: f(
    SL('barbell-wrist-curl'),
    [
      'Agarra la barra con las palmas hacia arriba y apoya los antebrazos en los muslos o en un banco.',
      'Baja las manos y deja que la barra ruede hasta los dedos.',
      'Cierra la mano y sube flexionando las muñecas.',
    ],
    'Despegar los antebrazos del apoyo para mover más peso.',
    [
      'Hold the bar palms up with your forearms resting on your thighs or a bench.',
      'Lower your hands and let the bar roll down to your fingers.',
      'Close your grip and curl your wrists back up.',
    ],
    'Lifting your forearms off the support to move more weight.',
  ),
  wristExt: f(
    SL('dumbbell-wrist-extension'),
    [
      'Agarra la mancuerna con la palma hacia abajo y apoya el antebrazo en el muslo o en un banco.',
      'Baja la mano hacia el piso despacio.',
      'Sube doblando la muñeca hacia arriba, sin mover el antebrazo.',
    ],
    'Usar mucho peso y ayudarte con el codo.',
    [
      'Hold the dumbbell palm down with your forearm on your thigh or a bench.',
      'Lower your hand toward the floor slowly.',
      'Raise it by bending the wrist upward, without moving the forearm.',
    ],
    'Going too heavy and helping with your elbow.',
  ),
  curlInversoZ: f(
    SL('reverse-barbell-curl'),
    [
      'Agarra la barra con las palmas hacia abajo, al ancho de los hombros.',
      'Sube doblando los codos, controlado, con los brazos a los costados o un poco adelante.',
      'Baja de nuevo sin perder la tensión abajo.',
    ],
    'Dejar que los brazos se vayan hacia atrás durante el curl.',
    [
      'Grip the bar palms down, shoulder-width apart.',
      'Curl by bending the elbows under control, upper arms at your sides or slightly forward.',
      'Lower again while keeping tension at the bottom.',
    ],
    'Letting your upper arms travel back during the curl.',
  ),
  curlInversoMancuerna: f(
    SL('reverse-dumbbell-curl'),
    [
      'Sostén las mancuernas con agarre prono, palmas hacia atrás, y los brazos colgando.',
      'Sube doblando los codos, controlado.',
      'Baja manteniendo la tensión, con técnica estricta.',
    ],
    'Dejar que los brazos se vayan hacia atrás o balancear el cuerpo.',
    [
      'Hold the dumbbells with an overhand grip, palms back, arms hanging.',
      'Curl by bending the elbows, under control.',
      'Lower while keeping tension, with strict form.',
    ],
    'Letting your upper arms travel back or swinging your body.',
  ),
  farmer: f(
    SL('farmers-walk'),
    [
      'Párate entre las pesas, inclínate con la espalda recta y agárralas.',
      'Inhala, aprieta un poco el abdomen y levántalas como en un peso muerto.',
      'Camina con pasos cortos mirando al frente y el cuerpo recto; bájalas controlado al final.',
    ],
    'Inclinarte hacia adelante o hacia un lado mientras caminas.',
    [
      'Stand between the weights, hinge with a straight back and grab them.',
      'Inhale, brace lightly and lift them like a deadlift.',
      'Walk with short steps looking ahead, body straight; set them down under control.',
    ],
    'Leaning forward or to one side while you walk.',
  ),

  // ---------- Pierna ----------
  backSquat: f(
    SL('squat'),
    [
      'Pon el rack a la altura del esternón, apoya la barra en la espalda alta y da tres pasos atrás.',
      'Inhala, aprieta el abdomen y baja doblando rodillas y cadera, con las rodillas hacia donde apuntan los pies.',
      'Baja hasta el paralelo o tu profundidad natural y sube empujando el piso.',
    ],
    'Dejar que la cadera suba antes que el pecho, o que las rodillas se vayan hacia adentro.',
    [
      'Set the rack at sternum height, put the bar on your upper back and take three steps back.',
      'Inhale, brace and descend by bending knees and hips, knees tracking over your toes.',
      'Go to parallel or your natural depth and stand up by pushing the floor away.',
    ],
    'Letting your hips rise before your chest, or your knees cave in.',
  ),
  smithSquat: f(
    SL('smith-machine-squat'),
    [
      'Ubica los pies debajo de la barra, al ancho de los hombros, y apóyala en la espalda alta.',
      'Inhala, aprieta un poco el abdomen, quita los seguros y baja tan profundo como mantengas buena técnica.',
      'Sube estirando cadera y piernas; la barra va guiada, así que te concentras en las piernas.',
    ],
    'Bajar tan rápido que pierdes el control abajo.',
    [
      'Place your feet under the bar, shoulder-width apart, and set it on your upper back.',
      'Inhale, brace lightly, unhook the bar and squat as deep as good form allows.',
      'Stand by extending hips and knees; the guided bar lets you focus on your legs.',
    ],
    'Dropping so fast that you lose control at the bottom.',
  ),
  goblet: f(
    SL('goblet-squat'),
    [
      'Sostén la mancuerna vertical contra el pecho, pies al ancho de los hombros y puntas un poco afuera.',
      'Inhala, aprieta el abdomen y baja tan profundo como puedas, con las rodillas siguiendo los pies.',
      'Sube exhalando; prueba el ancho de los pies hasta encontrar el más cómodo.',
    ],
    'Dejar que los brazos hagan el trabajo: el peso se sostiene, las piernas trabajan.',
    [
      'Hold the dumbbell upright against your chest, feet shoulder-width, toes slightly out.',
      'Inhale, brace and squat as deep as you can, knees following your feet.',
      'Stand up as you exhale; experiment with stance width to find what feels best.',
    ],
    'Letting your arms do the work: they hold the weight, the legs do the job.',
  ),
  hack: f(
    SL('hack-squat-machine'),
    [
      'Ajusta la máquina, apoya los hombros en los cojines y los pies en la plataforma al ancho de los hombros.',
      'Quita los seguros, inhala y baja tan profundo como mantengas buena técnica.',
      'Sube controlado exhalando; pies más abajo cargan más el cuádriceps, más arriba el glúteo.',
    ],
    'Usar la máquina sin ajustarla a tu cuerpo: puede causar molestias o lesión.',
    [
      'Adjust the machine, set your shoulders under the pads and feet shoulder-width on the platform.',
      'Release the locks, inhale and squat as deep as good form allows.',
      'Drive up under control as you exhale; lower feet load the quads, higher feet the glutes.',
    ],
    'Using a machine that isn’t adjusted to your body, which invites discomfort or injury.',
  ),
  prensa45: f(
    SL('leg-press'),
    [
      'Ajusta el asiento, pon los seguros y apoya los pies en el centro, al ancho de los hombros.',
      'Baja doblando las rodillas tan profundo como puedas sin que la cadera se despegue del asiento.',
      'Empuja con los talones, sin bloquear las rodillas arriba y sin que se vayan hacia adentro.',
    ],
    'Bajar tanto que se redondea la espalda, o bloquear las rodillas al final.',
    [
      'Adjust the seat, set the safety stops and put your feet mid-platform, shoulder-width apart.',
      'Lower by bending the knees as deep as you can without your hips leaving the seat.',
      'Press through your heels without locking out or letting the knees cave in.',
    ],
    'Going so deep that your lower back rounds, or locking your knees at the top.',
  ),
  legExt: f(
    SL('leg-extension'),
    [
      'Ajusta la máquina para que el eje quede alineado con la rodilla y la espalda apoyada en el respaldo.',
      'Con el abdomen firme, estira las piernas tanto como puedas, lento y controlado.',
      'Baja despacio, sin dejar que el peso caiga.',
    ],
    'Usar mucho peso con impulso o arquear la espalda baja.',
    [
      'Line up the machine’s pivot with your knee and keep your back against the pad.',
      'Brace your core and straighten your legs as far as you can, slow and controlled.',
      'Lower slowly without letting the weight drop.',
    ],
    'Using too much weight with momentum or arching your lower back.',
  ),
  bulgara: f(
    SL('bulgarian-split-squat'),
    [
      'Apoya el empeine del pie de atrás en un banco a la altura de la rodilla, con el de adelante a un paso largo.',
      'Torso erguido y abdomen firme: baja controlado sin que la rodilla de atrás toque el piso.',
      'Sube con la pierna de adelante; la de atrás solo equilibra. Aprende la postura sin peso.',
    ],
    'Dejar que la rodilla de adelante se vaya hacia adentro.',
    [
      'Rest the top of your rear foot on a knee-high bench, front foot one long step ahead.',
      'Torso upright and core tight: lower under control without the back knee touching down.',
      'Drive up with the front leg; the back leg only balances. Learn the stance unloaded.',
    ],
    'Letting your front knee cave inward.',
  ),
  dbLunge: f(
    SL('dumbbell-lunge'),
    [
      'Con una mancuerna en cada mano, párate con los pies al ancho de los hombros.',
      'Da un paso largo al frente y baja tanto como puedas sin que la rodilla de atrás toque el piso.',
      'Empuja con la pierna de adelante para volver; el paso hacia atrás suele ser más amable con la rodilla.',
    ],
    'Dejar caer el torso al frente o la rodilla hacia adentro.',
    [
      'Hold a dumbbell in each hand, feet shoulder-width apart.',
      'Take a long step forward and lower as far as you can without the back knee touching down.',
      'Push off the front leg to return; stepping backward is often easier on the knee.',
    ],
    'Letting your torso fold forward or your knee cave in.',
  ),
  walkingLunge: f(
    SL('dumbbell-walking-lunge'),
    [
      'Con una mancuerna en cada mano, pies al ancho de los hombros y el abdomen firme.',
      'Da un paso al frente y dobla ambas rodillas hasta que la de atrás casi toque el piso, a unos 90°.',
      'Empuja con el pie de adelante y avanza al siguiente paso con la otra pierna.',
    ],
    'Pasos muy estrechos, como sobre una cuerda: pierdes el equilibrio.',
    [
      'Hold a dumbbell in each hand, feet shoulder-width apart, core engaged.',
      'Step forward and bend both knees until the back one nearly touches, about 90° each.',
      'Drive through the front foot and move into the next step with the other leg.',
    ],
    'Steps that are too narrow, as if on a tightrope, which costs you balance.',
  ),
  stepUp: f(
    SL('step-up'),
    [
      'Párate frente a un banco o cajón firme y apoya un pie completo encima.',
      'Aprieta un poco el abdomen y sube hasta estirar esa pierna.',
      'Baja controlado dejando ese pie arriba y repite; añade mancuernas cuando domines el gesto.',
    ],
    'Impulsarte con el pie de abajo en vez de subir con la pierna de arriba.',
    [
      'Stand in front of a sturdy bench or box and place one whole foot on it.',
      'Brace lightly and step up until that leg is straight.',
      'Lower under control with the foot staying up and repeat; add dumbbells once it feels solid.',
    ],
    'Pushing off the bottom foot instead of stepping up with the top leg.',
  ),
  rdlBarra: f(
    SL('romanian-deadlift'),
    [
      'De pie con la barra, inhala, aprieta un poco el abdomen y deja las rodillas casi estiradas.',
      'Lleva la cadera atrás y baja la barra pegada a las piernas tanto como puedas sin redondear la espalda.',
      'Sube empujando la cadera al frente; respira antes de cada repetición.',
    ],
    'Redondear la espalda para bajar más.',
    [
      'Standing with the bar, inhale, brace lightly and keep your knees nearly straight.',
      'Push your hips back and slide the bar down your legs as far as you can without rounding.',
      'Stand up by driving your hips forward; breathe before each rep.',
    ],
    'Rounding your back to reach lower.',
  ),
  rdlMancuernas: f(
    SL('dumbbell-romanian-deadlift'),
    [
      'De pie con las mancuernas, inhala y aprieta un poco el abdomen, con las rodillas casi estiradas.',
      'Lleva la cadera atrás e inclínate tanto como puedas sin redondear la espalda; tocar el piso es opcional.',
      'Sube exhalando y respira antes de la siguiente.',
    ],
    'Doblar las rodillas cada vez más hasta que se vuelve una sentadilla.',
    [
      'Standing with the dumbbells, inhale and brace lightly, knees nearly straight.',
      'Hinge your hips back and lean as far as you can without rounding; touching the floor is optional.',
      'Stand up as you exhale and breathe before the next rep.',
    ],
    'Bending the knees more and more until it turns into a squat.',
  ),
  deadlift: f(
    SL('deadlift'),
    [
      'Párate con la barra sobre la mitad del pie, pies al ancho de la cadera y agarre justo por fuera de las piernas.',
      'Toma aire, aprieta el abdomen y empuja el piso: rodillas y cadera se estiran a la vez, con la barra pegada.',
      'Termina de pie con cadera y rodillas estiradas; baja llevando primero la cadera atrás.',
    ],
    'Redondear la espalda o dejar que la cadera suba antes que la barra.',
    [
      'Stand with the bar over mid-foot, feet hip-width, hands just outside your legs.',
      'Breathe in, brace and push the floor away: knees and hips extend together, bar close.',
      'Finish standing with hips and knees locked; lower by pushing the hips back first.',
    ],
    'Rounding your back or letting your hips shoot up before the bar moves.',
  ),
  curlFemAcostado: f(
    SL('lying-leg-curl'),
    [
      'Ajusta la máquina para que la rodilla quede alineada con el eje: es lo más importante.',
      'Sube el peso doblando las rodillas tanto como puedas.',
      'Baja despacio, sin dejar que el peso caiga.',
    ],
    'Levantar la cadera del banco para ayudarte.',
    [
      'Adjust the machine so your knee lines up with its pivot: that matters most.',
      'Curl the weight up by bending your knees as far as you can.',
      'Lower slowly without letting the weight drop.',
    ],
    'Lifting your hips off the bench to help.',
  ),
  curlFemSentado: f(
    SL('seated-leg-curl'),
    [
      'Alinea la rodilla con el eje de la máquina, ajusta el rodillo y apoya la espalda en el respaldo.',
      'Con el abdomen firme, dobla las rodillas tanto como puedas.',
      'Vuelve despacio y controlado.',
    ],
    'Usar tanto peso que haces impulso y balanceas el cuerpo.',
    [
      'Line up your knee with the machine’s pivot, set the leg pad and keep your back on the pad.',
      'Brace your core and bend your knees as far as you can.',
      'Return slowly and under control.',
    ],
    'Going so heavy that you swing and use momentum.',
  ),
  hipThrustBarra: f(
    SL('hip-thrust'),
    [
      'Siéntate con la espalda alta contra un banco firme y rueda la barra hasta la cadera, con un cojín.',
      'Pies al ancho de los hombros y rodillas dobladas: sube la cadera hasta que las rodillas queden a unos 90°.',
      'Aprieta los glúteos arriba y baja controlado.',
    ],
    'Terminar arqueando la espalda baja en vez de con los glúteos.',
    [
      'Sit with your upper back against a sturdy bench and roll the bar over your hips, with a pad.',
      'Feet shoulder-width, knees bent: drive your hips up until your knees are about 90°.',
      'Squeeze your glutes at the top and lower under control.',
    ],
    'Finishing by arching your lower back instead of with your glutes.',
  ),
  hipThrust: f(
    SL('hip-thrust-machine'),
    [
      'Ajusta la máquina para que el cojín apoye sobre la cadera y la espalda alta en el respaldo.',
      'Sube el cojín hacia el techo estirando la cadera.',
      'Aprieta los glúteos arriba y baja controlado; puedes hacerlo con una o dos piernas.',
    ],
    'Empujar arqueando la espalda baja en vez de con la cadera.',
    [
      'Adjust the machine so the pad sits on your hips and your upper back is on the backrest.',
      'Drive the pad toward the ceiling by extending your hips.',
      'Squeeze your glutes at the top and lower under control; one or two legs both work.',
    ],
    'Pushing with an arched lower back instead of with your hips.',
  ),
  gluteBridge: f(
    SL('glute-bridge'),
    [
      'Acuéstate boca arriba con los pies en el piso y la barra sobre la cadera, con un cojín.',
      'Mete un poco la pelvis y sube la cadera con los glúteos hasta formar una línea de los hombros a las rodillas.',
      'Aprieta arriba y baja controlado.',
    ],
    'Empujar arqueando la espalda en vez de con los glúteos.',
    [
      'Lie on your back, feet on the floor, bar over your hips with a pad.',
      'Tuck your pelvis slightly and drive your hips up with your glutes until shoulders to knees form a line.',
      'Squeeze at the top and lower under control.',
    ],
    'Pushing with your back arched instead of with your glutes.',
  ),
  abduccion: f(
    SL('hip-abduction-machine'),
    [
      'Ajusta la máquina y siéntate con los cojines por fuera de las rodillas; agarra las manijas.',
      'Abre las piernas empujando los cojines hacia afuera tanto como puedas.',
      'Vuelve controlado, sin dejar que el peso choque.',
    ],
    'Hacer impulso con el torso o recortar el recorrido.',
    [
      'Adjust the machine, sit with the pads outside your knees and hold the handles.',
      'Spread your legs, pushing the pads out as far as you can.',
      'Return under control without letting the stack slam.',
    ],
    'Rocking your torso for momentum or cutting the range short.',
  ),
  aduccion: f(
    SL('hip-adduction-machine'),
    [
      'Ajusta la máquina y siéntate con las piernas por fuera de los cojines; agarra las manijas.',
      'Junta las piernas empujando los cojines uno contra el otro.',
      'Vuelve controlado a la posición inicial.',
    ],
    'Empezar demasiado abierto con mucho peso, lo que fuerza la ingle.',
    [
      'Adjust the machine and sit with your legs outside the pads, holding the handles.',
      'Bring your legs together, pressing the pads toward each other.',
      'Return under control to the start.',
    ],
    'Starting too wide with heavy weight, which strains the groin.',
  ),
  donkey: f(
    SL('cable-glute-kickback'),
    [
      'Ponte la tobillera en la polea baja y párate de frente a la máquina.',
      'Con el abdomen firme y el cuerpo quieto, lleva la pierna atrás y arriba con el glúteo.',
      'Sube tanto como puedas sin girar la cadera y vuelve; termina un lado y cambia.',
    ],
    'Girar la cadera o arquear la espalda para subir más la pierna.',
    [
      'Strap the cuff to your ankle on the low pulley and stand facing the machine.',
      'Core braced and body still, press the leg back and up with your glute.',
      'Lift as high as you can without rotating your hips, then return; finish one side, then switch.',
    ],
    'Rotating your hips or arching your back to lift the leg higher.',
  ),
  kbSwing: f(
    SL('kettlebell-swing'),
    [
      'Pon la kettlebell a medio metro adelante, pies abiertos, e inclínate desde la cadera para agarrarla.',
      'Llévala atrás entre las piernas y luego empuja la cadera al frente para subirla hasta el pecho.',
      'La fuerza sale de la cadera, no de los brazos; las rodillas apenas se doblan.',
    ],
    'Doblar mucho las rodillas, como en una sentadilla.',
    [
      'Set the kettlebell about half a meter ahead, take a wide stance and hinge to grab it.',
      'Hike it back between your legs, then snap your hips forward to float it to chest height.',
      'The power comes from your hips, not your arms; the knees bend only slightly.',
    ],
    'Bending the knees a lot, as in a squat.',
  ),
  pantorrillaPie: f(
    SL('standing-calf-raise'),
    [
      'Apoya la parte delantera del pie en el borde, con los hombros bajo los cojines y el cuerpo recto.',
      'Baja los talones controlado hasta sentir el estiramiento.',
      'Sube estirando los tobillos tanto como puedas.',
    ],
    'Rebotar abajo o hacer medias repeticiones.',
    [
      'Put the balls of your feet on the edge, shoulders under the pads, body straight.',
      'Lower your heels under control until you feel the stretch.',
      'Rise by extending your ankles as far as you can.',
    ],
    'Bouncing at the bottom or doing half reps.',
  ),
  pantorrillaSentado: f(
    SL('seated-calf-raise'),
    [
      'Siéntate, ajusta el cojín sobre las rodillas y apoya la parte delantera del pie en el borde.',
      'Baja los talones controlado y sube estirando los tobillos.',
      'Sentado trabaja sobre todo el sóleo; combínalo con la versión de pie.',
    ],
    'Rebotar abajo en vez de hacer una pausa breve en el estiramiento.',
    [
      'Sit, set the knee pad and put the balls of your feet on the edge.',
      'Lower your heels under control, then rise by extending your ankles.',
      'Seated mostly trains the soleus; pair it with the standing version.',
    ],
    'Bouncing at the bottom instead of pausing briefly in the stretch.',
  ),
  calf45: f(
    SL('calf-raise-in-leg-press'),
    [
      'En la prensa, apoya la parte delantera de los pies en el borde bajo de la plataforma, talones libres.',
      'Estira las piernas sin bloquear las rodillas y deja bajar las puntas hasta sentir el estiramiento.',
      'Empuja con las puntas hasta la contracción completa y vuelve despacio.',
    ],
    'Bloquear las rodillas o dejar que los pies resbalen del borde.',
    [
      'In the leg press, put the balls of your feet on the lower edge of the platform, heels free.',
      'Straighten your legs without locking the knees and let your toes come back for a stretch.',
      'Press through your toes to a full contraction and return slowly.',
    ],
    'Locking your knees or letting your feet slip off the edge.',
  ),
  smithCalf: f(
    SL('standing-calf-raise'),
    [
      'Apoya la barra en la espalda alta y la parte delantera de los pies en un disco o escalón.',
      'Baja los talones controlado hasta sentir el estiramiento.',
      'Sube estirando los tobillos lo más alto que puedas, con el cuerpo recto.',
    ],
    'Doblar las rodillas para ayudarte a subir.',
    [
      'Set the bar on your upper back and the balls of your feet on a plate or step.',
      'Lower your heels under control until you feel the stretch.',
      'Rise as high as you can by extending your ankles, body straight.',
    ],
    'Bending your knees to help you up.',
  ),
  pantorrillaUna: f(
    SL('heel-raise'),
    [
      'Párate con un pie en un escalón, agárrate de algo y sostén la mancuerna en la mano libre.',
      'Baja el talón controlado por debajo del escalón.',
      'Sube con la pantorrilla tan alto como puedas; termina un lado y cambia.',
    ],
    'Rebotar o recortar el recorrido abajo.',
    [
      'Stand with one foot on a step, hold something for balance and the dumbbell in your free hand.',
      'Lower the heel under control below the step.',
      'Rise as high as you can with the calf; finish one side, then switch.',
    ],
    'Bouncing or cutting the range short at the bottom.',
  ),
  tibiales: f(
    SL('kettlebell-tibialis-raise'),
    [
      'Siéntate en un banco alto con los pies colgando y engancha una kettlebell liviana en el empeine.',
      'Sube la punta del pie hacia la espinilla, controlado, y aprieta arriba.',
      'Baja despacio; termina un lado y cambia.',
    ],
    'Usar tanto peso que la kettlebell se suelta del pie.',
    [
      'Sit on a high bench with your feet hanging and hook a light kettlebell over your foot.',
      'Pull your toes up toward your shin under control and squeeze at the top.',
      'Lower slowly; finish one side, then switch.',
    ],
    'Going so heavy that the kettlebell slips off your foot.',
  ),
  tibialPlaca: f(
    SL('kettlebell-tibialis-raise'),
    [
      'Siéntate con los talones en el borde de un banco y un disco sobre los empeines.',
      'Sube las puntas de los pies hacia las espinillas tanto como puedas.',
      'Baja despacio, sin dejar que el disco se resbale.',
    ],
    'Usar un disco tan pesado que no puedes subir del todo.',
    [
      'Sit with your heels on the edge of a bench and a plate across the top of your feet.',
      'Pull your toes up toward your shins as far as you can.',
      'Lower slowly without letting the plate slide off.',
    ],
    'Using a plate so heavy that you can’t reach the top.',
  ),

  // ---------- Core ----------
  crunchFloor: f(
    SL('crunch'),
    [
      'Acuéstate boca arriba con las rodillas dobladas a 90° y las manos frente al pecho.',
      'Sube el torso contrayendo el abdomen, acercando las costillas a la pelvis.',
      'Dobla tanto como puedas sin despegar la espalda baja del piso y baja controlado.',
    ],
    'Despegar la espalda baja del piso o tirar del cuello.',
    [
      'Lie on your back, knees bent to 90°, hands in front of your chest.',
      'Curl your upper body up by contracting your abs, ribs toward pelvis.',
      'Bend as far as you can while your lower back stays down, then lower under control.',
    ],
    'Lifting your lower back off the floor or yanking on your neck.',
  ),
  crunchPolea: f(
    SL('cable-crunch'),
    [
      'Pon la cuerda en la polea alta y arrodíllate a unos pasos, de frente a la máquina.',
      'Con la cuerda a los lados de la cabeza, dobla el torso hacia abajo contrayendo el abdomen.',
      'Vuelve controlado sin mover la cadera.',
    ],
    'Sentarte sobre los talones y bajar con la cadera: el abdomen deja de trabajar.',
    [
      'Rope on the high pulley; kneel a few feet away facing the machine.',
      'Holding the rope beside your head, curl your torso down by contracting your abs.',
      'Return under control without moving your hips.',
    ],
    'Sitting back on your heels and dropping with your hips, which takes the abs out.',
  ),
  crunchMaquina: f(
    SL('machine-crunch'),
    [
      'Ajusta la máquina, siéntate y agarra las manijas.',
      'Dobla el torso al frente contrayendo el abdomen.',
      'Vuelve controlado; aquí puedes subir la carga poco a poco.',
    ],
    'Tirar con los brazos en vez de doblar el torso con el abdomen.',
    [
      'Adjust the machine, sit down and grab the handles.',
      'Curl your torso forward by contracting your abs.',
      'Return under control; this is where you can add load gradually.',
    ],
    'Pulling with your arms instead of curling with your abs.',
  ),
  crunchInverso: f(
    ACE('https://acefitness.org/exerciselibrary/76'),
    [
      'Acuéstate boca arriba con los brazos a los lados y sube las piernas con las rodillas sobre la cadera, a 90°.',
      'Exhala y enrolla la cadera desde el piso hacia las costillas, sin cambiar el ángulo de las rodillas.',
      'Baja la espalda despacio hasta que la pelvis vuelva a tocar el piso.',
    ],
    'Balancear las piernas: las rodillas no deben pasar de la cadera.',
    [
      'Lie on your back, arms at your sides, legs up with knees over hips at 90°.',
      'Exhale and roll your hips off the floor toward your ribs without changing the knee angle.',
      'Lower your spine slowly until your pelvis touches the floor again.',
    ],
    'Swinging your legs: the knees should not travel past your hips.',
  ),
  hangingLegRaise: f(
    SL('hanging-leg-raise'),
    [
      'Cuélgate de una barra alta con las piernas estiradas.',
      'Sin balancearte, sube las piernas al frente tan alto como puedas.',
      'Bájalas controlado; para hacerlo más fácil, dobla las rodillas.',
    ],
    'Balancear el cuerpo para subir las piernas.',
    [
      'Hang from a high bar with straight legs.',
      'Without swinging, raise your legs in front of you as high as you can.',
      'Lower them under control; bend your knees to make it easier.',
    ],
    'Swinging your body to get the legs up.',
  ),
  lyingLegRaise: f(
    SL('lying-leg-raise'),
    [
      'Acuéstate boca arriba con los brazos a los lados.',
      'Con las piernas estiradas, súbelas hasta que apunten al techo.',
      'Bájalas controlado; si cuesta, dobla un poco las rodillas.',
    ],
    'Arquear la espalda baja al bajar las piernas.',
    [
      'Lie on your back with your arms at your sides.',
      'Keeping your legs straight, raise them until they point at the ceiling.',
      'Lower them under control; bend the knees slightly if it’s too hard.',
    ],
    'Arching your lower back as the legs come down.',
  ),
  rueda: f(
    SL('kneeling-ab-wheel-roll-out'),
    [
      'Arrodíllate sobre un cojín y pon la rueda en el piso frente a ti.',
      'Rueda al frente tanto como puedas manteniendo la espalda recta.',
      'Vuelve controlado; de rodillas es más fácil que de pie.',
    ],
    'Dejar caer la cadera y arquear la espalda baja al estirarte.',
    [
      'Kneel on a pad with the wheel on the floor in front of you.',
      'Roll out as far as you can while keeping your back straight.',
      'Return under control; kneeling is easier than standing.',
    ],
    'Letting your hips sag and your lower back arch as you reach out.',
  ),
  frontPlank: f(
    SL('plank'),
    [
      'Apóyate en los antebrazos y las puntas de los pies, con los codos bajo los hombros.',
      'Aprieta el abdomen como si fueran a darte un golpe, y también glúteos y muslos.',
      'Mantén una línea recta de la cabeza a los talones, empujando el piso con los antebrazos.',
    ],
    'Dejar caer la cadera o subirla.',
    [
      'Rest on your forearms and toes, elbows under your shoulders.',
      'Brace your abs as if bracing for a punch, and tense your glutes and thighs too.',
      'Hold a straight line from head to heels, pushing the floor away with your forearms.',
    ],
    'Letting your hips sag or rise.',
  ),
  sidePlank: f(
    SL('side-plank'),
    [
      'De lado, apóyate en un antebrazo con el codo bajo el hombro.',
      'Pon el pie de arriba delante del de abajo.',
      'Aprieta el abdomen y mantén una línea recta de la cabeza a los pies.',
    ],
    'Dejar caer la cadera hacia el piso.',
    [
      'On your side, prop yourself on one forearm with the elbow under your shoulder.',
      'Place your top foot in front of the bottom one.',
      'Brace your core and hold a straight line from head to feet.',
    ],
    'Letting your hips drop toward the floor.',
  ),
  sideBend: f(
    SL('dumbbell-side-bend'),
    [
      'De pie, pies al ancho de los hombros, la kettlebell en una mano y la otra en la cadera.',
      'Inclina el torso hacia el lado de la pesa, bajándola por la pierna, sin irte adelante ni atrás.',
      'Vuelve a subir con los oblicuos; termina un lado y cambia.',
    ],
    'Hacer impulso para subir la pesa.',
    [
      'Stand feet shoulder-width, kettlebell in one hand, the other on your hip.',
      'Bend sideways toward the weight, sliding it down your leg, without leaning forward or back.',
      'Come back up with your obliques; finish one side, then switch.',
    ],
    'Using momentum to bring the weight up.',
  ),
  pallof: f(
    SL('pallof-press'),
    [
      'Pon la manija de la polea a la altura del pecho y párate de lado a la máquina, pies al ancho de la cadera.',
      'Lleva la manija al pecho con las dos manos y aprieta el abdomen.',
      'Empuja los brazos al frente sin que el torso gire, sostén un momento y vuelve; luego cambia de lado.',
    ],
    'Dejar que la polea te gire el torso o la cadera.',
    [
      'Set the handle at chest height and stand side-on to the machine, feet hip-width.',
      'Bring the handle to your chest with both hands and brace your core.',
      'Press your arms straight out without rotating, hold briefly and return; then switch sides.',
    ],
    'Letting the cable twist your torso or hips.',
  ),
  pallofKneeling: f(
    SL('pallof-press'),
    [
      'Arrodíllate de lado a la polea con una rodilla en el piso, la cadera estirada y el torso erguido.',
      'Lleva la manija al pecho con las dos manos y aprieta abdomen y glúteos.',
      'Empuja al frente sin que el torso gire, sostén y vuelve; luego cambia de lado.',
    ],
    'Sentarte sobre el talón o arquear la espalda: la cadera va estirada.',
    [
      'Kneel side-on to the cable with one knee down, hips extended and torso tall.',
      'Bring the handle to your chest with both hands and brace abs and glutes.',
      'Press out without rotating, hold and return; then switch sides.',
    ],
    'Sitting back on your heel or arching your back: keep the hips extended.',
  ),
  shoulderTaps: f(
    SL('plank-with-shoulder-taps'),
    [
      'Ponte en plancha alta con las manos bajo los hombros y el cuerpo en línea recta.',
      'Levanta una mano y toca el hombro contrario, con el cuerpo lo más quieto posible.',
      'Vuelve la mano al piso y alterna.',
    ],
    'Mover la cadera de lado a lado en cada toque.',
    [
      'Get into a high plank, hands under your shoulders, body in a straight line.',
      'Lift one hand and tap the opposite shoulder, keeping your body as still as possible.',
      'Put the hand back down and alternate.',
    ],
    'Rocking your hips side to side on every tap.',
  ),
  lenador: f(
    SL('cable-machine-wood-chop-high-to-low'),
    [
      'Pon la manija en lo más alto de la polea, agárrala con las dos manos y párate de lado a la máquina.',
      'Con los brazos casi estirados, baja en diagonal cruzando el cuerpo, como si cortaras leña.',
      'Vuelve controlado a la posición inicial; termina un lado y cambia.',
    ],
    'Tirar solo con los brazos: el giro sale del torso y la cadera.',
    [
      'Set the handle at the top of the cable, grab it with both hands and stand side-on.',
      'With nearly straight arms, sweep diagonally down across your body, like chopping wood.',
      'Return under control to the start; finish one side, then switch.',
    ],
    'Pulling only with your arms: the turn comes from your torso and hips.',
  ),
  russianTwist: f(
    SL('core-twist'),
    [
      'Siéntate con las rodillas dobladas y sostén el disco a la altura del pecho.',
      'Inclínate un poco atrás con la espalda recta y el abdomen firme.',
      'Gira el torso a un lado llevando el disco hacia la cadera, vuelve al centro y gira al otro.',
    ],
    'Mover solo los brazos sin girar el torso, o redondear la espalda.',
    [
      'Sit with your knees bent, holding the plate at chest height.',
      'Lean back slightly with a straight back and braced core.',
      'Rotate to one side bringing the plate toward your hip, return to center, then go the other way.',
    ],
    'Moving only your arms without turning the torso, or rounding your back.',
  ),
  lanzRotacional: f(
    REP,
    [
      'Párate de lado a la pared, a 1-2 m, con el balón junto a la cadera de atrás y las rodillas suaves.',
      'Carga la cadera de atrás y gira las costillas sobre la pelvis, sin arquear la espalda.',
      'Lanza llevando la cadera de atrás hacia la pared y pivotando ese pie; los brazos solo terminan el gesto.',
    ],
    'Usar un balón tan pesado que terminas lanzando con los brazos.',
    [
      'Stand side-on to the wall, 4–6 feet away, ball at your rear hip, knees soft.',
      'Load the rear hip and turn your ribs over your pelvis without arching your back.',
      'Throw by driving the rear hip toward the wall and pivoting that foot; the arms just finish it.',
    ],
    'Using a ball so heavy that you end up throwing with your arms.',
  ),

  // ---------- Ejercicios del proyecto (no comunes) ----------
  katana: f(
    SL('overhead-cable-triceps-extension-upper-position'),
    [
      'Es la extensión sobre la cabeza a una mano: de espaldas a la polea, la manija detrás de la cabeza y el codo arriba.',
      'Lleva el codo un poco hacia afuera, en la línea natural del omóplato; a la mayoría le resulta más cómodo que al frente.',
      'Estira el codo hasta extender el brazo y vuelve despacio hasta el estiramiento; el brazo queda quieto.',
    ],
    'Mover el hombro o arquear la espalda para terminar la repetición.',
    [
      'It is a one-arm overhead extension: back to the pulley, handle behind your head, elbow up.',
      'Let the elbow drift slightly out, in line with your shoulder blade; most people find it easier than straight ahead.',
      'Straighten the elbow fully and return slowly into the stretch; the upper arm stays still.',
    ],
    'Moving the shoulder or arching your back to finish the rep.',
  ),
  kelso: f(
    { name: 'BOXROX', url: 'https://www.boxrox.com/kelso-shrugs-vs-regular-shrugs-which-builds-a-thicker-upper-back/' },
    [
      'Sirve cualquier máquina de remo con apoyo de pecho, o un banco a 30-45° con mancuernas; el pecho no se despega.',
      'Con los brazos estirados o un poco flexionados y fijos, junta las escápulas hacia la columna.',
      'Aprieta un segundo arriba y deja que se separen despacio hasta el estiramiento.',
    ],
    'Doblar los codos: deja de ser un encogimiento y se vuelve un remo.',
    [
      'Any chest-supported row machine works, or a 30–45° bench with dumbbells; keep your chest on the pad.',
      'With arms straight or in a slight fixed bend, pull your shoulder blades back toward your spine.',
      'Squeeze for a second at the top and let them spread slowly into the stretch.',
    ],
    'Bending the elbows: it stops being a shrug and turns into a row.',
  ),
  pullover: f(
    { name: 'Legion Athletics', url: 'https://legionathletics.com/cable-pullover' },
    [
      'Pon una manija en la polea alta, da un paso atrás e inclínate a unos 45° con el brazo casi estirado sobre la cabeza.',
      'Con el codo un poco flexionado y fijo, lleva la manija en arco hasta el muslo y aprieta el dorsal medio segundo.',
      'Vuelve controlado hasta el estiramiento; termina un lado y cambia.',
    ],
    'Cambiar el ángulo del codo en cada repetición o dejar que la manija suba sin control.',
    [
      'Attach a handle to the high pulley, step back and lean to about 45° with your arm nearly straight overhead.',
      'With a slight, fixed elbow bend, sweep the handle in an arc to your thigh and squeeze the lat for half a second.',
      'Return under control into the stretch; finish one side, then switch.',
    ],
    'Changing the elbow angle from rep to rep, or letting the handle fly back up.',
  ),
  grahammer: f(
    { name: 'Coach', url: 'https://www.coachweb.com/abs-exercises/8469/garhammer-raise' },
    [
      'Acuéstate en el banco agarrándolo detrás de la cabeza, con la cadera y las rodillas dobladas a 90°.',
      'Lleva las rodillas hacia el pecho enrollando la pelvis, tan alto como puedas.',
      'Baja despacio solo hasta los 90°: las piernas nunca se estiran, así el abdomen no descansa.',
    ],
    'Balancear las piernas o estirarlas entre repeticiones.',
    [
      'Lie on the bench gripping it behind your head, hips and knees bent to 90°.',
      'Draw your knees toward your chest by curling the pelvis up, as high as you can.',
      'Lower slowly only back to 90°: the legs never straighten, so the abs never rest.',
    ],
    'Swinging the legs or straightening them between reps.',
  ),
  fhlCalf: f(
    { name: 'HybridAthlete', url: 'https://hybridathlete.eu/fhl-calf-raises/' },
    [
      'Apoya las manos en la pared y lleva los pies atrás hasta que los talones apenas se levanten, con las rodillas estiradas.',
      'Sube empujando con la parte delantera del pie, con la presión en el dedo gordo, y haz una pausa arriba.',
      'Baja controlado. Para cargarla, hazla en la V-squat (hack): hombros bajo los cojines y pies atrás en la plataforma.',
    ],
    'Doblar las rodillas o dejar que el peso se vaya a los dedos pequeños.',
    [
      'Hands on the wall, walk your feet back until your heels just lift, knees straight.',
      'Rise by pushing through the ball of the foot, pressure on the big toe, and pause at the top.',
      'Lower under control. To load it, use the V-squat (hack): shoulders under the pads, feet back on the platform.',
    ],
    'Bending the knees or letting the weight roll onto the small toes.',
  ),

  // ---------- Resto del catálogo (27 dic 2026): variantes de máquina, polea y agarre ----------
  // Cada una sale de la página de StrengthLog de su ejercicio o del ejercicio base, adaptada a la variante.

  // Jalones
  frontPulldown: f(
    SL('machine-lat-pulldown'),
    [
      'Ajusta el cojín para que sujete bien los muslos y siéntate con el pecho arriba, mirando las manijas.',
      'Agarra las manijas por encima, un poco más abiertas que los hombros, y tira hacia el pecho guiando con los codos.',
      'Junta las escápulas abajo, exhala y deja que suban despacio hasta estirar los brazos.',
    ],
    'Despegarte del asiento o echarte atrás para mover más peso.',
    [
      'Set the knee pad snug on your thighs and sit chest up, eyes on the handles.',
      'Take an overhand grip a bit wider than your shoulders and pull toward your chest, leading with the elbows.',
      'Squeeze your shoulder blades at the bottom, exhale, and let the handles rise slowly to straight arms.',
    ],
    'Lifting off the seat or leaning back to move more weight.',
  ),
  lateralWidePulldown: f(
    SL('machine-lat-pulldown'),
    [
      'Ajusta el cojín sobre los muslos y agarra la barra curva cerca de los extremos, bien abierta.',
      'Tira hacia la parte alta del pecho llevando los codos hacia abajo y afuera, con el pecho arriba.',
      'Sube controlado hasta estirar los brazos y sentir el estiramiento del dorsal.',
    ],
    'Encoger los hombros y tirar solo con los brazos, con medio recorrido.',
    [
      'Set the pad over your thighs and grip the curved bar near the ends, wide.',
      'Pull to your upper chest, driving the elbows down and out with your chest up.',
      'Return under control to straight arms and a full lat stretch.',
    ],
    'Shrugging and pulling with the arms alone through half the range.',
  ),
  jalonVbar: f(
    SL('neutral-close-grip-lat-pulldown'),
    [
      'Pon la manija en V en la polea alta; muslos bajo el soporte, pecho arriba y mirada a la manija.',
      'Inhala y tira de la manija hasta debajo del mentón o la parte alta del pecho, con los codos pegados.',
      'Exhala y sube despacio hasta estirar los brazos por completo.',
    ],
    'Echarte muy atrás, lo que lo convierte en un remo, o soltar la subida de golpe.',
    [
      'Attach a V-handle to the high pulley; thighs under the pad, chest up, eyes on the handle.',
      'Inhale and pull the handle to below your chin or upper chest, elbows close to your body.',
      'Exhale and let it rise slowly until your arms are fully straight.',
    ],
    'Leaning far back, which turns it into a row, or letting the weight snap up.',
  ),
  pulldownDobleC: f(
    SL('lat-pulldown-with-neutral-grip'),
    [
      'Engancha dos manijas en C a la misma polea y agárralas con las palmas enfrentadas, muslos bajo el soporte.',
      'Tira hacia la parte alta del pecho llevando los codos a los costados y separando un poco las manijas.',
      'Sube controlado hasta estirar los brazos, sin perder el pecho arriba.',
    ],
    'Cortar la subida antes de estirar los brazos y perder el estiramiento.',
    [
      'Clip two C-handles to the same pulley and hold them palms facing; thighs under the pad.',
      'Pull to your upper chest, elbows to your sides, letting the handles drift slightly apart.',
      'Return under control to straight arms, keeping your chest up.',
    ],
    'Stopping short of straight arms and losing the stretch.',
  ),
  neutralWidePulldown: f(
    SL('lat-pulldown-with-neutral-grip'),
    [
      'Agarra los extremos neutros de la barra (palmas enfrentadas), con los muslos bajo el soporte y el pecho arriba.',
      'Inhala y tira hasta debajo del mentón o la parte alta del pecho, llevando los codos hacia las costillas.',
      'Exhala y sube controlado hasta estirar los brazos.',
    ],
    'Subir sin control y dejar que la pila de pesas te tire de los hombros.',
    [
      'Hold the bar’s wide neutral grips (palms facing), thighs under the pad, chest up.',
      'Inhale and pull to below your chin or upper chest, elbows toward your ribs.',
      'Exhale and return under control to straight arms.',
    ],
    'Letting the stack yank your shoulders up on the way back.',
  ),
  oneArmPulldown: f(
    SL('one-handed-lat-pulldown'),
    [
      'Siéntate con los muslos bajo el soporte, una manija en una mano y el pecho arriba.',
      'Inhala y lleva la manija hacia el costado, con el codo bajando hacia la cadera.',
      'Exhala y sube despacio hasta estirar el brazo; deja que el hombro suba al final para estirar el dorsal.',
    ],
    'Girar o inclinar el torso para ayudarte.',
    [
      'Sit with your thighs under the pad, one handle in one hand, chest up.',
      'Inhale and draw the handle down to your side, elbow toward your hip.',
      'Exhale and let it rise slowly to a straight arm; let the shoulder lift at the end to stretch the lat.',
    ],
    'Twisting or leaning your torso to help.',
  ),
  leverLateralPulldown: f(
    SL('machine-lat-pulldown'),
    [
      'Ajusta el asiento para que el cojín sujete los muslos y agarra las manijas un poco más abiertas que los hombros.',
      'Tira hacia el pecho llevando los codos abajo y junta las escápulas al final.',
      'Si los brazos de la máquina son independientes, tira con los dos a la vez; sube despacio hasta estirar.',
    ],
    'Despegarte del asiento o dejar que un lado se adelante.',
    [
      'Set the seat so the pad holds your thighs; grip the handles a bit wider than your shoulders.',
      'Pull toward your chest, elbows down, and squeeze your shoulder blades at the bottom.',
      'If the arms move independently, pull both together; return slowly to straight arms.',
    ],
    'Lifting off the seat or letting one side lead.',
  ),

  // Remos
  pronatedRow: f(
    SL('seated-machine-row'),
    [
      'Ajusta el asiento y el cojín para que las manijas queden a la altura del pecho, con el pecho apoyado.',
      'Agarra las manijas con las palmas hacia abajo y tira con los codos abiertos, a unos 45-60° del torso.',
      'Junta las escápulas al final y vuelve despacio hasta estirar los brazos.',
    ],
    'Despegar el pecho del cojín para ayudarte con el cuerpo.',
    [
      'Set the seat and pad so the handles sit at chest height, chest on the pad.',
      'Take the handles palms down and pull with your elbows flared about 45–60° from your torso.',
      'Squeeze your shoulder blades at the end and return slowly to straight arms.',
    ],
    'Peeling your chest off the pad to help with your body.',
  ),
  oneArmLowRow: f(
    SL('seated-machine-row'),
    [
      'Ajusta el asiento, apoya el pecho en el cojín y agarra una manija; la otra mano se apoya en la máquina.',
      'Tira con el codo un poco abierto hacia atrás, sin girar el torso, y junta la escápula de ese lado.',
      'Vuelve hasta estirar el brazo y deja que la escápula se abra al final.',
    ],
    'Rotar el tronco para mover más peso.',
    [
      'Set the seat, chest on the pad, and take one handle; brace the other hand on the machine.',
      'Row back with the elbow slightly flared, without twisting, squeezing that shoulder blade.',
      'Return to a straight arm and let the shoulder blade spread at the end.',
    ],
    'Rotating your torso to move more weight.',
  ),
  remoMancuernas: f(
    SL('chest-supported-dumbbell-row'),
    [
      'Pon el banco a 30-45° y acuéstate boca abajo, con el pecho apoyado y una mancuerna en cada mano.',
      'Rema con los codos abiertos, a unos 45° del torso, hasta que los brazos queden a la altura del cuerpo.',
      'Junta las escápulas arriba y baja controlado hasta estirar los brazos.',
    ],
    'Levantar el pecho del banco o encoger los hombros al subir.',
    [
      'Set a bench at 30–45° and lie face down, chest supported, a dumbbell in each hand.',
      'Row with your elbows flared about 45° until your upper arms are in line with your torso.',
      'Squeeze your shoulder blades at the top and lower under control to straight arms.',
    ],
    'Lifting your chest off the bench or shrugging as you pull.',
  ),
  remoDoubleD: f(
    SL('cable-wide-grip-seated-row'),
    [
      'Engancha dos manijas en D separadas en la polea baja y siéntate con las rodillas un poco flexionadas y el torso erguido.',
      'Tira con los codos abiertos hacia la parte baja del pecho y junta las escápulas.',
      'Vuelve controlado hasta estirar los brazos, sin redondear la espalda.',
    ],
    'Echar el torso atrás en cada repetición para mover el peso.',
    [
      'Clip two D-handles wide on the low pulley; sit with your knees slightly bent and torso upright.',
      'Pull with your elbows flared toward your lower chest and squeeze your shoulder blades.',
      'Return under control to straight arms without rounding your back.',
    ],
    'Rocking your torso back on every rep to move the weight.',
  ),
  lowRow: f(
    SL('seated-machine-row'),
    [
      'Ajusta el asiento y el apoyo del pecho para que las manijas queden a la altura del abdomen.',
      'Tira hacia la cadera con los codos pegados al cuerpo, sintiendo el dorsal.',
      'Vuelve despacio hasta estirar los brazos y deja que los hombros se adelanten un poco.',
    ],
    'Despegar el pecho del apoyo o tirar con impulso.',
    [
      'Set the seat and chest pad so the handles line up with your belly.',
      'Pull toward your hips with your elbows close to your body, feeling the lats.',
      'Return slowly to straight arms, letting your shoulders reach forward a little.',
    ],
    'Coming off the chest pad or yanking the weight.',
  ),

  // Pecho
  smithIncline: f(
    SL('smith-machine-incline-bench-press'),
    [
      'Pon el banco inclinado bajo la barra de modo que baje a la parte alta del pecho, no al cuello.',
      'Junta las escápulas abajo, pecho arriba y agarre un poco más abierto que los hombros; aguanta el aire y destraba.',
      'Baja controlado hasta tocar la parte alta del pecho y empuja exhalando: la barra va en línea recta.',
    ],
    'Colocar mal el banco, de modo que la barra caiga en el cuello o en la mitad del pecho.',
    [
      'Place the incline bench so the bar comes down to your upper chest, not your neck.',
      'Pull your shoulder blades down, chest up, grip a bit wider than your shoulders; hold your breath and unrack.',
      'Lower under control to your upper chest and press as you exhale: the bar travels in a straight line.',
    ],
    'Setting the bench so the bar lands on your neck or mid-chest.',
  ),
  inclineChestPress: f(
    SL('machine-chest-press'),
    [
      'Ajusta el asiento para que las manijas queden a la altura de la parte alta del pecho.',
      'Con la espalda apoyada y las escápulas juntas, empuja hacia arriba y al frente sin golpear los codos.',
      'Vuelve controlado hasta sentir el estiramiento del pecho.',
    ],
    'Dejar el asiento muy bajo: las manijas quedan sobre la cabeza y se vuelve un press de hombro.',
    [
      'Set the seat so the handles line up with your upper chest.',
      'Back on the pad and shoulder blades together, press up and forward without slamming the elbows.',
      'Return under control until you feel the chest stretch.',
    ],
    'Seat too low, so the handles end up overhead and it becomes a shoulder press.',
  ),
  declinePress: f(
    SL('machine-chest-press'),
    [
      'Ajusta el asiento para que las manijas queden a la altura de la parte baja del pecho.',
      'Con la espalda pegada y las escápulas juntas, empuja hacia abajo y al frente hasta casi estirar los brazos.',
      'Vuelve despacio hasta sentir el pecho estirado, sin que los hombros se adelanten.',
    ],
    'Despegar la espalda del respaldo o bloquear los codos de golpe.',
    [
      'Set the seat so the handles line up with your lower chest.',
      'Back on the pad and shoulder blades together, press down and forward to nearly straight arms.',
      'Return slowly into a chest stretch without letting your shoulders roll forward.',
    ],
    'Lifting your back off the pad or snapping the elbows straight.',
  ),
  seatedDip: f(
    SL('bar-dip'),
    [
      'Siéntate con la espalda apoyada y agarra las manijas de los lados, con los hombros abajo.',
      'Empuja hacia abajo hasta estirar los brazos, con el pecho arriba y los codos algo abiertos para cargar el pecho.',
      'Sube controlado hasta que los codos queden a unos 90°, sin que los hombros se vayan hacia las orejas.',
    ],
    'Encoger los hombros, o subir más allá de 90° con mucho peso.',
    [
      'Sit with your back on the pad and grip the side handles, shoulders down.',
      'Press down to straight arms, chest up and elbows slightly flared to load the chest.',
      'Come up under control until your elbows reach about 90°, without shrugging.',
    ],
    'Shrugging, or coming up past 90° with heavy weight.',
  ),
  landmine: f(
    SL('one-arm-landmine-press'),
    [
      'De pie, pies al ancho de los hombros y abdomen firme; el extremo de la barra en una mano, apoyado en el hombro.',
      'Empuja hacia arriba y al frente hasta estirar el codo.',
      'Baja despacio de vuelta al hombro; termina las repeticiones y cambia de lado.',
    ],
    'Arquear la espalda baja o girar el torso para empujar.',
    [
      'Stand feet shoulder-width, core braced, the end of the bar in one hand resting on that shoulder.',
      'Press up and forward until the elbow is straight.',
      'Lower slowly back to the shoulder; finish your reps, then switch sides.',
    ],
    'Arching your lower back or twisting to press.',
  ),
  inclineFly: f(
    SL('dumbbell-chest-fly'),
    [
      'Pon el banco a 30-45° y sostén las mancuernas sobre el pecho, con los codos un poco flexionados.',
      'Abre los brazos en arco, con los codos fijos, hasta sentir el estiramiento de la parte alta del pecho.',
      'Vuelve por el mismo arco y junta las mancuernas sobre el pecho.',
    ],
    'Doblar los codos al bajar, lo que lo convierte en un press.',
    [
      'Set the bench at 30–45° and hold the dumbbells over your chest, elbows slightly bent.',
      'Open your arms in an arc, elbows fixed, until you feel the upper chest stretch.',
      'Return along the same arc and bring the dumbbells together over your chest.',
    ],
    'Bending the elbows as you lower, which turns it into a press.',
  ),
  cableLowFly: f(
    SL('cable-chest-workout'),
    [
      'Pon las poleas abajo, agarra una manija en cada mano y da un paso al frente, con los codos un poco flexionados.',
      'Sube las manos en arco hacia arriba y al centro, hasta la altura del pecho alto o de los ojos.',
      'Aprieta un segundo y baja controlado por el mismo arco.',
    ],
    'Encoger los hombros y convertirlo en una elevación frontal.',
    [
      'Set both pulleys low, take a handle in each hand and step forward, elbows slightly bent.',
      'Sweep your hands up and in along an arc to upper-chest or eye level.',
      'Squeeze for a second and lower under control along the same arc.',
    ],
    'Shrugging and turning it into a front raise.',
  ),

  // Hombro
  lateralPolea: f(
    SL('cable-lateral-raise'),
    [
      'Párate de lado a la polea baja, agárrate de la máquina con la mano cercana y deja que el cuerpo se incline lejos de ella.',
      'Con la manija en la otra mano y el codo un poco flexionado, sube el brazo hacia el lado hasta la horizontal.',
      'Baja controlado sin perder la inclinación: da más tensión abajo, donde el músculo está estirado.',
    ],
    'Encoger el hombro o balancear el cuerpo para subir.',
    [
      'Stand side-on to the low pulley, hold the machine with your near hand and lean your body away.',
      'Handle in the other hand, elbow slightly bent, raise your arm out to the side to horizontal.',
      'Lower under control without losing the lean: it adds tension at the bottom, where the muscle is stretched.',
    ],
    'Shrugging or swinging your body to lift.',
  ),
  lateralPoleaUna: f(
    SL('cable-lateral-raise'),
    [
      'Toma la manija de la polea baja con la mano más lejana, de lado y cerca de la máquina: el cable pasa por delante del cuerpo.',
      'Sube el brazo hacia el lado guiando con el codo, un poco flexionado, hasta la altura del hombro.',
      'Baja despacio y termina las repeticiones antes de cambiar de lado.',
    ],
    'Subir más allá del hombro encogiendo el trapecio.',
    [
      'Hold the low-pulley handle in your far hand, standing side-on and close: the cable runs in front of your body.',
      'Raise your arm out to the side, leading with a slightly bent elbow, to shoulder height.',
      'Lower slowly and finish your reps before switching sides.',
    ],
    'Going above shoulder height by shrugging the traps.',
  ),
  reverseFlyPolea: f(
    SL('reverse-cable-fly'),
    [
      'Pon manijas en las poleas altas y agárralas cruzadas: la mano izquierda toma la de la derecha, y al revés.',
      'De pie al centro, pecho arriba y abdomen firme, abre los brazos hacia atrás con los codos un poco flexionados.',
      'Llévalos hasta que queden en línea con el cuerpo y vuelve controlado; mejor poco peso y despacio.',
    ],
    'Balancearte o usar impulso: el trabajo pasa a la espalda baja y deja de ser del hombro posterior.',
    [
      'Set handles on the high pulleys and grab them crossed: left hand takes the right handle, and vice versa.',
      'Stand centered, chest up, core braced, and open your arms back with your elbows slightly bent.',
      'Bring them in line with your body and return under control; go light and slow.',
    ],
    'Swinging or using momentum, which shifts work from the rear delts to your lower back.',
  ),
  cableFrontRaise: f(
    SL('cable-front-raise'),
    [
      'Pon una manija, cuerda o barra en la polea baja, agárrala con las palmas abajo y párate de espaldas a la máquina.',
      'Con los codos un poco flexionados y la espalda neutra, sube al frente hasta la altura del hombro sin balancearte.',
      'Baja controlado; usa menos peso del que crees.',
    ],
    'Elegir mucho peso y subir con impulso del cuerpo.',
    [
      'Attach a handle, rope or bar to the low pulley, grip palms down, and stand with your back to the machine.',
      'Elbows slightly bent and spine neutral, raise forward to shoulder height without swinging.',
      'Lower under control; use less weight than you think.',
    ],
    'Going too heavy and swinging your body up.',
  ),

  // Brazos
  pushdownVbar: f(
    SL('tricep-pushdown-with-bar'),
    [
      'De frente a la polea alta, agarra la manija en V con los codos pegados a los costados.',
      'Empuja hacia abajo hasta estirar los codos por completo: solo se mueve el antebrazo.',
      'Sube controlado hasta unos 90° sin que los codos se despeguen.',
    ],
    'Inclinarte sobre la manija para empujar con el peso del cuerpo.',
    [
      'Face the high pulley and grip the V-handle with your elbows at your sides.',
      'Push down until your elbows are fully straight: only the forearm moves.',
      'Return under control to about 90° without the elbows drifting.',
    ],
    'Leaning over the handle to push with your bodyweight.',
  ),
  overhandDip: f(
    SL('bar-dip'),
    [
      'Siéntate en la máquina con la espalda apoyada y toma las manijas con agarre cerrado y las palmas abajo.',
      'Empuja hacia abajo hasta estirar los brazos, con los codos pegados al cuerpo y el torso erguido.',
      'Sube controlado hasta unos 90° de codo, sin encoger los hombros.',
    ],
    'Abrir los codos hacia afuera, lo que pasa trabajo al pecho y carga el hombro.',
    [
      'Sit in the machine with your back on the pad and take the handles in a close, overhand grip.',
      'Press down to straight arms, elbows tight to your body and torso upright.',
      'Come up under control to about 90° at the elbow, without shrugging.',
    ],
    'Flaring the elbows, which shifts work to the chest and loads the shoulder.',
  ),
  cableKickback: f(
    SL('long-head-triceps-exercises'),
    [
      'Con la manija de la polea baja en una mano, inclínate desde la cadera hasta que la espalda quede casi paralela al piso.',
      'Pega el brazo al costado con el codo a 90° y estíralo llevando la mano atrás: solo se mueve el antebrazo.',
      'Aprieta el tríceps arriba y vuelve controlado; la polea mantiene la tensión en todo el recorrido.',
    ],
    'Mover o balancear el brazo en lugar de estirar solo el codo.',
    [
      'Low-pulley handle in one hand, hinge at the hips until your back is nearly parallel to the floor.',
      'Pin your upper arm to your side, elbow at 90°, and straighten it by moving your hand back: only the forearm moves.',
      'Squeeze the triceps at the top and return under control; the cable keeps tension through the whole range.',
    ],
    'Swinging the upper arm instead of straightening only the elbow.',
  ),
  bayesian: f(
    SL('bayesian-curl'),
    [
      'De espaldas a la polea baja, da un paso al frente para tensar el cable e inclina un poco el torso.',
      'Empieza con el brazo estirado detrás del cuerpo y el codo cerca del costado.',
      'Dobla el codo llevando la manija adelante y arriba, aprieta y baja despacio hasta el estiramiento.',
    ],
    'Llevar el codo adelante al subir, lo que quita el estiramiento que hace distinto a este curl.',
    [
      'Face away from the low pulley, step forward to tension the cable and lean your torso slightly.',
      'Start with the arm straight behind your body and the elbow close to your side.',
      'Bend the elbow to bring the handle forward and up, squeeze, and lower slowly into the stretch.',
    ],
    'Letting the elbow drift forward, which loses the stretch that makes this curl different.',
  ),
  crossHammer: f(
    SL('hammer-curl'),
    [
      'De pie, con una mancuerna en cada mano y las palmas mirando hacia el cuerpo.',
      'Sube una mancuerna cruzando por delante del cuerpo hacia el hombro contrario, con el codo pegado al costado.',
      'Baja controlado y alterna los brazos.',
    ],
    'Balancear el torso o despegar el codo para subir más peso.',
    [
      'Stand with a dumbbell in each hand, palms facing your body.',
      'Curl one dumbbell across your body toward the opposite shoulder, elbow pinned to your side.',
      'Lower under control and alternate arms.',
    ],
    'Swinging your torso or lifting the elbow to move more weight.',
  ),
  leverPreacher: f(
    SL('machine-bicep-curl'),
    [
      'Ajusta el asiento para que la parte de atrás de los brazos quede en el cojín y los codos, alineados con el eje de la máquina.',
      'Agarra con las palmas arriba, al ancho de los hombros, y sube tan alto como puedas a ritmo controlado.',
      'Baja hasta que las pesas casi toquen la pila, sin soltar la tensión.',
    ],
    'Dejar los codos fuera del eje de la máquina, lo que carga mal el codo.',
    [
      'Set the seat so the backs of your arms rest on the pad and your elbows line up with the machine’s pivot.',
      'Grip palms up at shoulder width and curl as high as you can at a controlled pace.',
      'Lower until the plates nearly touch the stack, without letting go of the tension.',
    ],
    'Leaving your elbows off the pivot, which loads the elbow poorly.',
  ),
  cableHammer: f(
    SL('cable-curl-with-rope'),
    [
      'Pon la cuerda en la polea baja, agárrala con las palmas enfrentadas y da un paso atrás.',
      'Sube la cuerda doblando los codos, con los brazos quietos o un poco adelante.',
      'Baja controlado; el agarre neutro lleva más trabajo al braquial y al braquiorradial.',
    ],
    'Dejar que los codos se vayan hacia atrás durante la subida.',
    [
      'Attach a rope to the low pulley, grip it palms facing, and step back.',
      'Curl the rope up by bending the elbows, upper arms still or slightly forward.',
      'Lower under control; the neutral grip shifts more work to the brachialis and brachioradialis.',
    ],
    'Letting the elbows travel back as you curl.',
  ),
  curlInverso: f(
    SL('reverse-barbell-curl'),
    [
      'Pon la barra recta en la polea baja y agárrala con las palmas abajo, al ancho de los hombros.',
      'Sube doblando los codos, con los brazos a los costados y las muñecas rectas.',
      'Baja controlado; la polea mantiene la tensión arriba, donde la barra libre se descarga.',
    ],
    'Dejar que las muñecas se doblen hacia abajo o que los codos se vayan atrás.',
    [
      'Attach a straight bar to the low pulley and grip it palms down, shoulder-width.',
      'Curl by bending the elbows, upper arms at your sides and wrists straight.',
      'Lower under control; the cable keeps tension at the top, where a free bar unloads.',
    ],
    'Letting the wrists bend down or the elbows drift back.',
  ),

  // Antebrazo
  wristCurl: f(
    SL('barbell-wrist-curl'),
    [
      'Pon la barra en la polea baja, agárrala con las palmas arriba y párate con los brazos pegados al cuerpo.',
      'Deja que la barra baje hacia los dedos y luego cierra la mano y dobla las muñecas hacia arriba.',
      'Baja controlado: solo se mueven las muñecas.',
    ],
    'Ayudarte doblando los codos o moviendo los brazos.',
    [
      'Attach the bar to the low pulley, grip palms up, and stand with your arms against your body.',
      'Let the bar roll toward your fingers, then close your hands and curl your wrists up.',
      'Lower under control: only the wrists move.',
    ],
    'Helping with your elbows or arms.',
  ),
  cableReverseWrist: f(
    SL('barbell-wrist-extension'),
    [
      'Pon la barra en la polea baja, agárrala con las palmas abajo y apoya los antebrazos en los muslos o en un banco.',
      'Baja las manos hacia el piso y luego extiende las muñecas hacia arriba.',
      'Controla la bajada: el recorrido es corto y el peso, liviano.',
    ],
    'Levantar los antebrazos del apoyo para mover más peso.',
    [
      'Attach the bar to the low pulley, grip palms down, and rest your forearms on your thighs or a bench.',
      'Lower your hands toward the floor, then extend your wrists up.',
      'Control the lowering: the range is short and the weight is light.',
    ],
    'Lifting your forearms off the support to move more weight.',
  ),
  kbSupinacion: f(
    SL('arm-wrestling-strength-training'),
    [
      'Antebrazo apoyado en el muslo o en un banco y codo a 90°: toma la kettlebell del asa como un martillo, con la bola arriba.',
      'Deja que gire despacio hacia adentro (palma abajo) y vuelve a la vertical girando hacia afuera, hacia la palma arriba.',
      'Cuanto más lejos de la mano quede la bola, más difícil; haz una pausa y no dejes que el peso te gire de golpe.',
    ],
    'Mover el hombro o el codo en lugar de girar solo el antebrazo.',
    [
      'Forearm on your thigh or a bench, elbow at 90°: hold the kettlebell by the handle like a hammer, bell up.',
      'Let it rotate slowly inward (palm down), then rotate outward, toward palm up, to bring it back to vertical.',
      'The farther the bell sits from your hand, the harder it gets; pause, and don’t let the weight spin your wrist.',
    ],
    'Moving the shoulder or elbow instead of turning only the forearm.',
  ),
  kbPronacion: f(
    SL('arm-wrestling-strength-training'),
    [
      'Antebrazo apoyado en el muslo o en un banco y codo a 90°: toma la kettlebell del asa como un martillo, con la bola arriba.',
      'Deja que gire despacio hacia afuera (palma arriba) y vuelve a la vertical girando hacia adentro, hacia la palma abajo.',
      'Empieza liviano y con la mano cerca de la bola; agárrala más lejos para hacerlo más difícil.',
    ],
    'Dejar que el peso te gire la muñeca de golpe al bajar.',
    [
      'Forearm on your thigh or a bench, elbow at 90°: hold the kettlebell by the handle like a hammer, bell up.',
      'Let it rotate slowly outward (palm up), then rotate inward, toward palm down, to bring it back to vertical.',
      'Start light with your hand close to the bell; grip farther from it to make it harder.',
    ],
    'Letting the weight spin your wrist on the way down.',
  ),
  wristRoller: f(
    SL('wrist-roller'),
    [
      'De pie, pies al ancho de los hombros, sujeta el rodillo con las dos manos y los brazos estirados al frente.',
      'Gira el rodillo con las muñecas, una mano tras otra, para enrollar la cuerda y subir el peso.',
      'Desenróllala despacio para bajarlo: la bajada también cuenta.',
    ],
    'Bajar los brazos, ayudarte con los hombros o soltar el peso de golpe.',
    [
      'Stand feet shoulder-width, holding the roller with both hands, arms straight out in front.',
      'Turn the roller with your wrists, one hand after the other, to wind the cord and lift the weight.',
      'Unwind slowly to lower it: the lowering counts too.',
    ],
    'Dropping your arms, helping with your shoulders, or letting the weight fall.',
  ),

  // Pierna
  powerSquat: f(
    SL('hack-squat-machine'),
    [
      'Ajusta los cojines a la altura de los hombros y pon los pies en la plataforma, al ancho de los hombros.',
      'Quita el seguro, mantén el pecho arriba y la mirada fija, y baja tan profundo como mantengas buena técnica.',
      'Sube empujando con todo el pie; los pies más adelante cargan más el glúteo, más atrás el cuádriceps.',
    ],
    'Despegar los talones o redondear la espalda baja al fondo.',
    [
      'Set the pads at shoulder height and place your feet shoulder-width on the platform.',
      'Release the lock, keep your chest up and your gaze fixed, and squat as deep as good form allows.',
      'Drive up through your whole foot; feet farther forward load the glutes more, farther back the quads.',
    ],
    'Heels lifting or your lower back rounding at the bottom.',
  ),
  prensaHSR: f(
    SL('leg-press'),
    [
      'Prepárate como en la prensa: asiento ajustado, seguros puestos y pies al ancho de los hombros en el centro.',
      'Tempo fijo: 3 s bajando y 3 s subiendo, sin rebote abajo ni bloqueo arriba.',
      'Es carga pesada y lenta (HSR, Kongsgaard 2009) para el tendón rotuliano: pesada, pero sin llegar al fallo.',
    ],
    'Acelerar o rebotar: lo que adapta el tendón es la tensión lenta y pesada, no el bombeo.',
    [
      'Set up as for the leg press: seat adjusted, safeties on, feet shoulder-width mid-platform.',
      'Fixed tempo: 3 s down and 3 s up, no bounce at the bottom and no lockout at the top.',
      'It’s heavy slow resistance (HSR, Kongsgaard 2009) for the patellar tendon: heavy, but short of failure.',
    ],
    'Speeding up or bouncing: slow, heavy tension is what adapts the tendon, not the pump.',
  ),
  prensaHorizontal: f(
    SL('leg-press'),
    [
      'Ajusta el respaldo para que las rodillas empiecen a unos 90° y apoya los pies al ancho de los hombros en el centro.',
      'Empuja con los talones hasta casi estirar las piernas, sin bloquear las rodillas.',
      'Vuelve controlado sin que la cadera se despegue del asiento ni las rodillas se vayan hacia adentro.',
    ],
    'Bloquear las rodillas al final o despegar la espalda baja.',
    [
      'Set the backrest so your knees start around 90° and place your feet shoulder-width mid-platform.',
      'Push through your heels to nearly straight legs, without locking the knees.',
      'Return under control without your hips lifting or your knees caving in.',
    ],
    'Locking the knees at the end or lifting your lower back.',
  ),
  prensaAbierta: f(
    SL('leg-press'),
    [
      'Apoya los pies más abiertos que los hombros, algo altos en la plataforma y con las puntas hacia afuera.',
      'Baja con las rodillas en la línea de los pies, tan profundo como mantengas la cadera apoyada.',
      'Empuja con los talones; la postura abierta da más trabajo a los aductores y al glúteo.',
    ],
    'Dejar que las rodillas se cierren hacia adentro al subir.',
    [
      'Place your feet wider than your shoulders, a little high on the platform, toes turned out.',
      'Lower with your knees tracking your feet, as deep as you can keep your hips down.',
      'Push through your heels; the wide stance gives more work to the adductors and glutes.',
    ],
    'Letting your knees cave in on the way up.',
  ),
  rearLunge: f(
    SL('reverse-dumbbell-lunge'),
    [
      'De pie, con una mancuerna en cada mano y los pies al ancho de las caderas.',
      'Da un paso largo atrás y baja hasta que la rodilla de atrás casi toque el piso, con el torso erguido.',
      'Vuelve empujando con la pierna de adelante; también entrena el equilibrio y el control de la rodilla.',
    ],
    'Dar un paso corto o apoyar la rodilla de atrás de golpe.',
    [
      'Stand with a dumbbell in each hand, feet hip-width apart.',
      'Take a long step back and lower until the back knee nearly touches the floor, torso upright.',
      'Drive back up through the front leg; it also trains balance and knee control.',
    ],
    'Taking a short step or dropping the back knee onto the floor.',
  ),
  kbGoblet: f(
    SL('goblet-squat'),
    [
      'Sujeta la kettlebell por los cuernos frente al pecho, codos abajo; pies al ancho de los hombros y puntas un poco afuera.',
      'Inhala, aprieta el abdomen y baja entre las piernas con el pecho arriba y los codos por dentro de las rodillas.',
      'Sube empujando con todo el pie, sin que los talones se despeguen.',
    ],
    'Dejar que la kettlebell se separe del pecho y te tire hacia adelante.',
    [
      'Hold the kettlebell by the horns at your chest, elbows down; feet shoulder-width, toes slightly out.',
      'Inhale, brace, and sit down between your legs with your chest up, elbows inside your knees.',
      'Drive up through your whole foot without your heels lifting.',
    ],
    'Letting the kettlebell drift away from your chest and pull you forward.',
  ),
  dbSumoSquat: f(
    SL('sumo-squat'),
    [
      'Abre los pies bien anchos con las puntas un poco afuera y sujeta una mancuerna por un extremo, colgando entre las piernas.',
      'Con el pecho arriba y el abdomen firme, baja recto entre las piernas tan profundo como te deje la movilidad.',
      'Sube empujando con todo el pie, con los talones en el piso y las rodillas en la línea de los pies.',
    ],
    'Dejar que las rodillas se cierren hacia adentro.',
    [
      'Take a wide stance, toes slightly out, holding one dumbbell by one end so it hangs between your legs.',
      'Chest up and core braced, lower straight down between your legs as deep as your mobility allows.',
      'Drive up through your whole foot, heels down and knees tracking your toes.',
    ],
    'Letting your knees cave in.',
  ),
  cossack: f(
    SL('cossack-squat'),
    [
      'Abre mucho los pies y mantén el torso erguido; sostener una pesa al pecho ayuda al equilibrio.',
      'Baja hacia un lado doblando esa rodilla, con la otra pierna estirada y la punta del pie hacia arriba.',
      'Vuelve empujando con el talón de la pierna doblada y alterna los lados.',
    ],
    'Levantar el talón de la pierna que se dobla o redondear la espalda abajo.',
    [
      'Take a very wide stance with your torso upright; holding a weight at your chest helps balance.',
      'Lower to one side by bending that knee, with the other leg straight and its toes pointing up.',
      'Push back through the heel of the bent leg and alternate sides.',
    ],
    'Lifting the heel of the bending leg or rounding your back at the bottom.',
  ),

  // Cadera y cadena posterior
  smithHipThrust: f(
    SL('smith-machine-hip-thrust'),
    [
      'Siéntate bajo la barra con la espalda en un banco, a la altura de las escápulas, y la barra acolchada sobre la cadera.',
      'Destraba, aprieta el abdomen y empuja con los talones hasta que hombros, cadera y rodillas queden en línea.',
      'Con los pies a ancho de caderas, haz una pausa arriba y baja controlado.',
    ],
    'Arquear la espalda baja arriba en lugar de extender la cadera.',
    [
      'Sit under the bar with a bench behind you at shoulder-blade height, the bar over your hips (padded), feet hip-width.',
      'Unlock, brace, and drive through your heels until your shoulders, hips and knees form a line.',
      'Pause at the top and lower under control.',
    ],
    'Arching your lower back at the top instead of extending your hips.',
  ),
  puenteUnilateral: f(
    SL('one-legged-glute-bridge'),
    [
      'Acuéstate boca arriba con un pie apoyado y la otra pierna estirada; la mancuerna va sobre la cadera.',
      'Mete la pelvis (retroversión) y sube la cadera con el glúteo de la pierna doblada hasta quedar en línea.',
      'Aprieta arriba y baja controlado; ya es exigente sin peso.',
    ],
    'Dejar que la cadera se incline hacia el lado de la pierna estirada.',
    [
      'Lie on your back with one foot planted and the other leg straight; the dumbbell rests on your hips.',
      'Tuck your pelvis and drive your hips up with the bent-leg glute until your body forms a line.',
      'Squeeze at the top and lower under control; it’s demanding even without weight.',
    ],
    'Letting your hips tilt toward the straight-leg side.',
  ),
  aduccionPolea: f(
    SL('cable-machine-hip-adduction'),
    [
      'Pon una tobillera en la polea baja y párate de lado a la máquina con la pierna más cercana enganchada.',
      'Con abdomen y glúteos firmes y la otra pierna algo flexionada, cruza la pierna enganchada por delante de la otra.',
      'Vuelve despacio sin mover el torso; termina las repeticiones y cambia de pierna.',
    ],
    'Balancear el tronco para ayudarte: el movimiento sale de la cadera.',
    [
      'Fit an ankle strap on the low pulley and stand side-on to the machine with the near leg attached.',
      'Core and glutes tight, other leg slightly bent, sweep the attached leg inward in front of the other.',
      'Return slowly with your torso still; finish your reps and switch legs.',
    ],
    'Swinging your torso to help: the movement comes from the hip.',
  ),
  copenhague: f(
    SL('copenhagen-plank'),
    [
      'De lado, antebrazo en el piso bajo el hombro y la pierna de arriba sobre un banco (apoyar la rodilla es más fácil).',
      'Aprieta el abdomen y sube la cadera hasta que el cuerpo quede en línea; la pierna de abajo cuelga o roza el banco.',
      'Dinámico: baja la cadera controlado, haz una pausa y vuelve a subirla con el aductor de la pierna de arriba.',
    ],
    'Dejar que la cadera se vaya hacia atrás o que el torso gire.',
    [
      'Lie on your side, forearm on the floor under your shoulder, top leg on a bench (knee on the bench is easier).',
      'Brace and lift your hips until your body forms a line; the bottom leg hangs or lightly touches the bench.',
      'Dynamic: lower your hips under control, pause, and lift them again with the top-leg adductor.',
    ],
    'Letting your hips drift back or your torso rotate.',
  ),
  stiffLeg: f(
    SL('stiff-legged-deadlift'),
    [
      'Párate con la barra sobre la mitad del pie, los pies al ancho de los hombros y las rodillas apenas flexionadas.',
      'Agarra, aprieta el abdomen y sube con la barra pegada al cuerpo y la espalda recta.',
      'Baja controlado con las piernas casi rectas; si no llegas al piso con la espalda recta, sube la barra en bloques.',
    ],
    'Redondear la espalda para llegar más abajo.',
    [
      'Stand with the bar over mid-foot, feet shoulder-width, knees only slightly bent.',
      'Grip, brace, and stand up with the bar close to your body and your back straight.',
      'Lower under control with near-straight legs; if you can’t reach the floor with a straight back, raise the bar on blocks.',
    ],
    'Rounding your back to reach lower.',
  ),
  trapBarDl: f(
    SL('trap-bar-deadlift-with-low-handles'),
    [
      'Entra en la barra con las manijas en línea con la mitad del pie.',
      'Inhala, baja y agarra las manijas, aprieta el abdomen y sube con la espalda recta hasta quedar de pie.',
      'Baja controlado y respira; las manijas bajas dan más recorrido y piden más movilidad que las altas.',
    ],
    'Redondear la espalda o subir la cadera antes que el pecho.',
    [
      'Step into the bar with the handles in line with the middle of your feet.',
      'Inhale, reach down and grip, brace, and stand up with a straight back.',
      'Lower under control and breathe; low handles mean more range and more mobility demand than high ones.',
    ],
    'Rounding your back or letting your hips rise before your chest.',
  ),
  nordic: f(
    SL('nordic-hamstring-eccentric'),
    [
      'De rodillas, con la cadera estirada y los pies anclados bajo algo firme (una barra cargada o un compañero).',
      'Inclínate adelante estirando las rodillas, sin doblar la cadera, y frena la caída unos 2 s o más.',
      'Cuando el pecho llegue al piso, apóyate con las manos, empuja y vuelve a la posición inicial.',
    ],
    'Llevar la cadera hacia atrás durante la bajada.',
    [
      'Kneel with your hips extended and your feet anchored under something solid (a loaded bar or a partner).',
      'Lean forward by straightening your knees, hips locked, and brake the fall for about 2 s or more.',
      'When your chest reaches the floor, catch yourself with your hands, push off and reset.',
    ],
    'Letting your hips move back during the lean.',
  ),
  ghr: f(
    SL('glute-ham-raise'),
    [
      'Apoya las rodillas en el cojín con los pies asegurados bajo la placa, y las manos a los lados o cruzadas en el pecho.',
      'Baja despacio doblando las rodillas hasta quedar casi paralelo al piso, con el cuerpo recto de rodillas a cabeza.',
      'Sube con los isquios y los glúteos, con el abdomen firme.',
    ],
    'Doblarte por la cadera en lugar de mantener el cuerpo recto.',
    [
      'Kneel on the pad with your feet locked under the footplate, hands at your sides or crossed on your chest.',
      'Lower slowly by bending at the knees until you’re nearly parallel to the floor, body straight from knees to head.',
      'Pull back up with your hamstrings and glutes, core braced.',
    ],
    'Folding at the hips instead of keeping your body straight.',
  ),
  hipExt45: f(
    SL('back-extension'),
    [
      'Ajusta el cojín por debajo de la cadera, para doblarte desde ahí, y abre un poco los pies con las puntas afuera.',
      'Con la espalda alta un poco redondeada y el mentón hacia el pecho, baja doblando la cadera.',
      'Sube apretando los glúteos hasta que el cuerpo quede en línea, sin arquear la espalda baja.',
    ],
    'Pasar de la línea recta y arquear: ahí el trabajo pasa a la espalda baja.',
    [
      'Set the pad below your hips so you bend there, and turn your feet slightly out.',
      'Upper back slightly rounded and chin tucked, lower by bending at the hips.',
      'Rise by squeezing your glutes until your body forms a line, without arching your lower back.',
    ],
    'Going past straight and arching, which shifts the work to your lower back.',
  ),
  sumoDeadlift: f(
    SL('sumo-deadlift'),
    [
      'Párate cerca de la barra con los pies bien abiertos, la barra sobre la mitad del pie y las espinillas verticales de frente.',
      'Inhala, agarra la barra entre las piernas, aprieta el abdomen y aguanta el aire mientras subes con la espalda recta.',
      'Baja controlado y respira antes de la siguiente; prueba distintas posturas hasta dar con la tuya.',
    ],
    'Redondear la espalda: la columna va neutra todo el levantamiento.',
    [
      'Stand close to the bar in a wide stance, bar over mid-foot, shins vertical seen from the front.',
      'Inhale, grip the bar between your legs, brace, and hold your breath as you stand up with a straight back.',
      'Lower under control and breathe before the next rep; try different stances to find yours.',
    ],
    'Rounding your back: keep your spine neutral through the whole lift.',
  ),
  goodMorning: f(
    SL('good-morning'),
    [
      'Barra en la espalda alta y abdomen firme: sácala del rack y da dos pasos atrás, con los pies algo más abiertos que la cadera.',
      'Inhala y dobla la cadera llevando la cola atrás, con las rodillas apenas flexionadas y la espalda recta.',
      'Vuelve exhalando; mucha gente prefiere la postura ancha con la barra baja en la espalda.',
    ],
    'Redondear la espalda o dejar que la barra ruede hacia el cuello.',
    [
      'Set the bar on your upper back, brace, unrack it and take two steps back, feet a bit wider than your hips.',
      'Inhale and hinge at the hips, pushing your butt back, knees slightly bent and back straight.',
      'Return as you exhale; many people prefer a wide stance with the bar low on the back.',
    ],
    'Rounding your back or letting the bar roll toward your neck.',
  ),

  // Pantorrilla y tibial
  calfPress: f(
    SL('calf-raise-in-leg-press'),
    [
      'Siéntate con la parte delantera de los pies en el borde de la plataforma, los talones libres y las rodillas casi estiradas.',
      'Deja que la plataforma vuelva hacia ti, controlada, hasta sentir el estiramiento de la pantorrilla.',
      'Empuja con la punta de los pies tan lejos como puedas y aprieta un segundo.',
    ],
    'Doblar las rodillas para ayudarte o rebotar abajo.',
    [
      'Sit and put the balls of your feet on the platform edge, heels free and knees nearly straight.',
      'Let the platform come back toward you under control until you feel the calf stretch.',
      'Push through the balls of your feet as far as you can and squeeze for a second.',
    ],
    'Bending the knees to help or bouncing at the bottom.',
  ),
  calfHack: f(
    SL('standing-calf-raise'),
    [
      'En la hack, pon los hombros bajo los cojines y la parte delantera de los pies en el borde de la plataforma.',
      'Con las rodillas estiradas, sin bloquear, baja los talones controlado hasta el estiramiento.',
      'Sube tan alto como puedas y aprieta un segundo arriba.',
    ],
    'Rebotar abajo o doblar las rodillas para empujar.',
    [
      'In the hack machine, set your shoulders under the pads and the balls of your feet on the platform edge.',
      'Knees straight but not locked, lower your heels under control into the stretch.',
      'Rise as high as you can and squeeze for a second at the top.',
    ],
    'Bouncing at the bottom or bending the knees to push.',
  ),
  bwCalf: f(
    SL('heel-raise'),
    [
      'De pie en un escalón con la parte delantera de los pies (o en el piso), apoyado en algo para el equilibrio.',
      'Baja los talones despacio hasta el estiramiento y sube tan alto como puedas.',
      'Aprieta arriba; para hacerlo más difícil, hazlo a una pierna o con una mancuerna en la mano libre.',
    ],
    'Rebotar o hacer medio recorrido.',
    [
      'Stand on a step on the balls of your feet (or on the floor), holding something for balance.',
      'Lower your heels slowly into the stretch and rise as high as you can.',
      'Squeeze at the top; to make it harder, go single-leg or hold a dumbbell in your free hand.',
    ],
    'Bouncing or cutting the range in half.',
  ),
  tibialSentado: f(
    SL('kettlebell-tibialis-raise'),
    [
      'Siéntate en la máquina con los talones apoyados y el empeine bajo el rodillo.',
      'Sube las puntas de los pies hacia las espinillas tanto como puedas.',
      'Baja despacio hasta estirar el frente de la pierna.',
    ],
    'Usar impulso o levantar los talones del apoyo.',
    [
      'Sit in the machine with your heels supported and the tops of your feet under the roller.',
      'Pull your toes up toward your shins as far as you can.',
      'Lower slowly until you feel the front of the shin stretch.',
    ],
    'Using momentum or lifting your heels off the support.',
  ),

  // Espalda baja y core
  backExt: f(
    SL('lower-back-exercises'),
    [
      'Ajusta la máquina para que el cojín quede contra la espalda, cerca o justo debajo de las escápulas, con los pies en el apoyo.',
      'Siéntate erguido con la cabeza alineada; agarra las manijas o cruza los brazos sobre el pecho.',
      'Empuja el cojín extendiendo la espalda mientras exhalas, hasta quedar en línea de cabeza a rodillas; vuelve controlado.',
    ],
    'Hacerlo a tirones o pasar de la línea recta.',
    [
      'Adjust the machine so the pad sits against your back near or just below your shoulder blades, feet on the footrest.',
      'Sit tall with your head in line; hold the handles or cross your arms over your chest.',
      'Push into the pad and extend your back as you exhale, to a straight line from head to knees; return under control.',
    ],
    'Jerking the weight or extending past straight.',
  ),
  plankPass: f(
    SL('kettlebell-plank-pull-through'),
    [
      'Ponte en plancha alta con las manos bajo los hombros y una kettlebell justo afuera de una mano.',
      'Con la mano contraria, pasa por debajo del cuerpo y arrastra la kettlebell al otro lado.',
      'Vuelve a la plancha y repite hacia el otro lado, con la cadera quieta todo el tiempo.',
    ],
    'Dejar que la cadera gire o suba cuando una mano se despega del piso.',
    [
      'Get into a high plank, hands under your shoulders, a kettlebell just outside one hand.',
      'With the opposite hand, reach under your body and drag the kettlebell across.',
      'Return to the plank and repeat to the other side, hips still the whole time.',
    ],
    'Letting your hips rotate or pike when one hand comes off the floor.',
  ),
  kbRussianTwist: f(
    SL('core-twist'),
    [
      'Siéntate con las rodillas dobladas y sujeta la kettlebell por los cuernos a la altura del pecho.',
      'Inclínate un poco atrás con la espalda recta y el abdomen firme.',
      'Gira el torso de un lado a otro llevando la kettlebell junto a cada cadera; despega los pies para hacerlo más difícil.',
    ],
    'Mover solo los brazos sin girar el torso, o redondear la espalda.',
    [
      'Sit with your knees bent, holding the kettlebell by the horns at chest height.',
      'Lean back slightly with a straight back and a braced core.',
      'Rotate your torso side to side, bringing the kettlebell beside each hip; lift your feet to make it harder.',
    ],
    'Moving only your arms without turning your torso, or rounding your back.',
  ),
  rotaryThrow: f(
    SL('strength-training-for-runners'),
    [
      'Párate de lado a la pared, pies al ancho de los hombros, con el balón a la altura del pecho.',
      'Gira la cadera alejándote de la pared para cargar, con el abdomen firme.',
      'Empuja con las piernas y gira la cadera hacia la pared: el torso y los brazos siguen y sueltas el balón explosivo.',
    ],
    'Lanzar solo con los brazos, sin que la cadera inicie el giro.',
    [
      'Stand side-on to the wall, feet shoulder-width, ball at chest height.',
      'Rotate your hips away from the wall to load, core braced.',
      'Drive through your legs and turn your hips toward the wall: torso and arms follow and you release explosively.',
    ],
    'Throwing with the arms alone, without the hips starting the turn.',
  ),
  sideSlam: f(
    SL('strength-training-for-runners'),
    [
      'De rodillas o de pie, de lado a la pared a 1-2 m, con el balón a la altura del pecho y el abdomen firme.',
      'Gira el tronco alejándote de la pared para cargar y lanza el balón con fuerza contra ella, girando hacia la pared.',
      'Atrapa el rebote y repite; termina las repeticiones y cambia de lado.',
    ],
    'Lanzar con los brazos sin girar el tronco.',
    [
      'Kneeling or standing, side-on to the wall 4–6 feet away, ball at chest height, core braced.',
      'Turn your trunk away from the wall to load, then throw the ball hard into it as you rotate toward the wall.',
      'Catch the rebound and repeat; finish your reps and switch sides.',
    ],
    'Throwing with your arms without turning your trunk.',
  ),
  landmine180: f(
    SL('landmine-rotation'),
    [
      'Pies algo más abiertos que los hombros; sujeta el extremo de la barra con las dos manos y los brazos estirados al frente.',
      'Gira la cadera y el torso hacia un lado, llevando la barra hacia afuera de esa cadera.',
      'Pasa al otro lado en un arco controlado, con los brazos estirados y el abdomen firme.',
    ],
    'Doblar los codos o dejar que la barra caiga rápido hacia los lados.',
    [
      'Feet slightly wider than your shoulders; hold the end of the bar with both hands, arms straight out front.',
      'Rotate your hips and torso to one side, bringing the bar toward the outside of that hip.',
      'Sweep to the other side in a controlled arc, arms straight and core braced.',
    ],
    'Bending your elbows or letting the bar drop fast to the sides.',
  ),
  sitUpThrow: f(
    SL('sit-up'),
    [
      'Acuéstate boca arriba con las rodillas a 90° y los pies firmes (o anclados), con el balón sobre el pecho.',
      'Sube el torso contrayendo el abdomen y, al llegar arriba, lanza el balón a un compañero o a la pared.',
      'Recíbelo y baja controlado hasta apoyar la espalda.',
    ],
    'Dejarte caer al bajar o tirar del cuello.',
    [
      'Lie on your back, knees at 90° and feet firm (or anchored), ball on your chest.',
      'Curl up with your abs and throw the ball to a partner or the wall as you reach the top.',
      'Catch it and lower under control until your back is down.',
    ],
    'Dropping back down or yanking your neck.',
  ),
  declineCrunch: f(
    SL('crunch'),
    [
      'Acuéstate en el banco declinado con los pies asegurados y las manos frente al pecho o junto a la cabeza.',
      'Enrolla el tronco con el abdomen tanto como puedas sin despegar la espalda baja del banco.',
      'Baja controlado sin apoyar del todo los hombros, para mantener la tensión.',
    ],
    'Subir hasta sentarte con impulso: ahí trabajan más los flexores de la cadera.',
    [
      'Lie on the decline bench with your feet secured, hands in front of your chest or beside your head.',
      'Curl your trunk with your abs as far as you can without lifting your lower back off the bench.',
      'Lower under control without fully resting your shoulders, to keep the tension.',
    ],
    'Sitting all the way up with momentum, which hands the work to the hip flexors.',
  ),
  captainsChair: f(
    SL('captains-chair-leg-raise'),
    [
      'Apoya los antebrazos en los soportes y la espalda en el respaldo, con las piernas estiradas colgando.',
      'Aprieta el abdomen y sube las piernas estiradas hasta la altura de la cadera o un poco más, según tu movilidad.',
      'Haz una pausa arriba y bájalas controlado.',
    ],
    'Balancearte: el impulso le quita el trabajo al abdomen.',
    [
      'Rest your forearms on the pads and your back against the backrest, legs hanging straight.',
      'Brace your abs and raise your straight legs to hip height or a little higher, as your mobility allows.',
      'Pause at the top and lower them under control.',
    ],
    'Swinging: momentum takes the work away from your abs.',
  ),
};

/** Ejercicios donde la técnica, no el esfuerzo, es lo que limita: la ficha avisa que se empiece liviano. */
export const DEMANDING = new Set<string>([
  'backSquat', 'hack', 'bulgara', 'deadlift', 'sumoDeadlift', 'trapBarDl', 'rdlBarra', 'rdlMancuernas', 'stiffLeg',
  'goodMorning', 'barbellOhp', 'bentOverRow', 'benchPress', 'inclineBenchBarbell', 'declineBench', 'closeGripBench',
  'kbSwing', 'nordic', 'ghr', 'cossack', 'copenhague',
]);
