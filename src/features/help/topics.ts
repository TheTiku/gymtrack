export interface Topic {
  id: string
  title: string
  items: [question: string, answer: string][]
}

/** Textos de la ayuda. Un salto de línea separa párrafos o pasos. */
export const TOPICS: Topic[] = [
  {
    id: 'empezar',
    title: 'Primeros días',
    items: [
      ['¿Qué hago el primer día?', 'En Inicio verás «Hoy toca» y el nombre del entreno. Toca «Empezar» y ve ejercicio por ejercicio, de arriba abajo.\nSi no conoces uno, toca su nombre: verás dibujos, los pasos y los errores que debes evitar.'],
      ['¿Con cuánto peso empiezo?', 'Con uno que puedas mover bien, sin temblar y sin aguantar la respiración. La primera vez, la app te propone uno.\nSi al acabar la serie podrías haber hecho cinco repeticiones más, sube un poco en la siguiente. Si no llegas a las que toca, baja.'],
      ['¿Cómo caliento?', 'Cinco minutos de cardio suave: cinta, bici o elíptica.\nDespués, haz una o dos series del primer ejercicio con muy poco peso. En un entreno, abre los tres puntos del ejercicio y toca «Añadir calentamiento».'],
      ['¿Es normal tener agujetas?', 'Sí, sobre todo las primeras semanas. Suelen durar entre uno y tres días y puedes entrenar otra parte del cuerpo mientras tanto.\nUn dolor fuerte, en una articulación o que aparece de golpe no son agujetas: para y consulta a un profesional.'],
      ['¿Y si me salto un día?', 'No pasa nada. La app te espera: el siguiente entreno será el que tocaba.'],
    ],
  },
  {
    id: 'entreno',
    title: 'Durante el entreno',
    items: [
      ['¿Cómo apunto una serie?', '1. Haz la serie.\n2. Escribe el peso y las repeticiones. Si coinciden con los números grises, no hace falta escribir nada.\n3. Toca el botón de «Hecha». El descanso empieza solo.'],
      ['¿Qué es el tiempo de abajo?', 'El descanso hasta la siguiente serie. Puedes alargarlo, acortarlo o saltártelo. Si sales de la app, sigue contando.'],
      ['¿Para qué sirve «Me ha sobrado»?', 'Tócalo al acabar un ejercicio que te ha resultado fácil. La próxima vez la app te propondrá más peso, sin esperar a que hagas más repeticiones.\nSi no llevas peso, te pedirá más repeticiones o más tiempo.'],
      ['La máquina está ocupada', 'Toca los tres puntos del ejercicio y después «Cambiar por otro ejercicio»: verás otros que trabajan lo mismo.\nTambién puedes hacer antes el siguiente y volver a este más tarde.'],
      ['Me he equivocado al apuntar', 'Si el ejercicio ya está plegado, tócalo para abrirlo. Toca otra vez el botón de «Hecha» y corrige el número. Si ya has terminado, abre el entreno en Progreso y toca «Corregir».'],
      ['¿Puedo cerrar la app a medias?', 'Sí. El entreno se guarda solo y al volver verás «Tienes un entreno a medias».\nSi se te olvida terminarlo, el rato que pase abierto sin usar no cuenta.'],
      ['¿Qué es «Extra» en los ejercicios sin peso?', 'El peso que añades, por ejemplo un disco o un chaleco. Si no llevas nada, déjalo vacío.'],
      ['¿Y en la plancha o el cardio?', 'Se cuentan por tiempo: apunta los segundos en la plancha y los minutos en la cinta, la bici o la comba.'],
    ],
  },
  {
    id: 'entrenar',
    title: 'Rutinas y ejercicios',
    items: [
      ['¿Cómo cambio mi rutina?', 'En Entrenar, toca tu rutina y después «Editar». Puedes añadir, quitar y ordenar ejercicios, y cambiar series, repeticiones y descanso.'],
      ['¿Cómo hago otra rutina?', 'En Entrenar, toca «Añadir otra rutina». Puede hacértela la app con unas preguntas, puedes elegir una preparada o hacerla tú desde cero.'],
      ['Hoy tengo poco tiempo', 'En Entrenar, toca «Un entreno para hoy». Dices cuántos minutos tienes y dónde estás, y la app te hace uno con los músculos que ya han descansado.'],
      ['¿Qué son los circuitos?', 'Entrenos cortos para casa, sin pesas. La app cuenta el tiempo y dice en voz alta qué ejercicio toca. Están en Entrenar, en «Guiados».'],
      ['¿Cómo estiro al terminar?', 'Al guardar un entreno, toca «Estirar». La app elige los estiramientos según lo que has entrenado, cuenta el tiempo y te avisa de cada cambio. También están en Entrenar, en «Guiados».\nNo es obligatorio ni quita las agujetas, pero relaja y te ayuda a moverte mejor.'],
      ['¿Cómo sabe la app qué músculos están cansados?', 'Mira qué entrenaste en los últimos tres días y cuántas series hiciste. Es una estimación: si algo te molesta, déjalo descansar más.'],
      ['¿Cómo busco un ejercicio?', 'En Entrenar, toca «Ejercicios». Escribe su nombre o elige el músculo y el material que tienes.'],
      ['¿Cuántos días debo entrenar?', 'Para empezar, dos o tres días a la semana son suficientes. Deja un día de descanso entre dos entrenos del mismo músculo.'],
      ['¿Qué es el programa de 8 semanas?', 'Una forma de seguir tu rutina en la que la app cambia por ti las series, las repeticiones y el peso de cada semana. La quinta es suave, para descansar.\nEn Entrenar, toca tu rutina y después «Programa de 8 semanas». Avanza con los entrenos que haces: si faltas unos días, te espera. Tu rutina no cambia y puedes dejarlo cuando quieras.'],
      ['¿Cuándo cambio de rutina?', 'Mientras sigas mejorando, no hace falta. Tres meses con la misma es algo normal. Cambia si te aburres, si llevas semanas parado o si varían tus días disponibles.'],
    ],
  },
  {
    id: 'progreso',
    title: 'Mejorar y ver tu progreso',
    items: [
      ['¿Cómo sé cuándo subir el peso?', 'Te lo dice la app. Cuando completas las repeticiones en todas las series, la próxima vez verás «Hoy sube el peso».'],
      ['Llevo semanas sin subir', 'Es normal, sobre todo con experiencia. Revisa que duermes y comes bien, y que descansas entre series.\nSi te pasa en casi todo, haz una semana más suave, con menos peso o menos series, y vuelve después.'],
      ['¿Qué es un récord?', 'La vez que más peso has levantado, más repeticiones has hecho o más tiempo has aguantado en un ejercicio. La primera vez no cuenta: sirve para comparar.'],
      ['¿Cada cuánto me peso?', 'Uno o varios días a la semana, siempre a la misma hora, mejor por la mañana. El peso sube y baja a diario: fíjate en la tendencia, no en un día suelto.'],
      ['¿Dónde veo lo que he mejorado este mes?', 'En Progreso, debajo del calendario, toca el resumen del mes. Compara tu mejor serie de cada ejercicio con la mejor de antes. También puedes compartirlo como imagen.\nLa primera semana de cada mes, el resumen del anterior aparece en Inicio.'],
      ['¿Cómo enseño mi entreno a alguien?', 'Abre el entreno en Progreso y toca «Compartir». Se crea una imagen que puedes mandar por donde quieras.'],
      ['¿Dónde pongo una meta?', 'En Progreso, toca «Metas». Puedes elegir, por ejemplo, entrenar tres días a la semana.'],
    ],
  },
  {
    id: 'comida',
    title: 'Comida',
    items: [
      ['¿Cómo sabe la app cuánto debo comer?', 'Lo calcula con tu edad, altura, peso, actividad y objetivo. Es una orientación: si en dos o tres semanas tu peso no va hacia donde quieres, ajusta un poco.'],
      ['¿Cómo apunto lo que como?', 'En Dietas, marca los platos de tu menú o toca «Marcar todo como comido». Si has comido otra cosa, añádela aparte.'],
      ['¿Cómo repito lo que como a menudo?', 'Toca la estrella de una comida que hayas añadido. La tendrás siempre arriba en «Añadir otra cosa»: tócala y queda apuntada.'],
      ['¿Cuánta agua debo beber?', 'Unos ocho vasos al día es una buena referencia, y algo más si sudas mucho. Puedes contarlos en Dietas.'],
      ['No me gusta un plato', 'Ábrelo en el menú y cámbialo por otro, un solo día o todos los que sale. En «Menús y ajustes» puedes indicar los alimentos que no comes.'],
      ['¿Tengo que apuntarlo todo?', 'No. Seguir el menú la mayoría de los días ya ayuda. Apuntarlo sirve para saber si te quedas corto o te pasas.'],
      ['¿Quién no debería guiarse por esto?', 'Si eres menor, estás embarazada, tienes una enfermedad o has tenido problemas con la alimentación, consulta antes a un profesional.'],
    ],
  },
  {
    id: 'experiencia',
    title: 'Si ya tienes experiencia',
    items: [
      ['Quiero ver más datos', 'En Perfil, elige «Todo» en «Cuánto detalle quieres ver». Aparecen el RPE, los discos de la barra, las superseries, los macros y más gráficas.'],
      ['¿Cómo hago una superserie?', 'Con «Todo» activado, abre los tres puntos de un ejercicio en el entreno y toca «Superserie con el siguiente». También puedes dejarla puesta al editar la rutina, tocando el ejercicio.'],
      ['¿Cómo se calcula el máximo estimado?', 'Con la fórmula de Epley, solo en series de 12 repeticiones o menos: peso × (1 + repeticiones / 30).'],
      ['¿Para qué usa la app el RPE?', 'Si la última vez tu media fue de 9,5 o más, te propone repetir antes de subir.'],
      ['¿Cómo elige cuándo subir peso?', 'Con doble progresión: primero sumas repeticiones hasta completar el rango en todas las series y después sube el peso.'],
    ],
  },
  {
    id: 'cuenta',
    title: 'Tu cuenta y tus datos',
    items: [
      ['¿Funciona sin internet?', 'Sí. Necesitas conexión para crear la cuenta o entrar. Después puedes entrenar sin ella y todo se sube cuando la recuperes.'],
      ['¿Puedo usarla en otro móvil?', 'Sí. Entra allí con el mismo correo y la misma contraseña. Las fotos de progreso son lo único que se queda en cada móvil.'],
      ['¿Cómo la pongo en la pantalla de inicio?', 'En Android, toca «Instalar la app» en Perfil o en el menú de Chrome. En iPhone, abre la app en Safari, toca Compartir y después «Añadir a pantalla de inicio».'],
      ['He olvidado la contraseña', 'La app no puede recuperarla. Guárdala en el móvil cuando te lo ofrezca o apúntala en un sitio seguro.'],
      ['¿Alguien más ve mis datos?', 'Otros usuarios no: cada cuenta solo puede ver lo suyo.'],
      ['¿Cómo borro mi cuenta?', 'En Perfil, abajo del todo, toca «Borrar cuenta». Se borra también todo lo que has guardado.'],
    ],
  },
  {
    id: 'palabras',
    title: 'Palabras del gimnasio',
    items: [
      ['Repetición', 'Hacer el movimiento una vez.'],
      ['Serie', 'Un grupo de repeticiones seguidas, sin parar. «3 series de 10» son tres grupos de diez, con descanso entre ellos.'],
      ['Descanso', 'El tiempo entre una serie y la siguiente.'],
      ['Calentamiento', 'Series fáciles, con poco peso, para preparar el cuerpo. No cuentan en tus récords.'],
      ['Peso corporal', 'Ejercicios sin pesas, como flexiones o sentadillas.'],
      ['Multipower', 'Una barra que sube y baja por unos raíles.'],
      ['Polea', 'Una máquina con un cable y un agarre.'],
      ['Kettlebell', 'Una pesa redonda con un asa arriba. También se llama pesa rusa.'],
      ['Fitball', 'Una pelota grande de goma para apoyarse.'],
      ['Superserie', 'Dos ejercicios seguidos sin descansar entre ellos.'],
      ['RPE', 'Lo dura que ha sido una serie, del 1 al 10. Un 10 es que no podías hacer ni una más; un 8, que te quedaban dos.'],
      ['Macros', 'Proteínas, hidratos y grasas: de lo que está hecha la comida.'],
    ],
  },
]
