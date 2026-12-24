import { Eyes, INK, Mirror, model, type PhotoModels } from './art'

const SKIN = '#EDB98A'
const Smile = ({ y }: { y: number }) => <path d={`M43 ${y}Q50 ${y + 7} 57 ${y}`} stroke={INK} strokeWidth="2.6" fill="none" strokeLinecap="round" />

export const PERSONAJES: PhotoModels = {
  robot: model('Robot', '#38BDF8', <>
    <path d="M50 24V12" stroke="#5D6780" strokeWidth="4" /><circle cx="50" cy="10" r="5.5" fill="#FF4D6A" />
    <Mirror><rect x="10" y="44" width="12" height="20" rx="4" fill="#5D6780" /></Mirror><rect x="18" y="24" width="64" height="56" rx="15" fill="#D5DBE8" /><rect x="25" y="33" width="50" height="28" rx="12" fill={INK} />
    <Mirror><rect x="33" y="40" width="9" height="13" rx="4.5" fill="#C6F135" /></Mirror><path d="M38 70H62" stroke="#5D6780" strokeWidth="6" strokeLinecap="round" strokeDasharray="0.1 8" />
    <path d="M36 80H64V86H36ZM20 100C20 88 34 86 50 86S80 88 80 100Z" fill="#98A3BA" />
  </>),
  ninja: model('Ninja', '#E8283F', <>
    <path d="M72 30L94 20L90 32L98 38L76 40Z" fill="#7E1629" /><path d="M10 104C12 84 30 78 50 78S88 84 90 104Z" fill="#2B2940" /><circle cx="50" cy="46" r="32" fill="#2B2940" />
    <path d="M22 42Q50 34 78 42V54Q50 60 22 54Z" fill={SKIN} /><path d="M20 30Q50 20 80 30V39Q50 30 20 39Z" fill="#7E1629" />
    <Eyes y={48} gap={13} r={4} /><path d="M29 42L43 45M71 42L57 45" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />
  </>),
  astronauta: model('Astronauta', '#2B2745', <>
    <path d="M12 20H12.1M84 14H84.1M90 46H90.1M8 58H8.1M68 8H68.1M28 8H28.1" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" />
    <path d="M12 104C12 84 28 78 50 78S88 84 88 104Z" fill="#fff" /><rect x="40" y="86" width="20" height="14" rx="3" fill="#38BDF8" /><Mirror><rect x="12" y="38" width="12" height="20" rx="5" fill="#B3BAC9" /></Mirror>
    <circle cx="50" cy="48" r="34" fill="#fff" /><rect x="25" y="29" width="50" height="38" rx="18" fill="#1D3E73" /><path d="M31 48C31 32 69 32 69 48S31 66 31 48Z" fill={SKIN} />
    <Eyes y={47} gap={9} r={3} /><Smile y={53} /><path d="M32 40Q35 33 42 32" stroke="#fff" strokeWidth="3.6" fill="none" strokeLinecap="round" />
  </>),
  superheroe: model('Superhéroe', '#FFC93C', <>
    <path d="M4 104C6 80 26 72 50 76C74 72 94 80 96 104Z" fill="#E8283F" /><path d="M20 104C22 84 34 78 50 78S78 84 80 104Z" fill="#1787D9" /><path d="M50 84L60 88L50 102L40 88Z" fill="#FFC93C" />
    <path d="M42 62H58V76Q50 84 42 76Z" fill="#D29A68" /><rect x="30" y="20" width="40" height="50" rx="19" fill={SKIN} />
    <path d="M28 42C24 16 40 10 54 11C70 12 76 26 72 42C68 34 66 28 58 26C54 34 44 30 38 28C32 32 30 36 28 42Z" fill={INK} />
    <path d="M28 41Q39 36 50 42Q61 36 72 41C72 54 58 56 50 48C42 56 28 54 28 41Z" fill="#1787D9" /><Mirror><ellipse cx="40" cy="45.5" rx="5" ry="3.6" fill="#fff" /><circle cx="41" cy="45.5" r="2" fill={INK} /></Mirror><Smile y={59} />
  </>),
  pirata: model('Pirata', '#98E2C6', <>
    <path d="M12 104C12 86 30 78 50 78S88 86 88 104Z" fill="#fff" /><path d="M14 92H86M20 84H80" stroke="#E8283F" strokeWidth="4.5" /><rect x="29" y="24" width="42" height="50" rx="20" fill={SKIN} />
    <path d="M29 52C30 72 40 82 50 82S70 72 71 52C64 60 58 58 50 58S36 60 29 52Z" fill="#7A3B1E" /><path d="M44 65Q50 70 56 65Z" fill="#fff" />
    <path d="M28 38L72 50" stroke={INK} strokeWidth="2.6" /><ellipse cx="60" cy="47" rx="7.5" ry="7" fill={INK} /><circle cx="41" cy="48" r="3" fill={INK} />
    <path d="M8 38C16 32 20 12 50 10C80 12 84 32 92 38C78 34 64 38 50 38S22 34 8 38Z" fill={INK} /><circle cx="50" cy="22" r="6" fill="#fff" /><rect x="46.5" y="25" width="7" height="6" rx="1.5" fill="#fff" /><path d="M47.5 22H47.6M52.5 22H52.6" stroke={INK} strokeWidth="3" strokeLinecap="round" />
  </>),
  mago: model('Mago', '#5E3FD0', <>
    <path d="M10 104C12 86 30 80 50 80S88 86 90 104Z" fill="#2B2745" /><rect x="31" y="34" width="38" height="38" rx="18" fill={SKIN} />
    <path d="M30 54C28 78 40 98 50 98S72 78 70 54C64 62 58 59 50 59S36 62 30 54Z" fill="#EEF1F6" /><path d="M50 60C44 57 36 60 34 66C42 68 47 67 50 63C53 67 58 68 66 66C64 60 56 57 50 60Z" fill="#fff" />
    <Eyes y={50} gap={9} r={3} /><path d="M12 42C28 34 72 34 88 42C76 48 24 48 12 42Z" fill="#1787D9" /><path d="M28 39C36 26 42 14 58 2C58 14 66 26 72 39Q50 34 28 39Z" fill="#1787D9" />
    <path d="M52 18L54 23L59 23.5L55 27L56.5 32L52 29L47.5 32L49 27L45 23.5L50 23Z" fill="#FFD23F" /><path d="M38 32H38.1M63 33H63.1" stroke="#FFD23F" strokeWidth="4" strokeLinecap="round" />
  </>),
  vikingo: model('Vikingo', '#FF8A5C', <>
    <path d="M12 104C12 86 30 78 50 78S88 86 88 104Z" fill="#7A4826" /><Mirror><path d="M26 32C12 32 4 22 8 6C14 16 22 18 32 18Z" fill="#FFF1D6" /></Mirror><rect x="29" y="26" width="42" height="46" rx="19" fill={SKIN} />
    <path d="M28 48C26 74 38 94 50 94S74 74 72 48C66 58 58 56 50 56S34 58 28 48Z" fill="#E7A83E" /><path d="M43 64Q50 71 57 64Z" fill="#fff" /><path d="M38 76V86M62 76V86" stroke="#C4841C" strokeWidth="3" strokeLinecap="round" />
    <Eyes y={48} gap={10} r={3.2} /><path d="M24 40C22 10 78 10 76 40Z" fill="#98A3BA" /><rect x="22" y="34" width="56" height="8" rx="4" fill="#5D6780" /><path d="M46 14H54V48Q50 52 46 48Z" fill="#5D6780" />
  </>),
  fantasma: model('Fantasma', '#2F2A5A', <>
    <path d="M18 92V48C18 26 32 12 50 12S82 26 82 48V92L71 82L61 92L50 82L39 92L29 82Z" fill="#fff" strokeLinejoin="round" stroke="#fff" strokeWidth="3" />
    <Mirror><ellipse cx="38" cy="46" rx="5" ry="7" fill={INK} /><circle cx="39.5" cy="43" r="1.8" fill="#fff" /><ellipse cx="29" cy="58" rx="4.5" ry="3" fill="#FFB3C7" /></Mirror><ellipse cx="50" cy="62" rx="6" ry="8" fill={INK} /><path d="M45 66Q50 62 55 66Q53 70 50 70T45 66Z" fill="#FF5C75" />
  </>),
  extraterrestre: model('Extraterrestre', '#7A3FF2', <>
    <Mirror><path d="M40 20L30 8" stroke="#5CC456" strokeWidth="4" strokeLinecap="round" /><circle cx="29" cy="8" r="5" fill="#C6F135" /></Mirror><path d="M34 104C34 88 40 82 50 82S66 88 66 104Z" fill="#5CC456" />
    <path d="M50 14C76 14 88 32 84 50C80 70 62 88 50 88S20 70 16 50C12 32 24 14 50 14Z" fill="#7BD66B" /><Mirror><ellipse cx="34" cy="50" rx="9" ry="14" transform="rotate(-28 34 50)" fill={INK} /><circle cx="33" cy="44" r="3.4" fill="#fff" /></Mirror><Smile y={73} />
  </>),
  monstruo: model('Monstruo', '#FFD166', <>
    <Mirror><path d="M26 26L18 4L40 18Z" fill="#fff" strokeLinejoin="round" stroke="#fff" strokeWidth="2" /></Mirror>
    <path d="M50 14C74 14 84 32 84 54V100H16V54C16 32 26 14 50 14Z" fill="#1FB6A6" /><circle cx="50" cy="42" r="17" fill="#fff" /><circle cx="50" cy="43" r="9" fill="#7A3FF2" /><circle cx="50" cy="43" r="5" fill={INK} /><circle cx="53" cy="39" r="2.6" fill="#fff" />
    <path d="M28 66H72C70 84 62 90 50 90S30 84 28 66Z" fill={INK} /><path d="M32 66H42L37 75ZM58 66H68L63 75Z" fill="#fff" /><path d="M38 84Q50 74 62 84Q56 90 50 90T38 84Z" fill="#FF5C75" />
  </>),
  dragon: model('Dragón', '#FF6B9A', <>
    <Mirror><path d="M30 28L18 4L42 18Z" fill="#FFE79A" /><path d="M22 44L4 36L8 50L2 58L20 62Z" fill="#1F8A4C" /></Mirror><path d="M50 4L57 16H43ZM50 14L59 28H41Z" fill="#FFB020" />
    <path d="M50 18C70 18 80 32 78 48C77 58 72 62 72 72C72 86 62 92 50 92S28 86 28 72C28 62 23 58 22 48C20 32 30 18 50 18Z" fill="#3FB868" /><path d="M32 68C32 56 68 56 68 68C70 84 60 90 50 90S30 84 32 68Z" fill="#A6E39B" />
    <Eyes y={46} gap={14} r={4.6} /><Mirror><ellipse cx="43" cy="67" rx="2.6" ry="3.4" fill="#1F6E3B" /></Mirror><path d="M38 78Q50 86 62 78" stroke="#1F6E3B" strokeWidth="2.8" fill="none" strokeLinecap="round" /><path d="M41 79.5L44 86L47 81.5ZM59 79.5L56 86L53 81.5Z" fill="#fff" />
  </>),
  unicornio: model('Unicornio', '#C9B6FF', <>
    <Mirror><path d="M28 38L26 14L42 26Z" fill="#fff" /><path d="M30 32L30 21L37 27Z" fill="#FFB3C7" /></Mirror><path d="M50 0L57 28H43Z" fill="#FFC93C" /><path d="M46.5 14L54 11M44.5 22L56 18" stroke="#E09A12" strokeWidth="2.2" />
    <path d="M50 22C68 22 76 34 75 48C74 58 68 64 67 74C66 86 58 92 50 92S34 86 33 74C32 64 26 58 25 48C24 34 32 22 50 22Z" fill="#fff" />
    <path d="M50 22C40 20 24 24 18 40C14 54 20 60 14 72C26 70 32 60 30 48C34 48 42 40 50 22Z" fill="#FF6B9A" /><path d="M50 22C58 20 66 24 68 34C60 36 52 32 50 22Z" fill="#38BDF8" /><path d="M46 24C36 26 26 36 24 52C20 44 26 28 46 24Z" fill="#7A3FF2" />
    <ellipse cx="50" cy="78" rx="15" ry="11" fill="#FFD9E4" /><Eyes y={54} gap={14} r={4} /><Mirror><ellipse cx="45" cy="75" rx="1.8" ry="2.4" fill="#D9557C" /></Mirror><path d="M45 82Q50 86 55 82" stroke="#D9557C" strokeWidth="2.4" fill="none" strokeLinecap="round" />
  </>),
}
