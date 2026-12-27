import { hasWords, plain } from '@/lib/text'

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
  cardio: 'Cardio',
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
  kettlebell: 'Kettlebell',
} as const
export type Equipment = keyof typeof EQUIPMENT

export interface Exercise {
  /** El de Everkinetic, o g y un número si la ilustración es propia (scripts/figuras.mjs). Se guarda en los entrenos: no debe cambiar. */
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

  ['g21', 'Dominadas supinas', 'corporal', 'espalda', 'biceps'],
  ['g39', 'Remo con barra', 'barra', 'espalda', 'trapecio', 'biceps', 'lumbar'],
  ['g41', 'Remo con pecho apoyado', 'mancuernas', 'espalda', 'trapecio', 'biceps'],
  ['g48', 'Remo con kettlebell a una mano', 'kettlebell', 'espalda', 'biceps', 'trapecio'],
  ['g50', 'Remo con banda', 'banda', 'espalda', 'biceps', 'trapecio'],
  ['g20', 'Contractora de pecho', 'maquina', 'pecho', 'hombros'],
  ['g23', 'Flexiones de rodillas', 'corporal', 'pecho', 'triceps', 'hombros'],
  ['g24', 'Flexiones inclinadas en banco', 'corporal', 'pecho', 'triceps', 'hombros'],
  ['g53', 'Press de pecho con banda', 'banda', 'pecho', 'triceps', 'hombros'],
  ['g16', 'Face pull', 'polea', 'hombros', 'trapecio', 'espalda'],
  ['g46', 'Press militar de pie', 'barra', 'hombros', 'triceps', 'abdomen'],
  ['g18', 'Press de hombros con mancuernas', 'mancuernas', 'hombros', 'triceps'],
  ['g17', 'Press Arnold', 'mancuernas', 'hombros', 'triceps'],
  ['g19', 'Press de hombros en máquina', 'maquina', 'hombros', 'triceps'],
  ['g40', 'Elevaciones frontales con barra', 'barra', 'hombros', 'pecho'],
  ['g47', 'Press de hombro con kettlebell', 'kettlebell', 'hombros', 'triceps', 'abdomen'],
  ['g49', 'Separar banda', 'banda', 'hombros', 'trapecio', 'espalda'],
  ['g55', 'Press de hombros con banda', 'banda', 'hombros', 'triceps'],
  ['g13', 'Sentadilla sin peso', 'corporal', 'cuadriceps', 'gluteos', 'isquios'],
  ['g14', 'Zancadas sin peso', 'corporal', 'cuadriceps', 'gluteos', 'isquios'],
  ['g08', 'Sentadilla búlgara', 'mancuernas', 'cuadriceps', 'gluteos', 'isquios'],
  ['g09', 'Sentadilla goblet con mancuerna', 'mancuernas', 'cuadriceps', 'gluteos', 'abdomen'],
  ['g12', 'Sentadilla goblet con kettlebell', 'kettlebell', 'cuadriceps', 'gluteos', 'abdomen'],
  ['g15', 'Silla contra la pared', 'corporal', 'cuadriceps', 'gluteos'],
  ['g33', 'Subidas al banco sin peso', 'corporal', 'cuadriceps', 'gluteos', 'isquios'],
  ['g31', 'Saltos al cajón', 'corporal', 'cuadriceps', 'gluteos', 'gemelos'],
  ['g32', 'Sentadilla con salto', 'corporal', 'cuadriceps', 'gluteos', 'gemelos'],
  ['g38', 'Peso muerto sumo', 'barra', 'gluteos', 'aductores', 'isquios', 'cuadriceps', 'lumbar'],
  ['g37', 'Peso muerto a una pierna', 'mancuernas', 'isquios', 'gluteos', 'lumbar'],
  ['g54', 'Curl femoral en fitball', 'fitball', 'isquios', 'gluteos', 'abdomen'],
  ['g06', 'Hip thrust con barra', 'barra', 'gluteos', 'isquios', 'cuadriceps'],
  ['g07', 'Puente de glúteos a una pierna', 'corporal', 'gluteos', 'isquios', 'abdomen'],
  ['g36', 'Patada de glúteo a cuatro patas', 'corporal', 'gluteos', 'isquios'],
  ['g10', 'Swing con kettlebell', 'kettlebell', 'gluteos', 'isquios', 'lumbar', 'hombros'],
  ['g11', 'Peso muerto con kettlebell', 'kettlebell', 'gluteos', 'isquios', 'lumbar'],
  ['g42', 'Tirón de cadera en polea', 'polea', 'gluteos', 'isquios', 'lumbar'],
  ['g34', 'Elevación de gemelos sin peso', 'corporal', 'gemelos'],
  ['g01', 'Plancha', 'corporal', 'abdomen', 'lumbar', 'hombros'],
  ['g03', 'Plancha tocando hombros', 'corporal', 'abdomen', 'hombros', 'pecho'],
  ['g04', 'Escaladores', 'corporal', 'abdomen', 'hombros', 'cuadriceps'],
  ['g22', 'Elevación de piernas colgado', 'corporal', 'abdomen', 'antebrazos'],
  ['g26', 'Pájaro perro', 'corporal', 'abdomen', 'lumbar', 'gluteos'],
  ['g27', 'Bicho muerto', 'corporal', 'abdomen'],
  ['g28', 'Giro ruso', 'mancuernas', 'abdomen'],
  ['g43', 'Press Pallof', 'polea', 'abdomen', 'hombros'],
  ['g45', 'Barca tumbado', 'corporal', 'abdomen'],
  ['g51', 'Navaja', 'corporal', 'abdomen', 'cuadriceps'],
  ['g52', 'Abdominal completo', 'corporal', 'abdomen', 'cuadriceps'],
  ['g44', 'Paseo del granjero', 'mancuernas', 'antebrazos', 'trapecio', 'abdomen'],
  ['g60', 'Cinta de correr', 'maquina', 'cardio', 'gemelos'],
  ['g61', 'Bicicleta estática', 'maquina', 'cardio', 'cuadriceps'],
  ['g62', 'Elíptica', 'maquina', 'cardio', 'cuadriceps', 'gluteos'],
  ['g63', 'Remo en máquina', 'maquina', 'cardio', 'espalda', 'cuadriceps'],
  ['g64', 'Saltar a la comba', 'corporal', 'cardio', 'gemelos'],
  ['g65', 'Escaladora', 'maquina', 'cardio', 'cuadriceps', 'gluteos'],
  ['g05', 'Burpees', 'corporal', 'cardio', 'pecho', 'cuadriceps', 'hombros'],
  ['g29', 'Saltos de tijera', 'corporal', 'cardio', 'gemelos', 'hombros'],
  ['g30', 'Rodillas arriba', 'corporal', 'cardio', 'cuadriceps', 'abdomen'],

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

  ['0082', 'Press de banca con agarre ancho', 'barra', 'pecho', 'hombros', 'triceps'],
  ['0044', 'Press inclinado con banda', 'banda', 'pecho', 'hombros', 'triceps'],
  ['0045', 'Pullover con barra', 'barra', 'pecho', 'espalda', 'triceps'],
  ['0057', 'Aperturas en banco con poleas', 'polea', 'pecho', 'hombros'],
  ['0063', 'Aperturas inclinadas con giro', 'mancuernas', 'pecho', 'hombros'],
  ['0064', 'Pullover declinado con barra', 'barra', 'pecho', 'espalda', 'triceps'],
  ['0069', 'Flexiones con manos en fitball', 'fitball', 'pecho', 'triceps', 'hombros', 'abdomen'],
  ['0071', 'Apertura con mancuerna a una mano', 'mancuernas', 'pecho', 'hombros', 'abdomen'],
  ['0072', 'Flexiones con una mano elevada', 'fitball', 'pecho', 'triceps', 'hombros', 'abdomen'],
  ['0013', 'Remo al mentón en multipower', 'maquina', 'hombros', 'trapecio', 'biceps'],
  ['0022', 'Remo alto en multipower', 'maquina', 'hombros', 'espalda', 'trapecio'],
  ['0037', 'Pájaro tumbado a una mano', 'mancuernas', 'hombros', 'trapecio'],
  ['0039', 'Remo al mentón a una mano', 'mancuernas', 'hombros', 'trapecio', 'biceps'],
  ['0140', 'Sentadilla con brazos en cruz', 'mancuernas', 'hombros', 'cuadriceps', 'gluteos'],
  ['0041', 'Encogimientos en multipower', 'maquina', 'trapecio', 'antebrazos'],
  ['0001', 'Fuerza de cuello adelante y atrás', 'corporal', 'trapecio'],
  ['0002', 'Fuerza de cuello de lado', 'corporal', 'trapecio'],
  ['0102', 'Buenos días en multipower', 'maquina', 'lumbar', 'isquios', 'gluteos'],
  ['0126', 'Sentadilla hack en multipower', 'maquina', 'cuadriceps', 'gluteos'],
  ['0131', 'Sentadilla lateral con barra', 'barra', 'cuadriceps', 'aductores', 'gluteos'],
  ['0132', 'Sentadilla a una pierna con barra', 'barra', 'cuadriceps', 'gluteos', 'isquios'],
  ['0139', 'Sentadilla frontal al banco', 'barra', 'cuadriceps', 'gluteos', 'abdomen'],
  ['0144', 'Sentadilla tumbado en máquina', 'maquina', 'cuadriceps', 'gluteos', 'isquios'],
  ['0145', 'Sentadilla hack con pies juntos', 'maquina', 'cuadriceps', 'gluteos'],
  ['0256', 'Sentadilla con curl de bíceps', 'mancuernas', 'cuadriceps', 'biceps', 'gluteos'],
  ['0264', 'Zancada lateral con curl', 'mancuernas', 'cuadriceps', 'aductores', 'biceps', 'gluteos'],
  ['0265', 'Zancada con curl', 'mancuernas', 'cuadriceps', 'biceps', 'gluteos'],
  ['0266', 'Subida al banco con curl', 'mancuernas', 'cuadriceps', 'biceps', 'gluteos'],
  ['0116', 'Patadas alternas boca abajo', 'corporal', 'gluteos', 'isquios', 'lumbar'],
  ['0259', 'Peso muerto con curl', 'barra', 'lumbar', 'biceps', 'gluteos', 'isquios'],
  ['0141', 'Peso muerto Jefferson', 'barra', 'aductores', 'gluteos', 'cuadriceps', 'isquios'],
  ['0278', 'Balanceo de gemelos con barra', 'barra', 'gemelos'],
  ['0280', 'Elevación de puntas en multipower', 'maquina', 'gemelos'],
  ['0270', 'Círculos de tobillo', 'corporal', 'gemelos'],
  ['0277', 'Círculos de rodilla', 'corporal', 'gemelos', 'cuadriceps'],
  ['0217', 'Curl predicador en polea', 'polea', 'biceps', 'antebrazos'],
  ['0218', 'Curl con barra EZ y agarre estrecho', 'barra', 'biceps', 'antebrazos'],
  ['0250', 'Curl con agarre ancho', 'barra', 'biceps', 'antebrazos'],
  ['0242', 'Curl concentrado con barra', 'barra', 'biceps', 'antebrazos'],
  ['0225', 'Curl boca abajo en banco inclinado', 'mancuernas', 'biceps'],
  ['0231', 'Curl inclinado hacia fuera', 'mancuernas', 'biceps', 'antebrazos'],
  ['0246', 'Curl de pie hacia fuera', 'mancuernas', 'biceps', 'antebrazos'],
  ['0232', 'Curl tumbado en polea baja', 'polea', 'biceps', 'antebrazos'],
  ['0238', 'Curl en cruz con poleas altas', 'polea', 'biceps'],
  ['0240', 'Curl martillo en banco predicador', 'mancuernas', 'biceps', 'antebrazos'],
  ['0249', 'Curl predicador con mancuernas', 'mancuernas', 'biceps', 'antebrazos'],
  ['0252', 'Curl Zottman en banco predicador', 'mancuernas', 'biceps', 'antebrazos'],
  ['0255', 'Curl sentado en fitball', 'mancuernas', 'biceps', 'abdomen'],
  ['0190', 'Press de banca con agarre invertido', 'barra', 'triceps', 'pecho', 'hombros'],
  ['0175', 'Press JM', 'barra', 'triceps', 'pecho', 'hombros'],
  ['0174', 'Extensión de tríceps inclinado con barra', 'barra', 'triceps'],
  ['0170', 'Extensión de tríceps declinado con barra EZ', 'barra', 'triceps'],
  ['0169', 'Extensión de tríceps declinado con mancuernas', 'mancuernas', 'triceps'],
  ['0209', 'Extensión de tríceps inclinado con mancuernas', 'mancuernas', 'triceps'],
  ['0182', 'Extensión de tríceps cruzada', 'mancuernas', 'triceps'],
  ['0186', 'Extensión de tríceps tumbado a una mano', 'mancuernas', 'triceps'],
  ['0194', 'Extensión sobre la cabeza sentado', 'mancuernas', 'triceps'],
  ['0198', 'Extensión sobre la cabeza de pie', 'mancuernas', 'triceps', 'abdomen'],
  ['0197', 'Patada de tríceps de pie a dos manos', 'mancuernas', 'triceps', 'hombros'],
  ['0164', 'Extensión de tríceps inclinado en polea', 'polea', 'triceps'],
  ['0176', 'Extensión concentrada de tríceps en polea', 'polea', 'triceps'],
  ['0177', 'Extensión de tríceps de rodillas en polea', 'polea', 'triceps'],
  ['0199', 'Extensión sobre la cabeza en polea baja', 'polea', 'triceps'],
  ['0202', 'Extensión de tríceps con toalla', 'corporal', 'triceps'],
  ['0113', 'Plancha lateral', 'corporal', 'abdomen', 'gluteos', 'hombros'],
  ['0027', 'Vacío abdominal a cuatro patas', 'corporal', 'abdomen'],
  ['0208', 'Inclinación lateral en fitball', 'fitball', 'abdomen'],
  ['0290', 'Crunch con piernas en fitball', 'fitball', 'abdomen'],
  ['0285', 'Rueda abdominal de pie con barra', 'barra', 'abdomen', 'lumbar', 'hombros'],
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
export const isUnloaded = (e: Exercise) =>
  e.primary === 'cardio' || e.equipment === 'corporal' || e.equipment === 'banda' || e.equipment === 'fitball'

/** Lo que se cuenta en cada serie. Se guarda siempre en el campo de repeticiones. */
export type Measure = 'reps' | 'segundos' | 'minutos'
const TIMED: Record<string, Measure> = {
  ...Object.fromEntries(['g01', 'g15', 'g45', '0001', '0002', '0027', '0113'].map((id) => [id, 'segundos' as const])),
  ...Object.fromEntries(['g60', 'g61', 'g62', 'g63', 'g64', 'g65'].map((id) => [id, 'minutos' as const])),
}
export const measureOf = (id: string): Measure => TIMED[id] ?? 'reps'
export const MEASURE: Record<Measure, { word: string; short: string; record: string }> = {
  reps: { word: 'repeticiones', short: 'reps', record: 'Más repeticiones' },
  segundos: { word: 'segundos', short: 's', record: 'Más tiempo' },
  minutos: { word: 'minutos', short: 'min', record: 'Más tiempo' },
}

/** Exigen técnica o fuerza previas: no se proponen a principiantes. */
export const HARD = new Set(
  ('0099 0087 0090 0091 0138 0161 0128 0114 0054 0172 0193 0028 0296 0151 0286 0101 0125 0132 0139 0141 0175 0190 0182 0285 0278 0072 0069 ' +
    'g05 g08 g10 g21 g22 g31 g32 g37 g38 g46 g51').split(' '),
)
const EASY = new Set('g01 g13 g14 g23 g24 g26 g27 g33 g34 g36 g50 g53 g64 g29 0105 0109 0111 0158 0270 0277 0291 0018 0224 0243 0205 0206 0098 0025'.split(' '))
export const difficultyOf = ({ id, equipment }: Exercise) =>
  HARD.has(id) ? 'Difícil' : EASY.has(id) || equipment === 'maquina' ? 'Fácil' : 'Media'

export interface ExerciseFilter {
  query: string
  muscle: Muscle | ''
  equipment: Equipment | ''
}

/** Otros nombres con los que se busca lo mismo. */
const ALSO: [name: RegExp, words: string][] = [
  [/sentadilla/, 'squat'],
  [/sentadilla sin peso/, 'libre'],
  [/peso muerto/, 'deadlift'],
  [/press de banca/, 'bench press'],
  [/dominadas/, 'pull up chin up'],
  [/flexiones/, 'push up lagartija'],
  [/zancada/, 'lunge estocada desplante'],
  [/crunch|abdominal/, 'sit up abdominal'],
  [/remo sentado en polea/, 'gironda'],
  [/press de triceps tumbado/, 'press frances'],
  [/contractora/, 'peck deck mariposa'],
  [/pajaro|elevaciones laterales/, 'vuelos'],
  [/abduccion/, 'abductor'],
  [/aduccion/, 'aductor'],
  [/gemelo/, 'soleo pantorrilla'],
  [/cinta/, 'caminar andar'],
  [/bicicleta estatica/, 'spinning'],
  [/^escaladora$/, 'step escalera'],
  [/giro|lateral|bicicleta|cruzado/, 'oblicuo'],
]
const ALSO_MUSCLE: Partial<Record<Muscle, string>> = {
  espalda: 'dorsal', hombros: 'deltoides', biceps: 'brazo', triceps: 'brazo', abdomen: 'abdominal core',
  cuadriceps: 'pierna muslo', isquios: 'pierna femoral', gluteos: 'pierna', gemelos: 'pierna', aductores: 'pierna',
}
/** Lo que se mira al buscar, preparado una sola vez: se recorre entero en cada tecla. */
let texts: Map<string, { name: string; all: string }> | undefined
const searchTexts = () =>
  (texts ??= new Map(
    EXERCISES.map(({ id, name, primary, equipment }) => {
      const text = plain(name)
      const also = ALSO.flatMap(([pattern, words]) => (pattern.test(text) ? [words] : []))
      const material = equipment === 'mancuernas' ? 'pesas' : ''
      return [id, { name: text, all: [text, plain(MUSCLES[primary]), plain(EQUIPMENT[equipment]), material, ALSO_MUSCLE[primary], ...also].join(' ') }]
    }),
  ))

/** Busca por palabras sueltas, sin tener en cuenta tildes ni el orden. Primero, los que lo llevan en el nombre. */
export function filterExercises({ query, muscle, equipment }: ExerciseFilter): Exercise[] {
  return EXERCISES.filter((e) => {
    if (equipment && e.equipment !== equipment) return false
    if (muscle && e.primary !== muscle && !e.secondary.includes(muscle)) return false
    return hasWords(searchTexts().get(e.id)!.all, query)
  }).sort(
    (a, b) =>
      // Al filtrar por músculo, primero los que lo trabajan como principal.
      (muscle ? Number(b.primary === muscle) - Number(a.primary === muscle) : 0) ||
      (query.trim() ? Number(hasWords(searchTexts().get(b.id)!.name, query)) - Number(hasWords(searchTexts().get(a.id)!.name, query)) : 0),
  )
}

/** Hasta tres que trabajan lo mismo, cada uno con otro material. */
export function similarTo(exercise: Exercise): Exercise[] {
  const shared = (e: Exercise) => e.secondary.filter((m) => exercise.secondary.includes(m)).length
  const found = EXERCISES.filter((e) => e.id !== exercise.id && e.primary === exercise.primary && (!HARD.has(e.id) || HARD.has(exercise.id)))
    .sort((a, b) => shared(b) - shared(a))
  const varied = found.filter((e, i) => e.equipment !== exercise.equipment && found.findIndex((x) => x.equipment === e.equipment) === i)
  return [...new Set([...varied, ...found])].slice(0, 3)
}
