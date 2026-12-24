import { Art, INK, type PhotoModel, type PhotoModels } from './art'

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

const person = (label: string, look: Look): PhotoModel => ({ label, art: <Person {...look} /> })

const LIGHT = { skin: '#FFD2B0', shade: '#EBAF87' }
const WARM = { skin: '#EDB98A', shade: '#D29A68' }
const TAN = { skin: '#C98B5E', shade: '#A96F45' }
const DARK = { skin: '#8D5636', shade: '#6F4027' }

export const PERSONAS: PhotoModels = {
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
}
