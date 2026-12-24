export const MUSCLES = {
  pecho: 'Pecho',
  espalda: 'Espalda',
  hombros: 'Hombros',
  biceps: 'Bíceps',
  triceps: 'Tríceps',
  abdomen: 'Abdomen',
  cuadriceps: 'Cuádriceps',
  isquios: 'Isquios',
  gluteos: 'Glúteos',
  gemelos: 'Gemelos',
  aductores: 'Aductores',
  lumbar: 'Lumbar',
  trapecio: 'Trapecio',
  antebrazos: 'Antebrazos',
} as const
export type Muscle = keyof typeof MUSCLES

export const EQUIPMENT = {
  barra: 'Barra',
  mancuernas: 'Mancuernas',
  polea: 'Polea',
  maquina: 'Máquina',
  corporal: 'Peso corporal',
  banda: 'Bandas',
  fitball: 'Fitball',
} as const
export type Equipment = keyof typeof EQUIPMENT

export interface Exercise {
  /** Identificador de Everkinetic. Se guarda en los entrenos: no debe cambiar. */
  id: string
  name: string
  equipment: Equipment
  primary: Muscle
  secondary: Muscle[]
}

const ROWS: [id: string, name: string, equipment: Equipment, primary: Muscle, ...secondary: Muscle[]][] = [
  ['0042', 'Press de banca con barra', 'barra', 'pecho', 'triceps', 'hombros'],
  ['0043', 'Press inclinado con barra', 'barra', 'pecho', 'hombros', 'triceps'],
  ['0051', 'Press declinado con barra', 'barra', 'pecho', 'triceps', 'hombros'],
  ['0055', 'Press de banca con mancuernas', 'mancuernas', 'pecho', 'triceps', 'hombros'],
  ['0080', 'Press inclinado con mancuernas', 'mancuernas', 'pecho', 'hombros', 'triceps'],
  ['0056', 'Aperturas con mancuernas', 'mancuernas', 'pecho', 'hombros'],
  ['0062', 'Aperturas inclinadas con mancuernas', 'mancuernas', 'pecho', 'hombros'],
  ['0079', 'Pullover con mancuerna', 'mancuernas', 'pecho', 'espalda', 'triceps'],
  ['0048', 'Cruce de poleas', 'polea', 'pecho', 'hombros'],
  ['0066', 'Press de pecho en máquina', 'maquina', 'pecho', 'triceps', 'hombros'],
  ['0078', 'Press de banca en multipower', 'maquina', 'pecho', 'triceps', 'hombros'],
  ['0054', 'Fondos en paralelas para pecho', 'corporal', 'pecho', 'triceps', 'hombros'],
  ['0077', 'Flexiones', 'corporal', 'pecho', 'triceps', 'hombros'],

  ['0087', 'Dominadas', 'corporal', 'espalda', 'biceps'],
  ['0090', 'Dominadas con agarre neutro', 'corporal', 'espalda', 'biceps'],
  ['0086', 'Remo invertido', 'corporal', 'espalda', 'biceps', 'trapecio'],
  ['0095', 'Jalón al pecho supino', 'polea', 'espalda', 'biceps'],
  ['0096', 'Jalón al pecho con agarre en V', 'polea', 'espalda', 'biceps'],
  ['0025', 'Remo sentado en polea', 'polea', 'espalda', 'biceps', 'trapecio'],
  ['0092', 'Jalón con brazos rectos', 'polea', 'espalda', 'triceps'],
  ['0026', 'Remo con barra supino', 'barra', 'espalda', 'biceps', 'trapecio'],
  ['0029', 'Remo en barra T', 'maquina', 'espalda', 'biceps', 'trapecio'],
  ['0099', 'Peso muerto', 'barra', 'lumbar', 'gluteos', 'isquios', 'espalda', 'trapecio'],
  ['0101', 'Buenos días con barra', 'barra', 'lumbar', 'isquios', 'gluteos'],
  ['0103', 'Hiperextensiones', 'corporal', 'lumbar', 'gluteos', 'isquios'],
  ['0030', 'Encogimientos con barra', 'barra', 'trapecio', 'antebrazos'],

  ['0004', 'Press militar sentado', 'barra', 'hombros', 'triceps'],
  ['0014', 'Remo al mentón con barra', 'barra', 'hombros', 'trapecio', 'biceps'],
  ['0038', 'Press de hombro a una mano', 'mancuernas', 'hombros', 'triceps'],
  ['0018', 'Elevaciones laterales', 'mancuernas', 'hombros', 'trapecio'],
  ['0033', 'Elevaciones frontales', 'mancuernas', 'hombros'],
  ['0032', 'Pájaros con la cabeza apoyada', 'mancuernas', 'hombros', 'trapecio'],
  ['0017', 'Pájaros en polea', 'polea', 'hombros', 'trapecio'],

  ['0211', 'Curl de bíceps con barra', 'barra', 'biceps', 'antebrazos'],
  ['0226', 'Curl con barra EZ', 'barra', 'biceps', 'antebrazos'],
  ['0239', 'Curl predicador con barra', 'barra', 'biceps', 'antebrazos'],
  ['0223', 'Curl alterno con mancuernas', 'mancuernas', 'biceps', 'antebrazos'],
  ['0227', 'Curl martillo', 'mancuernas', 'biceps', 'antebrazos'],
  ['0220', 'Curl concentrado', 'mancuernas', 'biceps', 'antebrazos'],
  ['0212', 'Curl de bíceps en polea', 'polea', 'biceps', 'antebrazos'],

  ['0049', 'Press de banca con agarre cerrado', 'barra', 'triceps', 'pecho', 'hombros'],
  ['0183', 'Press de tríceps tumbado con barra', 'barra', 'triceps', 'pecho'],
  ['0192', 'Patada de tríceps sentado a dos manos', 'mancuernas', 'triceps'],
  ['0204', 'Patada de tríceps', 'mancuernas', 'triceps'],
  ['0205', 'Extensión de tríceps en polea', 'polea', 'triceps'],
  ['0206', 'Extensión de tríceps con cuerda', 'polea', 'triceps'],
  ['0162', 'Fondos en banco', 'corporal', 'triceps', 'pecho', 'hombros'],

  ['0122', 'Sentadilla con barra', 'barra', 'cuadriceps', 'gluteos', 'isquios', 'lumbar'],
  ['0138', 'Sentadilla frontal', 'barra', 'cuadriceps', 'gluteos', 'abdomen'],
  ['0130', 'Sentadilla con mancuernas', 'mancuernas', 'cuadriceps', 'gluteos', 'isquios'],
  ['0115', 'Zancadas con mancuernas', 'mancuernas', 'cuadriceps', 'gluteos', 'isquios'],
  ['0121', 'Zancadas caminando', 'mancuernas', 'cuadriceps', 'gluteos', 'isquios'],
  ['0137', 'Subidas al banco con mancuernas', 'mancuernas', 'cuadriceps', 'gluteos', 'isquios'],
  ['0124', 'Sentadilla en multipower', 'maquina', 'cuadriceps', 'gluteos', 'isquios'],
  ['0127', 'Prensa de piernas', 'maquina', 'cuadriceps', 'gluteos', 'isquios'],
  ['0123', 'Sentadilla hack', 'maquina', 'cuadriceps', 'gluteos'],
  ['0142', 'Extensiones de cuádriceps', 'maquina', 'cuadriceps'],
  ['0118', 'Peso muerto rumano', 'barra', 'isquios', 'gluteos', 'lumbar'],
  ['0117', 'Curl femoral tumbado', 'maquina', 'isquios', 'gemelos'],
  ['0119', 'Curl femoral sentado', 'maquina', 'isquios', 'gemelos'],
  ['0109', 'Puente de glúteos', 'corporal', 'gluteos', 'isquios', 'abdomen'],
  ['0112', 'Patada de glúteo en polea', 'polea', 'gluteos', 'isquios'],
  ['0156', 'Abducción de cadera en máquina', 'maquina', 'gluteos'],
  ['0157', 'Aducción de cadera en máquina', 'maquina', 'aductores'],
  ['0282', 'Elevación de gemelos de pie', 'maquina', 'gemelos'],
  ['0279', 'Elevación de gemelos sentado', 'maquina', 'gemelos'],
  ['0273', 'Gemelos en prensa', 'maquina', 'gemelos'],

  ['0291', 'Crunch abdominal', 'corporal', 'abdomen'],
  ['0292', 'Crunch declinado', 'corporal', 'abdomen'],
  ['0287', 'Elevación de cadera con rodillas flexionadas', 'corporal', 'abdomen'],
  ['0284', 'Crunch de bicicleta', 'corporal', 'abdomen'],
  ['0288', 'Crunch sentado en polea', 'polea', 'abdomen'],
  ['0286', 'Rueda abdominal con barra', 'barra', 'abdomen', 'lumbar', 'hombros'],

  ['0052', 'Press declinado con mancuernas', 'mancuernas', 'pecho', 'triceps', 'hombros'],
  ['0053', 'Aperturas declinadas con mancuernas', 'mancuernas', 'pecho', 'hombros'],
  ['0059', 'Press inclinado con agarre neutro', 'mancuernas', 'pecho', 'hombros', 'triceps'],
  ['0068', 'Press con mancuerna a una mano', 'mancuernas', 'pecho', 'triceps', 'hombros', 'abdomen'],
  ['0060', 'Aperturas inclinadas en polea', 'polea', 'pecho', 'hombros'],
  ['0081', 'Press inclinado en multipower', 'maquina', 'pecho', 'hombros', 'triceps'],
  ['0085', 'Press declinado en máquina', 'maquina', 'pecho', 'triceps', 'hombros'],
  ['0075', 'Flexiones con pies elevados', 'corporal', 'pecho', 'hombros', 'triceps'],
  ['0076', 'Flexiones con pies en fitball', 'fitball', 'pecho', 'triceps', 'abdomen'],
  ['0050', 'Aperturas de pie con banda', 'banda', 'pecho', 'hombros'],
  ['0091', 'Dominadas con agarre ancho', 'corporal', 'espalda', 'biceps', 'trapecio'],
  ['0098', 'Jalón al pecho con agarre ancho', 'polea', 'espalda', 'biceps'],
  ['0024', 'Remo con mancuerna a una mano', 'mancuernas', 'espalda', 'biceps', 'hombros'],
  ['0107', 'Peso muerto con mancuernas', 'mancuernas', 'lumbar', 'gluteos', 'isquios'],
  ['0100', 'Peso muerto en multipower', 'maquina', 'lumbar', 'gluteos', 'isquios'],
  ['0104', 'Extensión lumbar en fitball', 'fitball', 'lumbar', 'gluteos'],
  ['0105', 'Superman', 'corporal', 'lumbar', 'gluteos'],
  ['0005', 'Encogimientos con mancuernas', 'mancuernas', 'trapecio', 'antebrazos'],
  ['0009', 'Encogimientos en polea', 'polea', 'trapecio', 'antebrazos'],
  ['0031', 'Press de hombro inclinado con mancuernas', 'mancuernas', 'hombros', 'pecho', 'triceps'],
  ['0016', 'Remo al mentón con mancuernas', 'mancuernas', 'hombros', 'trapecio', 'biceps'],
  ['0023', 'Pájaros tumbado en banco', 'mancuernas', 'hombros', 'trapecio'],
  ['0028', 'Remo alto con barra para hombro posterior', 'barra', 'hombros', 'espalda', 'trapecio'],
  ['0008', 'Elevación frontal en polea', 'polea', 'hombros'],
  ['0015', 'Remo al mentón en polea', 'polea', 'hombros', 'trapecio', 'biceps'],
  ['0034', 'Rotación interna de hombro en polea', 'polea', 'hombros'],
  ['0035', 'Pájaros sentado en polea', 'polea', 'hombros', 'trapecio'],
  ['0020', 'Apertura posterior con banda', 'banda', 'hombros', 'trapecio'],
  ['0094', 'Remo al mentón con banda', 'banda', 'hombros', 'trapecio', 'biceps'],
  ['0114', 'Zancadas con barra', 'barra', 'cuadriceps', 'gluteos', 'isquios'],
  ['0128', 'Zancadas hacia atrás con barra', 'barra', 'cuadriceps', 'gluteos', 'isquios'],
  ['0129', 'Zancadas hacia atrás con mancuernas', 'mancuernas', 'cuadriceps', 'gluteos', 'isquios'],
  ['0133', 'Sentadilla al banco con barra', 'barra', 'cuadriceps', 'gluteos', 'isquios'],
  ['0136', 'Sentadilla al banco con mancuernas', 'mancuernas', 'cuadriceps', 'gluteos', 'isquios'],
  ['0134', 'Subidas al banco con barra', 'barra', 'cuadriceps', 'gluteos', 'isquios'],
  ['0143', 'Prensa con pies juntos', 'maquina', 'cuadriceps', 'gluteos'],
  ['0146', 'Sentadilla con pies juntos', 'barra', 'cuadriceps', 'gluteos'],
  ['0151', 'Sentadilla de arranque', 'barra', 'cuadriceps', 'gluteos', 'hombros', 'abdomen'],
  ['0152', 'Sentadilla sumo con mancuerna', 'mancuernas', 'cuadriceps', 'aductores', 'gluteos'],
  ['0155', 'Sentadilla con banda', 'banda', 'cuadriceps', 'gluteos'],
  ['0160', 'Sentadilla con pies separados', 'barra', 'cuadriceps', 'gluteos', 'aductores'],
  ['0161', 'Sentadilla Zercher', 'barra', 'cuadriceps', 'gluteos', 'abdomen'],
  ['0125', 'Sentadilla hack con barra', 'barra', 'cuadriceps', 'gluteos'],
  ['0158', 'Sentadilla con apoyo', 'corporal', 'cuadriceps', 'gluteos'],
  ['0120', 'Curl femoral de pie', 'maquina', 'isquios', 'gemelos'],
  ['0111', 'Extensión de cadera de pie', 'corporal', 'gluteos', 'isquios'],
  ['0135', 'Aducción de cadera en polea', 'polea', 'aductores'],
  ['0272', 'Elevación de gemelos sentado con barra', 'barra', 'gemelos'],
  ['0281', 'Elevación de gemelos de pie con barra', 'barra', 'gemelos'],
  ['0276', 'Elevación de gemelo sentado a una pierna', 'mancuernas', 'gemelos'],
  ['0275', 'Elevación de gemelos inclinado', 'corporal', 'gemelos'],
  ['0274', 'Elevación de gemelos con banda', 'banda', 'gemelos'],
  ['0224', 'Curl de bíceps con mancuernas', 'mancuernas', 'biceps', 'antebrazos'],
  ['0243', 'Curl de bíceps sentado', 'mancuernas', 'biceps', 'antebrazos'],
  ['0214', 'Curl alterno en banco inclinado', 'mancuernas', 'biceps', 'antebrazos'],
  ['0213', 'Curl martillo alterno', 'mancuernas', 'biceps', 'antebrazos'],
  ['0221', 'Curl martillo cruzado', 'mancuernas', 'biceps', 'antebrazos'],
  ['0237', 'Curl predicador a una mano', 'mancuernas', 'biceps', 'antebrazos'],
  ['0251', 'Curl Zottman', 'mancuernas', 'biceps', 'antebrazos'],
  ['0257', 'Curl inverso con mancuernas', 'mancuernas', 'antebrazos', 'biceps'],
  ['0222', 'Curl de arrastre con barra', 'barra', 'biceps', 'antebrazos'],
  ['0245', 'Curl araña con barra', 'barra', 'biceps', 'antebrazos'],
  ['0216', 'Curl martillo con cuerda', 'polea', 'biceps', 'antebrazos'],
  ['0229', 'Curl tumbado en polea alta', 'polea', 'biceps'],
  ['0247', 'Curl en polea a una mano', 'polea', 'biceps', 'antebrazos'],
  ['0236', 'Curl predicador en máquina', 'maquina', 'biceps'],
  ['0253', 'Curl de bíceps en máquina', 'maquina', 'biceps'],
  ['0261', 'Curl alterno con banda', 'banda', 'biceps', 'antebrazos'],
  ['0188', 'Flexiones con manos juntas', 'corporal', 'triceps', 'pecho', 'hombros'],
  ['0172', 'Fondos en paralelas para tríceps', 'corporal', 'triceps', 'pecho', 'hombros'],
  ['0171', 'Fondos en máquina', 'maquina', 'triceps', 'pecho'],
  ['0210', 'Extensión de tríceps en máquina', 'maquina', 'triceps'],
  ['0195', 'Press cerrado en multipower', 'maquina', 'triceps', 'pecho', 'hombros'],
  ['0165', 'Extensión de tríceps tumbado en polea', 'polea', 'triceps'],
  ['0166', 'Extensión de tríceps en polea a una mano', 'polea', 'triceps'],
  ['0178', 'Extensión de tríceps en el suelo con polea', 'polea', 'triceps'],
  ['0189', 'Extensión de tríceps con agarre inverso', 'polea', 'triceps'],
  ['0207', 'Extensión de tríceps con barra en V', 'polea', 'triceps'],
  ['0173', 'Extensión sobre la cabeza a una mano', 'mancuernas', 'triceps'],
  ['0181', 'Extensión de tríceps tumbado con mancuernas', 'mancuernas', 'triceps'],
  ['0203', 'Press Tate', 'mancuernas', 'triceps'],
  ['0193', 'Extensión sobre la cabeza con barra', 'barra', 'triceps'],
  ['0021', 'Elevación de piernas tumbado', 'corporal', 'abdomen'],
  ['0289', 'Crunch cruzado', 'corporal', 'abdomen'],
  ['0293', 'Crunch declinado con giro', 'corporal', 'abdomen'],
  ['0294', 'Inclinación lateral con mancuernas', 'mancuernas', 'abdomen'],
  ['0295', 'Crunch en fitball', 'fitball', 'abdomen'],
  ['0296', 'Rodillas al pecho en fitball', 'fitball', 'abdomen', 'hombros'],
]

const MUSCLE_ORDER = Object.keys(MUSCLES)

/** Agrupados por músculo principal, en el orden de MUSCLES. */
export const EXERCISES: Exercise[] = ROWS.map(([id, name, equipment, primary, ...secondary]) => ({
  id,
  name,
  equipment,
  primary,
  secondary,
})).sort((a, b) => MUSCLE_ORDER.indexOf(a.primary) - MUSCLE_ORDER.indexOf(b.primary))

const BY_ID = new Map(EXERCISES.map((e) => [e.id, e]))

/** Nunca falla: un entreno sincronizado puede traer un ejercicio de una versión más nueva. */
export const getExercise = (id: string): Exercise =>
  BY_ID.get(id) ?? { id, name: 'Ejercicio no disponible', equipment: 'barra', primary: 'pecho', secondary: [] }

export const exerciseImage = (id: string, phase: 1 | 2 = 1) => `${import.meta.env.BASE_URL}exercises/${id}-${phase}.svg`

/** Ejercicios que se hacen sin peso; si se añade, es lastre. */
export const isUnloaded = (e: Exercise) => e.equipment === 'corporal' || e.equipment === 'banda' || e.equipment === 'fitball'

const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

export interface ExerciseFilter {
  query: string
  muscle: Muscle | ''
  equipment: Equipment | ''
}

/** Busca por palabras sueltas, sin tener en cuenta tildes ni el orden. */
export function filterExercises({ query, muscle, equipment }: ExerciseFilter): Exercise[] {
  const words = plain(query).split(/\s+/).filter(Boolean)
  return EXERCISES.filter((e) => {
    if (equipment && e.equipment !== equipment) return false
    if (muscle && e.primary !== muscle && !e.secondary.includes(muscle)) return false
    const text = plain(`${e.name} ${MUSCLES[e.primary]} ${EQUIPMENT[e.equipment]}`)
    return words.every((w) => text.includes(w))
    // Al filtrar por músculo, primero los que lo trabajan como principal.
  }).sort((a, b) => (muscle ? Number(b.primary === muscle) - Number(a.primary === muscle) : 0))
}
