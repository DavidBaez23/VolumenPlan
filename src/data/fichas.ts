import type { Lang } from '../i18n/strings';

// Claves de técnica de la ficha: tres claves y un error común, en español e inglés, escritas con
// palabras propias a partir de la fuente de cada ejercicio, que se enlaza en la ficha. Casi todas son
// guías de StrengthLog; el kickback y el crunch inverso, del ACE (American Council on Exercise); el
// lanzamiento rotacional, de REP Fitness. Cubren los ejercicios comunes del buscador y los propios del
// proyecto (Katana, Kelso, pullover unilateral, Garhammer, FHL); los demás muestran la ficha sin claves.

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
};

/** Ejercicios donde la técnica, no el esfuerzo, es lo que limita: la ficha avisa que se empiece liviano. */
export const DEMANDING = new Set<string>([
  'backSquat', 'hack', 'bulgara', 'deadlift', 'sumoDeadlift', 'trapBarDl', 'rdlBarra', 'rdlMancuernas', 'stiffLeg',
  'goodMorning', 'barbellOhp', 'bentOverRow', 'benchPress', 'inclineBenchBarbell', 'declineBench', 'closeGripBench',
  'kbSwing', 'nordic', 'ghr',
]);
