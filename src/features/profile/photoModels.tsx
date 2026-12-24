import type { ReactNode } from 'react'

// Ilustraciones propias, sobre un lienzo de 100 × 100 que luego se recorta en círculo.

const INK = '#1F1D2B'

const Art = ({ bg, children }: { bg: string; children: ReactNode }) => (
  <svg viewBox="0 0 100 100" className="size-full" aria-hidden>
    <rect width="100" height="100" fill={bg} />
    {children}
  </svg>
)

// ---------- Personas ----------

const HAIR = {
  corto: { front: 'M29 43C25 20 38 12 52 13C67 13 75 25 71 43C69 37 67 33 63 30C52 34 41 33 35 30C32 34 30 38 29 43Z' },
  rapado: { front: 'M30 39C29 23 39 18 50 18S71 23 70 39C67 31 60 28 50 28S33 31 30 39Z' },
  tupe: { front: 'M29 42C26 30 28 22 35 20C38 9 62 6 73 17C70 19 71 21 71 23C74 29 73 36 71 42C69 35 66 31 62 29C50 31 40 30 35 28C32 32 30 37 29 42Z' },
  largo: {
    back: 'M25 46C21 10 79 10 75 46L78 80C70 84 64 82 62 78H38C36 82 30 84 22 80Z',
    front: 'M30 46C28 25 38 17 50 17S72 25 70 46C67 38 61 33 55 27C48 35 36 36 30 46Z',
  },
  coleta: {
    back: 'M62 18C84 12 93 32 85 62C80 58 78 42 66 36Z',
    front: 'M29 43C27 23 38 16 50 16S73 23 71 43C67 33 60 28 50 27S33 33 29 43Z',
  },
  mono: {
    back: 'M50 1A10 10 0 1 1 49.9 1Z',
    front: 'M29 43C27 23 38 16 50 16S73 23 71 43C67 33 60 28 50 27S33 33 29 43Z',
  },
  afro: {
    back: 'M50 4C70 2 82 18 79 32C84 44 76 56 68 56H32C24 56 16 44 21 32C18 18 30 2 50 4Z',
    front: 'M29 41C26 22 37 14 50 14S74 22 71 41C67 33 59 30 50 30S33 33 29 41Z',
  },
  rizado: {
    back: 'M50 6C58 3 66 8 68 14C77 16 80 26 76 33C82 41 79 52 74 58C78 66 72 74 65 73H35C28 74 22 66 26 58C21 52 18 41 24 33C20 26 23 16 32 14C34 8 42 3 50 6Z',
    front: 'M30 42C28 26 38 19 50 19S72 26 70 42C67 38 65 34 61 35C58 30 54 34 50 30C46 34 42 30 39 35C35 34 33 38 30 42Z',
  },
  velo: { back: 'M23 50C20 6 80 6 77 50C77 64 84 76 88 92C64 102 36 102 12 92C16 76 23 64 23 50Z' },
  calvo: {},
} satisfies Record<string, { back?: string; front?: string }>

interface Look {
  bg: string
  skin: string
  shade: string
  hair: keyof typeof HAIR
  hairColor: string
  top: string
  extra?: 'barba' | 'cinta' | 'gafas' | 'gorra' | 'bigote'
  extraColor?: string
}

function Person({ bg, skin, shade, hair, hairColor, top, extra, extraColor = '#fff' }: Look) {
  const { back, front }: { back?: string; front?: string } = HAIR[hair]
  const veiled = hair === 'velo'
  return (
    <Art bg={bg}>
      {back && !veiled && <path d={back} fill={hairColor} />}
      {/* hombros, cuello y camiseta de tirantes */}
      <path d="M8 104C8 84 24 77 42 74H58C76 77 92 84 92 104Z" fill={skin} />
      <path d="M41 58H59V75C59 82 41 82 41 75Z" fill={shade} />
      <path d="M26 104L30 77L38 75C41 89 59 89 62 75L70 77L74 104Z" fill={top} />
      {veiled ? (
        <>
          <path d={back} fill={hairColor} />
          <ellipse cx="50" cy="45" rx="18" ry="22" fill={skin} />
          <path d="M33 62C38 74 62 74 67 62C66 80 34 80 33 62Z" fill="#000" opacity=".12" />
        </>
      ) : (
        <>
          <circle cx="30" cy="47" r="5" fill={skin} />
          <circle cx="70" cy="47" r="5" fill={skin} />
          <rect x="30" y="20" width="40" height="49" rx="19.5" fill={skin} />
        </>
      )}
      {extra === 'barba' && (
        <path d="M30 45C29 63 38 72 50 72S71 63 70 45C68 53 63 54 58 52C53 50 47 50 42 52C37 54 32 53 30 45Z" fill={hairColor} />
      )}
      {front && <path d={front} fill={hairColor} />}
      {extra === 'cinta' && <path d="M29.5 33C42 28 58 28 70.5 33V41C58 35 42 35 29.5 41Z" fill={extraColor} />}
      {extra === 'gorra' && (
        <>
          <path d="M28 36C26 8 74 8 72 36Z" fill={extraColor} />
          <path d="M27 34C42 28 66 28 84 37C86 41 82 42 78 41C62 36 42 36 28 40Z" fill={extraColor} />
          <path d="M27 34C42 28 66 28 84 37C86 41 82 42 78 41C62 36 42 36 28 40Z" fill="#000" opacity=".22" />
        </>
      )}
      <circle cx="42" cy="46" r="2.6" fill={INK} />
      <circle cx="58" cy="46" r="2.6" fill={INK} />
      {extra !== 'gorra' && (
        <path d="M37.5 40.5Q42 38 46 40M54 40Q58 38 62.5 40.5" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" opacity=".7" />
      )}
      <path d="M50 48V53" stroke={shade} strokeWidth="2.6" strokeLinecap="round" />
      {extra === 'bigote' && <path d="M50 55C46 52 40 54 38 59C43 60 47 60 50 57.5C53 60 57 60 62 59C60 54 54 52 50 55Z" fill={hairColor} />}
      <path d={extra === 'bigote' ? 'M46 62Q50 64 54 62' : 'M43 58Q50 65 57 58Z'} fill={extra === 'bigote' ? 'none' : '#fff'} stroke={extra === 'bigote' ? INK : 'none'} strokeWidth="1.8" strokeLinecap="round" />
      {extra === 'gafas' && (
        <g fill="#fff" fillOpacity=".25" stroke={INK} strokeWidth="2.2">
          <circle cx="41" cy="46" r="7" />
          <circle cx="59" cy="46" r="7" />
          <path d="M48 45Q50 43.5 52 45M34 45L30 44M66 45L70 44" fill="none" />
        </g>
      )}
    </Art>
  )
}

// ---------- Animales ----------

const Eyes = ({ y, gap = 14, r = 3.4, color = INK }: { y: number; gap?: number; r?: number; color?: string }) => (
  <>
    {[50 - gap, 50 + gap].map((x) => (
      <g key={x}>
        <circle cx={x} cy={y} r={r} fill={color} />
        <circle cx={x + 1.1} cy={y - 1.2} r={r / 3} fill="#fff" />
      </g>
    ))}
  </>
)
/** Hocico: nariz y boca. */
const Snout = ({ y, color = INK }: { y: number; color?: string }) => (
  <>
    <path d={`M44 ${y}Q50 ${y - 3} 56 ${y}Q55 ${y + 6} 50 ${y + 7}Q45 ${y + 6} 44 ${y}Z`} fill={color} />
    <path d={`M50 ${y + 7}V${y + 10}M42 ${y + 10}Q46 ${y + 15} 50 ${y + 10}Q54 ${y + 15} 58 ${y + 10}`} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
  </>
)
/** Dibuja la mitad izquierda y su reflejo. */
const Mirror = ({ children }: { children: ReactNode }) => (
  <>
    {children}
    <g transform="matrix(-1 0 0 1 100 0)">{children}</g>
  </>
)

// ---------- Lista ----------

export type PhotoGroup = 'Personas' | 'Animales' | 'Gimnasio'
interface PhotoModel {
  label: string
  group: PhotoGroup
  art: ReactNode
}

const person = (label: string, look: Look): PhotoModel => ({ label, group: 'Personas', art: <Person {...look} /> })
const animal = (label: string, bg: string, art: ReactNode): PhotoModel => ({ label, group: 'Animales', art: <Art bg={bg}>{art}</Art> })
const gym = (label: string, bg: string, art: ReactNode): PhotoModel => ({ label, group: 'Gimnasio', art: <Art bg={bg}>{art}</Art> })

const LIGHT = { skin: '#FFD2B0', shade: '#EBAF87' }
const WARM = { skin: '#EDB98A', shade: '#D29A68' }
const TAN = { skin: '#C98B5E', shade: '#A96F45' }
const DARK = { skin: '#8D5636', shade: '#6F4027' }

/** La clave se guarda en el perfil: se pueden añadir, pero no cambiar ni quitar. */
export const PHOTO_MODELS: Record<string, PhotoModel> = {
  persona1: person('Pelo corto', { ...LIGHT, bg: '#7C8CFF', hair: 'corto', hairColor: '#5B3521', top: '#1F1D2B' }),
  persona2: person('Coleta', { ...WARM, bg: '#FF6B9A', hair: 'coleta', hairColor: '#3A2218', top: '#FFFFFF' }),
  persona3: person('Barba', { ...TAN, bg: '#C6F135', hair: 'rapado', hairColor: '#241812', top: '#2B3A67', extra: 'barba' }),
  persona4: person('Pelo afro', { ...DARK, bg: '#FFB020', hair: 'afro', hairColor: '#20140F', top: '#E8442E' }),
  persona5: person('Pelo largo', { ...LIGHT, bg: '#3DDC97', hair: 'largo', hairColor: '#E7A83E', top: '#7A3FF2' }),
  persona6: person('Cinta en el pelo', { ...DARK, bg: '#38BDF8', hair: 'rapado', hairColor: '#1B1210', top: '#FFFFFF', extra: 'cinta', extraColor: '#FF4D4D' }),
  persona7: person('Velo', { ...WARM, bg: '#FFB8A8', hair: 'velo', hairColor: '#2F6F73', top: '#2F6F73' }),
  persona8: person('Gafas', { ...LIGHT, bg: '#C77DFF', hair: 'tupe', hairColor: '#C4532A', top: '#17313E', extra: 'gafas' }),
  persona9: person('Pelo rizado', { ...TAN, bg: '#FF6B4A', hair: 'rizado', hairColor: '#2C1912', top: '#FFE08A' }),
  persona10: person('Gorra', { ...WARM, bg: '#98E2C6', hair: 'rapado', hairColor: '#3A2218', top: '#FF6B4A', extra: 'gorra', extraColor: '#2B3A67' }),
  persona11: person('Moño', { ...DARK, bg: '#A5B4FF', hair: 'mono', hairColor: '#20140F', top: '#C6F135' }),
  persona12: person('Bigote', { ...LIGHT, bg: '#FFD166', hair: 'calvo', hairColor: '#8A8F98', top: '#D62F4B', extra: 'bigote' }),

  gato: animal('Gato', '#7C8CFF', <>
    <Mirror><path d="M20 50L22 16Q23 12 27 15L46 29Z" fill="#FFA63D" /><path d="M26 34L27 22L37 30Z" fill="#FF8FA3" /></Mirror>
    <path d="M50 24C72 24 84 38 84 56S70 86 50 86S16 74 16 56S28 24 50 24Z" fill="#FFA63D" />
    <path d="M50 24V36M41 25L43 34M59 25L57 34" stroke="#D97712" strokeWidth="4" strokeLinecap="round" />
    <ellipse cx="50" cy="69" rx="18" ry="13" fill="#FFE7C7" />
    <Eyes y={53} gap={16} r={4.4} /><Snout y={62} color="#8A3B2A" />
    <path d="M12 60L28 63M12 70L28 68M88 60L72 63M88 70L72 68" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
  </>),
  perro: animal('Perro', '#3DDC97', <>
    <path d="M50 18C70 18 78 34 78 52S68 86 50 86S22 70 22 52S30 18 50 18Z" fill="#F3D3A2" />
    <path d="M52 18C72 18 79 36 77 54C64 56 55 46 52 18Z" fill="#A5683A" />
    <Mirror><path d="M34 20C20 16 10 30 12 50C13 62 22 64 26 54C29 44 30 32 34 20Z" fill="#7A4826" /></Mirror>
    <ellipse cx="50" cy="66" rx="17" ry="15" fill="#FFF3DF" />
    <path d="M45 72H55V79Q50 86 45 79Z" fill="#FF7A8A" />
    <Eyes y={47} gap={13} r={4} /><Snout y={59} />
  </>),
  conejo: animal('Conejo', '#FF8FB4', <>
    <Mirror><path d="M36 46C22 30 20 6 31 4C42 4 47 26 46 44Z" fill="#fff" /><path d="M37 38C29 26 28 13 32 11C38 13 41 27 41 37Z" fill="#FFB3C7" /></Mirror>
    <path d="M50 36C70 36 80 48 80 63S68 90 50 90S20 78 20 63S30 36 50 36Z" fill="#fff" />
    <Mirror><circle cx="30" cy="70" r="5.5" fill="#FFC4D3" /></Mirror>
    <Eyes y={59} gap={14} r={4} />
    <path d="M45 78H55V85Q50 87 45 85Z" fill="#fff" stroke="#C9C6D6" strokeWidth="1.4" /><path d="M50 78V86" stroke="#C9C6D6" strokeWidth="1.4" />
    <Snout y={67} color="#D9557C" />
  </>),
  pajaro: animal('Pájaro', '#FFD166', <>
    <path d="M50 8C46 14 42 14 38 10C38 18 42 24 50 26C58 24 60 18 58 8C55 13 53 13 50 8Z" fill="#1787D9" />
    <path d="M50 20C72 20 82 38 82 58S70 92 50 92S18 78 18 58S28 20 50 20Z" fill="#33A7F2" />
    <Mirror><path d="M50 40C40 32 26 40 27 54C28 70 40 80 50 80Z" fill="#fff" /></Mirror>
    <Eyes y={52} gap={12} r={4.4} />
    <path d="M40 60Q50 54 60 60Q56 72 50 75Q44 72 40 60Z" fill="#FF9F1C" /><path d="M41 62Q50 66 59 62" stroke="#D97300" strokeWidth="2" fill="none" />
  </>),
  leon: animal('León', '#2F6F73', <>
    <path d="M50 4L61 11L74 9L79 21L91 27L89 40L97 50L89 60L91 73L79 79L74 91L61 89L50 96L39 89L26 91L21 79L9 73L11 60L3 50L11 40L9 27L21 21L26 9L39 11Z" fill="#B4541A" strokeLinejoin="round" stroke="#B4541A" strokeWidth="4" />
    <Mirror><circle cx="28" cy="30" r="8" fill="#F6B73C" /><circle cx="28" cy="30" r="4" fill="#B4541A" /></Mirror>
    <path d="M50 22C68 22 77 35 77 51S66 82 50 82S23 67 23 51S32 22 50 22Z" fill="#F6B73C" />
    <ellipse cx="50" cy="66" rx="16" ry="13" fill="#FFE9BF" />
    <Eyes y={48} gap={13} r={3.8} /><Snout y={59} color="#5A2A12" />
  </>),
  tigre: animal('Tigre', '#98E2C6', <>
    <Mirror><circle cx="26" cy="27" r="11" fill="#FF8A1F" /><circle cx="26" cy="27" r="5" fill="#fff" /></Mirror>
    <path d="M50 18C72 18 84 34 84 54S70 88 50 88S16 74 16 54S28 18 50 18Z" fill="#FF8A1F" />
    <path d="M50 18V34M40 20L43 30M60 20L57 30" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
    <Mirror><path d="M16 50L29 54L17 58ZM19 66L31 66L23 74Z" fill={INK} /><ellipse cx="36" cy="46" rx="9" ry="8" fill="#fff" /></Mirror>
    <ellipse cx="50" cy="69" rx="19" ry="14" fill="#fff" />
    <Eyes y={48} gap={14} r={4} /><Snout y={61} />
  </>),
  lobo: animal('Lobo', '#5561C9', <>
    <Mirror><path d="M18 52L20 10Q22 7 25 10L45 30Z" fill="#6C7689" /><path d="M25 34L25 20L35 30Z" fill="#3E4557" /></Mirror>
    <path d="M50 22C66 22 80 32 86 54L74 62L70 74L50 92L30 74L26 62L14 54C20 32 34 22 50 22Z" fill="#8D98AC" />
    <Mirror><path d="M50 50C40 42 28 46 20 56L28 62L32 73L50 90Z" fill="#EEF1F6" /></Mirror>
    <path d="M50 22L57 44L50 60L43 44Z" fill="#6C7689" />
    <Mirror><path d="M30 50L42 53Q38 58 33 56Z" fill="#FFC93C" /><circle cx="37" cy="53.5" r="2" fill={INK} /></Mirror>
    <Snout y={70} />
  </>),
  zorro: animal('Zorro', '#38BDF8', <>
    <Mirror><path d="M14 48L18 10Q20 7 23 10L44 28Z" fill="#F2641F" /><path d="M21 32L22 19L33 28Z" fill="#40211A" /></Mirror>
    <path d="M50 22C70 22 84 36 88 54L50 92L12 54C16 36 30 22 50 22Z" fill="#F2641F" strokeLinejoin="round" />
    <Mirror><path d="M50 58C44 48 28 46 12 54L50 92Z" fill="#fff" /></Mirror>
    <Eyes y={50} gap={15} r={4} />
    <path d="M43 82Q50 76 57 82Q56 90 50 93Q44 90 43 82Z" fill={INK} />
  </>),
  oso: animal('Oso', '#FFB020', <>
    <Mirror><circle cx="25" cy="28" r="13" fill="#7B4A2D" /><circle cx="25" cy="28" r="6.5" fill="#C78E66" /></Mirror>
    <circle cx="50" cy="55" r="35" fill="#7B4A2D" />
    <ellipse cx="50" cy="67" rx="17" ry="14" fill="#E3B48F" />
    <Eyes y={49} gap={14} r={4} /><Snout y={59} />
  </>),
  panda: animal('Panda', '#7BD66B', <>
    <Mirror><circle cx="24" cy="27" r="13" fill={INK} /></Mirror>
    <circle cx="50" cy="55" r="35" fill="#fff" />
    <Mirror><ellipse cx="35" cy="52" rx="9" ry="11" transform="rotate(25 35 52)" fill={INK} /><circle cx="37" cy="51" r="3.6" fill="#fff" /><circle cx="38" cy="51" r="2" fill={INK} /></Mirror>
    <Snout y={65} />
  </>),
  gorila: animal('Gorila', '#C6F135', <>
    <Mirror><circle cx="17" cy="52" r="8" fill="#3B3A48" /><circle cx="17" cy="52" r="4" fill="#8C8796" /></Mirror>
    <path d="M50 8C68 8 84 28 84 54S72 92 50 92S16 78 16 54S32 8 50 8Z" fill="#3B3A48" />
    <path d="M50 42C42 32 26 36 26 50C26 58 30 60 28 68C28 80 38 86 50 86S72 80 72 68C70 60 74 58 74 50C74 36 58 32 50 42Z" fill="#A39EAE" />
    <path d="M28 45Q38 38 48 46M72 45Q62 38 52 46" stroke="#3B3A48" strokeWidth="5" fill="none" strokeLinecap="round" />
    <Eyes y={52} gap={11} r={3.4} />
    <Mirror><ellipse cx="45.5" cy="65" rx="2.6" ry="2" fill="#3B3A48" /></Mirror>
    <path d="M38 75Q50 81 62 75" stroke="#3B3A48" strokeWidth="2.8" fill="none" strokeLinecap="round" />
  </>),
  toro: animal('Toro', '#FF6B4A', <>
    <Mirror><path d="M34 32C20 34 8 26 9 8C14 18 24 20 38 20Z" fill="#FFF1D6" /><path d="M28 38C18 32 8 36 6 44C14 50 24 50 30 46Z" fill="#54301F" /></Mirror>
    <path d="M50 18C66 18 76 28 75 42C74 54 70 62 68 72C66 84 58 90 50 90S34 84 32 72C30 62 26 54 25 42C24 28 34 18 50 18Z" fill="#6E4029" />
    <path d="M38 22Q50 12 62 22Q58 34 50 36Q42 34 38 22Z" fill="#3D2114" />
    <ellipse cx="50" cy="73" rx="21" ry="15" fill="#E7B59A" />
    <Mirror><ellipse cx="42" cy="71" rx="3.2" ry="4" fill="#54301F" /></Mirror>
    <path d="M43 77C43 88 57 88 57 77" stroke="#FFD23F" strokeWidth="3.2" fill="none" strokeLinecap="round" />
    <Eyes y={46} gap={14} r={3.8} />
  </>),

  mancuerna: gym('Mancuerna', '#C6F135', <g transform="rotate(-35 50 50)">
    <rect x="28" y="45" width="44" height="10" fill="#9AA3B5" />
    <Mirror><rect x="22" y="26" width="13" height="48" rx="5" fill={INK} /><rect x="22" y="26" width="5" height="48" rx="2.5" fill="#4A475E" /><rect x="12" y="34" width="11" height="32" rx="4.5" fill="#35324A" /><rect x="6" y="45" width="7" height="10" rx="2" fill="#9AA3B5" /></Mirror>
  </g>),
  pesa_rusa: gym('Pesa rusa', '#FF6B9A', <>
    <path d="M36 46C28 14 72 14 64 46" fill="none" stroke={INK} strokeWidth="9" strokeLinecap="round" />
    <circle cx="50" cy="60" r="26" fill={INK} /><path d="M36 84H64V87Q50 90 36 87Z" fill={INK} />
    <circle cx="50" cy="60" r="14" fill="#C6F135" /><path d="M32 52Q35 44 42 40" stroke="#6A6780" strokeWidth="4" fill="none" strokeLinecap="round" />
    <path d="M52 51L44 62H50L48 69L56 58H50Z" fill={INK} />
  </>),
  disco: gym('Disco', '#A5B4FF', <>
    <circle cx="50" cy="50" r="36" fill="#D62F4B" /><circle cx="50" cy="50" r="30" fill="none" stroke="#FF6E85" strokeWidth="3" />
    <circle cx="50" cy="50" r="14" fill="#B3BAC9" /><circle cx="50" cy="50" r="6" fill={INK} />
    <Mirror><rect x="20" y="46" width="12" height="8" rx="4" fill="#7E1629" /></Mirror>
    <rect x="46" y="20" width="8" height="12" rx="4" fill="#7E1629" /><rect x="46" y="68" width="8" height="12" rx="4" fill="#7E1629" />
  </>),
  biceps: gym('Bíceps', '#7C8CFF', <>
    <path d="M30 12C38 8 48 12 49 20C50 26 46 29 41 29C42 36 43 40 45 44C54 34 74 36 82 50C90 66 82 84 62 88C44 92 24 88 18 78C14 66 18 34 30 12Z" fill="#EDB98A" />
    <path d="M45 44C42 48 41 53 42 57M82 50C88 66 82 84 62 88C44 92 24 88 18 78C34 84 66 84 82 50Z" fill="#D29A68" />
    <path d="M45 44C41 48 40 54 42 58" fill="none" stroke="#B57D4D" strokeWidth="3" strokeLinecap="round" />
    <path d="M41 29L33 27M42 21L34 19" stroke="#B57D4D" strokeWidth="2.6" strokeLinecap="round" />
    <path d="M66 28L69 20M77 33L83 26M56 28L54 21" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" />
  </>),
  fuego: gym('Fuego', '#2B2745', <>
    <path d="M52 8C56 26 80 34 80 60C80 78 67 91 50 91S20 78 20 60C20 48 27 40 32 32C34 40 38 43 42 43C46 32 42 20 52 8Z" fill="#FF5A2B" />
    <path d="M52 36C54 48 68 52 68 67C68 79 60 87 50 87S32 79 32 67C32 60 36 56 39 51C41 55 44 57 46 57C49 51 48 43 52 36Z" fill="#FFB020" />
    <path d="M51 60C52 66 59 69 59 76C59 82 55 86 50 86S41 82 41 76C41 70 48 68 51 60Z" fill="#FFF0A8" />
  </>),
  rayo: gym('Rayo', '#7A3FF2', <>
    <path d="M60 8L22 56H46L38 92L78 42H53Z" fill="#FFD23F" stroke="#FFD23F" strokeWidth="4" strokeLinejoin="round" />
    <path d="M60 8L22 56H34L58 14Z" fill="#FFF0A8" />
  </>),
  trofeo: gym('Trofeo', '#38BDF8', <>
    <Mirror><path d="M32 24H16C14 42 24 50 36 52" fill="none" stroke="#E09A12" strokeWidth="6" strokeLinecap="round" /></Mirror>
    <path d="M28 14H72C72 44 66 60 50 62C34 60 28 44 28 14Z" fill="#FFC93C" /><path d="M36 14H44C44 34 46 50 50 62C38 58 36 36 36 14Z" fill="#FFE79A" />
    <rect x="45" y="60" width="10" height="14" fill="#E09A12" /><rect x="32" y="73" width="36" height="13" rx="3" fill={INK} />
    <path d="M57 24L59.5 29.5L65 30L61 34L62 40L57 37L52 40L53 34L49 30L54.5 29.5Z" fill="#fff" />
  </>),
  medalla: gym('Medalla', '#3DDC97', <>
    <path d="M26 6H46L56 40L42 46Z" fill="#D62F4B" /><path d="M74 6H54L44 40L58 46Z" fill="#FF5C75" />
    <circle cx="50" cy="62" r="27" fill="#E09A12" /><circle cx="50" cy="62" r="21" fill="#FFC93C" />
    <path d="M53 74H46.5V57L41 60V54L48 49.5H53Z" fill="#8F5A00" />
  </>),
  corona: gym('Corona', '#C77DFF', <>
    <path d="M14 34L32 50L50 20L68 50L86 34L78 74H22Z" fill="#FFC93C" stroke="#FFC93C" strokeWidth="4" strokeLinejoin="round" />
    <path d="M50 20L68 50L86 34L78 74H50Z" fill="#F0A81E" /><rect x="20" y="70" width="60" height="11" rx="3" fill="#D98B0B" />
    <circle cx="14" cy="31" r="5.5" fill="#FF5C75" /><circle cx="86" cy="31" r="5.5" fill="#FF5C75" /><circle cx="50" cy="17" r="6" fill="#38BDF8" />
    <path d="M50 52L57 60L50 68L43 60Z" fill="#fff" />
  </>),
  montana: gym('Montaña', '#FFB98A', <>
    <circle cx="70" cy="30" r="12" fill="#FFF0A8" />
    <path d="M46 100L76 46L110 100Z" fill="#4B6CB7" /><path d="M-6 100L40 26L86 100Z" fill="#2B3A67" />
    <path d="M40 26L55 50L47 46L41 54L34 46L25 50Z" fill="#fff" /><path d="M76 46L85 60L78 58L72 63L67 62Z" fill="#fff" />
    <path d="M40 26V8" stroke={INK} strokeWidth="2.6" /><path d="M40 8L55 13L40 19Z" fill="#FF4D4D" />
  </>),
  corazon: gym('Corazón', '#FFD0DC', <>
    <path d="M50 86C22 66 10 52 12 36C14 18 38 12 50 30C62 12 86 18 88 36C90 52 78 66 50 86Z" fill="#F0365A" />
    <path d="M22 36C23 29 28 25 34 25" stroke="#FF93A9" strokeWidth="5" fill="none" strokeLinecap="round" />
    <path d="M10 53H34L41 40L51 66L58 48L62 53H90" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
  </>),
  guante: gym('Guante de boxeo', '#98C7FF', <>
    <path d="M30 60C20 50 16 20 40 14C62 8 82 16 82 38C82 50 76 58 72 64L70 72H36Z" fill="#E8283F" />
    <path d="M34 62C18 60 14 42 24 38C34 36 40 44 52 44C58 44 58 53 52 55C46 58 40 58 34 62Z" fill="#FF5A6E" stroke="#A81528" strokeWidth="2.4" />
    <rect x="33" y="70" width="40" height="18" rx="4" fill="#fff" /><rect x="33" y="76" width="40" height="5" fill={INK} />
    <path d="M52 22C62 20 72 25 73 34" stroke="#FF9AA8" strokeWidth="4" fill="none" strokeLinecap="round" />
  </>),
}

export const PHOTO_GROUPS: PhotoGroup[] = ['Personas', 'Animales', 'Gimnasio']
