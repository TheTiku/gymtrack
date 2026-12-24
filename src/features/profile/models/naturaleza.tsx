import { Eyes, INK, Mirror, model, type PhotoModels } from './art'

const Smile = ({ y }: { y: number }) => <path d={`M43 ${y}Q50 ${y + 7} 57 ${y}`} stroke={INK} strokeWidth="2.6" fill="none" strokeLinecap="round" />
const STARS = 'M14 24H14.1M84 18H84.1M88 60H88.1M10 66H10.1M66 8H66.1M34 90H34.1M76 86H76.1'

export const NATURALEZA: PhotoModels = {
  sol: model('Sol', '#38BDF8', <>
    {Array.from({ length: 12 }, (_, i) => <path key={i} d="M50 6L56 22H44Z" fill="#FF9F1C" transform={`rotate(${i * 30} 50 50)`} />)}
    <circle cx="50" cy="50" r="29" fill="#FFD23F" /><Mirror><ellipse cx="33" cy="56" rx="4" ry="2.8" fill="#FF8A5C" /></Mirror><Eyes y={48} gap={10} r={3.6} /><Smile y={56} />
  </>),
  luna: model('Luna', '#2B2745', <>
    <path d={STARS} stroke="#fff" strokeWidth="3.6" strokeLinecap="round" /><path d="M60 12A40 40 0 1 0 86 68A34 34 0 0 1 60 12Z" fill="#FFE79A" />
    <circle cx="32" cy="38" r="5" fill="#F2CB62" /><circle cx="28" cy="62" r="3.6" fill="#F2CB62" /><circle cx="50" cy="78" r="5.5" fill="#F2CB62" /><path d="M38 52Q42 56 46 52" stroke={INK} strokeWidth="2.6" fill="none" strokeLinecap="round" /><path d="M42 64Q48 67 52 62" stroke={INK} strokeWidth="2.6" fill="none" strokeLinecap="round" />
    <path d="M74 26L77 33L84 34L79 39L80 46L74 42L68 46L69 39L64 34L71 33Z" fill="#FFD23F" />
  </>),
  planeta: model('Planeta', '#3A2A78', <>
    <path d={STARS} stroke="#fff" strokeWidth="3.6" strokeLinecap="round" /><circle cx="50" cy="50" r="26" fill="#FF8A5C" /><path d="M26 41Q50 50 74 41M25 55Q50 66 75 55" stroke="#FFC09E" strokeWidth="5" fill="none" /><path d="M58 25A26 26 0 0 1 58 75A40 40 0 0 0 58 25Z" fill="#D9603A" />
    <path d="M26 58C10 66 4 72 8 76C16 82 90 44 93 32C94 26 84 28 73 36" stroke="#FFD23F" strokeWidth="5.5" fill="none" strokeLinecap="round" />
  </>),
  cohete: model('Cohete', '#5561C9', <>
    <path d={STARS} stroke="#fff" strokeWidth="3.6" strokeLinecap="round" />
    <g transform="rotate(35 50 50)"><path d="M42 74H58L50 98Z" fill="#FF9F1C" /><path d="M46 74H54L50 88Z" fill="#FFF0A8" /><Mirror><path d="M34 50L20 70V78L36 72Z" fill="#E8283F" /></Mirror><path d="M50 4C66 18 70 48 62 76H38C30 48 34 18 50 4Z" fill="#fff" /><path d="M50 4C57 10 61.5 18 64 27H36C38.5 18 43 10 50 4Z" fill="#E8283F" /><circle cx="50" cy="44" r="9.5" fill="#38BDF8" stroke="#98A3BA" strokeWidth="4" /><path d="M37.5 68H62.5" stroke="#98A3BA" strokeWidth="4" /></g>
  </>),
  arcoiris: model('Arcoíris', '#BFE8FF', <>
    <g fill="none" strokeWidth="7.5"><path d="M14 72A36 36 0 0 1 86 72" stroke="#E8283F" /><path d="M21 72A29 29 0 0 1 79 72" stroke="#FF9F1C" /><path d="M28 72A22 22 0 0 1 72 72" stroke="#FFD23F" /><path d="M35 72A15 15 0 0 1 65 72" stroke="#3FB868" /><path d="M42 72A8 8 0 0 1 58 72" stroke="#5561C9" /></g>
    <Mirror><path d="M12 82C4 82 4 70 13 70C14 60 28 60 30 68C40 67 42 82 32 82Z" fill="#fff" /></Mirror>
  </>),
  tormenta: model('Tormenta', '#5D6780', <>
    <path d="M56 50L38 74H49L43 94L66 66H54Z" fill="#FFD23F" strokeLinejoin="round" stroke="#FFD23F" strokeWidth="2" /><path d="M24 74L20 84M78 70L74 80" stroke="#7FDBFF" strokeWidth="4.5" strokeLinecap="round" />
    <path d="M26 62C8 62 8 38 26 38C28 18 56 14 64 30C82 26 92 42 86 53C84 60 78 62 72 62Z" fill="#EEF1F6" /><Eyes y={45} gap={10} r={3.4} /><path d="M44 55Q50 50 56 55" stroke={INK} strokeWidth="2.6" fill="none" strokeLinecap="round" />
  </>),
  arbol: model('Árbol', '#FFD166', <>
    <ellipse cx="50" cy="98" rx="60" ry="16" fill="#7BD66B" /><path d="M45 56H55L59 90H41Z" fill="#8A5230" /><path d="M50 64L62 54" stroke="#8A5230" strokeWidth="4.5" strokeLinecap="round" />
    <path d="M50 8C62 6 70 14 70 22C82 22 90 34 84 46C82 58 70 62 62 58C56 64 44 64 38 58C30 62 18 58 16 46C10 34 18 22 30 22C30 14 38 6 50 8Z" fill="#2F9E55" /><path d="M28 34Q32 28 38 30M54 18Q60 16 63 22" stroke="#5CC97F" strokeWidth="4" fill="none" strokeLinecap="round" />
    <circle cx="32" cy="46" r="4.5" fill="#E8283F" /><circle cx="54" cy="34" r="4.5" fill="#E8283F" /><circle cx="70" cy="46" r="4.5" fill="#E8283F" />
  </>),
  cactus: model('Cactus', '#FF8FB4', <>
    <path d="M22 50V40M22 40C22 56 26 60 40 60M78 42V32M78 34C78 50 74 54 60 54" stroke="#2F9E55" strokeWidth="13" fill="none" strokeLinecap="round" /><path d="M36 76V28C36 10 64 10 64 28V76Z" fill="#3FB868" />
    <path d="M43 22V30M57 22V30M43 64V70M57 64V70" stroke="#1F6E3B" strokeWidth="2.6" strokeLinecap="round" /><path d="M50 16C42 14 42 4 50 6C58 4 58 14 50 16Z" fill="#FFD23F" />
    <Eyes y={42} gap={7} r={3} /><path d="M45 50Q50 56 55 50" stroke={INK} strokeWidth="2.6" fill="none" strokeLinecap="round" /><path d="M28 72H72L67 96H33Z" fill="#E5703C" /><rect x="25" y="70" width="50" height="9" rx="3" fill="#FF8A5C" />
  </>),
  flor: model('Flor', '#3DDC97', <>
    <path d="M50 60V104" stroke="#1F8A4C" strokeWidth="6" /><path d="M50 92C36 92 28 84 28 76C40 76 50 82 50 92Z" fill="#1F8A4C" />
    {Array.from({ length: 8 }, (_, i) => <ellipse key={i} cx="50" cy="20" rx="10" ry="16" fill={i % 2 ? '#FFE3EC' : '#fff'} transform={`rotate(${i * 45} 50 44)`} />)}
    <circle cx="50" cy="44" r="16" fill="#FFC93C" /><Eyes y={42} gap={6} r={2.6} /><path d="M45 48Q50 54 55 48" stroke={INK} strokeWidth="2.4" fill="none" strokeLinecap="round" />
  </>),
  ola: model('Ola', '#FFB98A', <>
    <circle cx="74" cy="26" r="12" fill="#FFF0A8" /><path d="M-4 104V62C6 30 32 14 56 22C74 28 78 44 70 54C66 46 56 42 48 48C38 56 44 74 62 78C78 82 92 78 104 74V104Z" fill="#1787D9" />
    <path d="M6 70C14 42 34 28 54 32M18 82C20 62 26 50 36 44" stroke="#7FC8FF" strokeWidth="4" fill="none" strokeLinecap="round" /><path d="M56 22C74 28 78 44 70 54C67 48 62 45 57 45C64 40 64 32 56 22Z" fill="#fff" /><path d="M0 94Q14 84 28 94T56 94T84 94T112 94" stroke="#fff" strokeWidth="4" fill="none" />
  </>),
  volcan: model('Volcán', '#2F2A5A', <>
    <path d="M44 26C38 16 42 8 50 4C52 10 60 12 58 26Z" fill="#FF9F1C" /><path d="M30 22H30.1M70 18H70.1M24 36H24.1M78 34H78.1" stroke="#FF6B4A" strokeWidth="6.5" strokeLinecap="round" /><path d="M36 30H64L98 104H2Z" fill="#7A4A5A" />
    <path d="M36 30H64L72 48C68 58 62 46 58 56C55 72 48 68 46 54C42 44 34 58 28 47Z" fill="#FF5A2B" /><path d="M40 30H60L62 38Q50 46 38 38Z" fill="#FFC93C" /><Eyes y={78} gap={12} r={3.6} /><Smile y={85} />
  </>),
  copo: model('Copo de nieve', '#1787D9', <g stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none">
    {Array.from({ length: 6 }, (_, i) => <path key={i} d="M50 50V13M50 24L41 16M50 24L59 16M50 37L42 30M50 37L58 30" transform={`rotate(${i * 60} 50 50)`} />)}
    <circle cx="50" cy="50" r="6" fill="#BFE8FF" stroke="none" />
  </g>),
}
