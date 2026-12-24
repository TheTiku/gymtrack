import { INK, Mirror, model, type PhotoModels } from './art'

export const GIMNASIO: PhotoModels = {
  mancuerna: model('Mancuerna', '#C6F135', <g transform="rotate(-35 50 50)">
    <rect x="28" y="45" width="44" height="10" fill="#9AA3B5" />
    <Mirror><rect x="22" y="26" width="13" height="48" rx="5" fill={INK} /><rect x="22" y="26" width="5" height="48" rx="2.5" fill="#4A475E" /><rect x="12" y="34" width="11" height="32" rx="4.5" fill="#35324A" /><rect x="6" y="45" width="7" height="10" rx="2" fill="#9AA3B5" /></Mirror>
  </g>),
  pesa_rusa: model('Pesa rusa', '#FF6B9A', <>
    <path d="M36 46C28 14 72 14 64 46" fill="none" stroke={INK} strokeWidth="9" strokeLinecap="round" />
    <circle cx="50" cy="60" r="26" fill={INK} /><path d="M36 84H64V87Q50 90 36 87Z" fill={INK} />
    <circle cx="50" cy="60" r="14" fill="#C6F135" /><path d="M32 52Q35 44 42 40" stroke="#6A6780" strokeWidth="4" fill="none" strokeLinecap="round" />
    <path d="M52 51L44 62H50L48 69L56 58H50Z" fill={INK} />
  </>),
  disco: model('Disco', '#A5B4FF', <>
    <circle cx="50" cy="50" r="36" fill="#D62F4B" /><circle cx="50" cy="50" r="30" fill="none" stroke="#FF6E85" strokeWidth="3" />
    <circle cx="50" cy="50" r="14" fill="#B3BAC9" /><circle cx="50" cy="50" r="6" fill={INK} />
    <Mirror><rect x="20" y="46" width="12" height="8" rx="4" fill="#7E1629" /></Mirror>
    <rect x="46" y="20" width="8" height="12" rx="4" fill="#7E1629" /><rect x="46" y="68" width="8" height="12" rx="4" fill="#7E1629" />
  </>),
  biceps: model('Bíceps', '#7C8CFF', <>
    <path d="M30 12C38 8 48 12 49 20C50 26 46 29 41 29C42 36 43 40 45 44C54 34 74 36 82 50C90 66 82 84 62 88C44 92 24 88 18 78C14 66 18 34 30 12Z" fill="#EDB98A" />
    <path d="M45 44C42 48 41 53 42 57M82 50C88 66 82 84 62 88C44 92 24 88 18 78C34 84 66 84 82 50Z" fill="#D29A68" />
    <path d="M45 44C41 48 40 54 42 58" fill="none" stroke="#B57D4D" strokeWidth="3" strokeLinecap="round" />
    <path d="M41 29L33 27M42 21L34 19" stroke="#B57D4D" strokeWidth="2.6" strokeLinecap="round" />
    <path d="M66 28L69 20M77 33L83 26M56 28L54 21" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" />
  </>),
  fuego: model('Fuego', '#2B2745', <>
    <path d="M52 8C56 26 80 34 80 60C80 78 67 91 50 91S20 78 20 60C20 48 27 40 32 32C34 40 38 43 42 43C46 32 42 20 52 8Z" fill="#FF5A2B" />
    <path d="M52 36C54 48 68 52 68 67C68 79 60 87 50 87S32 79 32 67C32 60 36 56 39 51C41 55 44 57 46 57C49 51 48 43 52 36Z" fill="#FFB020" />
    <path d="M51 60C52 66 59 69 59 76C59 82 55 86 50 86S41 82 41 76C41 70 48 68 51 60Z" fill="#FFF0A8" />
  </>),
  rayo: model('Rayo', '#7A3FF2', <>
    <path d="M60 8L22 56H46L38 92L78 42H53Z" fill="#FFD23F" stroke="#FFD23F" strokeWidth="4" strokeLinejoin="round" />
    <path d="M60 8L22 56H34L58 14Z" fill="#FFF0A8" />
  </>),
  trofeo: model('Trofeo', '#38BDF8', <>
    <Mirror><path d="M32 24H16C14 42 24 50 36 52" fill="none" stroke="#E09A12" strokeWidth="6" strokeLinecap="round" /></Mirror>
    <path d="M28 14H72C72 44 66 60 50 62C34 60 28 44 28 14Z" fill="#FFC93C" /><path d="M36 14H44C44 34 46 50 50 62C38 58 36 36 36 14Z" fill="#FFE79A" />
    <rect x="45" y="60" width="10" height="14" fill="#E09A12" /><rect x="32" y="73" width="36" height="13" rx="3" fill={INK} />
    <path d="M57 24L59.5 29.5L65 30L61 34L62 40L57 37L52 40L53 34L49 30L54.5 29.5Z" fill="#fff" />
  </>),
  medalla: model('Medalla', '#3DDC97', <>
    <path d="M26 6H46L56 40L42 46Z" fill="#D62F4B" /><path d="M74 6H54L44 40L58 46Z" fill="#FF5C75" />
    <circle cx="50" cy="62" r="27" fill="#E09A12" /><circle cx="50" cy="62" r="21" fill="#FFC93C" />
    <path d="M53 74H46.5V57L41 60V54L48 49.5H53Z" fill="#8F5A00" />
  </>),
  corona: model('Corona', '#C77DFF', <>
    <path d="M14 34L32 50L50 20L68 50L86 34L78 74H22Z" fill="#FFC93C" stroke="#FFC93C" strokeWidth="4" strokeLinejoin="round" />
    <path d="M50 20L68 50L86 34L78 74H50Z" fill="#F0A81E" /><rect x="20" y="70" width="60" height="11" rx="3" fill="#D98B0B" />
    <circle cx="14" cy="31" r="5.5" fill="#FF5C75" /><circle cx="86" cy="31" r="5.5" fill="#FF5C75" /><circle cx="50" cy="17" r="6" fill="#38BDF8" />
    <path d="M50 52L57 60L50 68L43 60Z" fill="#fff" />
  </>),
  montana: model('Montaña', '#FFB98A', <>
    <circle cx="70" cy="30" r="12" fill="#FFF0A8" />
    <path d="M46 100L76 46L110 100Z" fill="#4B6CB7" /><path d="M-6 100L40 26L86 100Z" fill="#2B3A67" />
    <path d="M40 26L55 50L47 46L41 54L34 46L25 50Z" fill="#fff" /><path d="M76 46L85 60L78 58L72 63L67 62Z" fill="#fff" />
    <path d="M40 26V8" stroke={INK} strokeWidth="2.6" /><path d="M40 8L55 13L40 19Z" fill="#FF4D4D" />
  </>),
  corazon: model('Corazón', '#FFD0DC', <>
    <path d="M50 86C22 66 10 52 12 36C14 18 38 12 50 30C62 12 86 18 88 36C90 52 78 66 50 86Z" fill="#F0365A" />
    <path d="M22 36C23 29 28 25 34 25" stroke="#FF93A9" strokeWidth="5" fill="none" strokeLinecap="round" />
    <path d="M10 53H34L41 40L51 66L58 48L62 53H90" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
  </>),
  guante: model('Guante de boxeo', '#98C7FF', <>
    <path d="M30 60C20 50 16 20 40 14C62 8 82 16 82 38C82 50 76 58 72 64L70 72H36Z" fill="#E8283F" />
    <path d="M34 62C18 60 14 42 24 38C34 36 40 44 52 44C58 44 58 53 52 55C46 58 40 58 34 62Z" fill="#FF5A6E" stroke="#A81528" strokeWidth="2.4" />
    <rect x="33" y="70" width="40" height="18" rx="4" fill="#fff" /><rect x="33" y="76" width="40" height="5" fill={INK} />
    <path d="M52 22C62 20 72 25 73 34" stroke="#FF9AA8" strokeWidth="4" fill="none" strokeLinecap="round" />
  </>),
}
