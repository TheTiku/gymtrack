import { INK, Mirror, model, type PhotoModels } from './art'

/** Cara sonriente, para que los alimentos tengan carácter. */
const Face = ({ y, gap = 10 }: { y: number; gap?: number }) => (
  <>
    <Mirror><circle cx={50 - gap} cy={y} r="3.4" fill={INK} /><circle cx={51 - gap} cy={y - 1.2} r="1.1" fill="#fff" /><ellipse cx={43 - gap} cy={y + 6} rx="3.6" ry="2.4" fill="#FF5C75" opacity=".55" /></Mirror>
    <path d={`M44 ${y + 4}Q50 ${y + 11} 56 ${y + 4}Z`} fill={INK} />
  </>
)

export const COMIDA: PhotoModels = {
  aguacate: model('Aguacate', '#FFB8A8', <>
    <path d="M50 8C62 8 66 24 72 40C82 62 76 92 50 92S18 62 28 40C34 24 38 8 50 8Z" fill="#3F7D32" />
    <path d="M50 16C58 16 61 30 66 43C74 62 70 84 50 84S26 62 34 43C39 30 42 16 50 16Z" fill="#DDEB8B" />
    <circle cx="50" cy="66" r="13" fill="#8A5230" /><path d="M42 63Q44 58 49 57" stroke="#C78E66" strokeWidth="3" fill="none" strokeLinecap="round" /><Face y={39} gap={8} />
  </>),
  platano: model('Plátano', '#7C8CFF', <>
    <path d="M66 10L75 12L73 24C88 52 70 86 28 88C20 88 18 80 25 77C50 68 62 48 62 24Z" fill="#FFD23F" />
    <path d="M73 24C88 52 70 86 28 88C60 78 74 54 70 25Z" fill="#F0A81E" /><path d="M66 10L75 12L73 24L62 24Z" fill="#7A4826" /><path d="M20 82L27 77L29 87Q21 88 20 82Z" fill="#7A4826" />
    <g transform="translate(9 9) rotate(-14 50 50)"><circle cx="46" cy="44" r="3.2" fill={INK} /><circle cx="59" cy="46" r="3.2" fill={INK} /><path d="M47 51Q51 58 57 52Z" fill={INK} /></g>
  </>),
  huevo: model('Huevo frito', '#FF6B4A', <>
    <path d="M48 14C64 8 76 20 78 34C92 42 92 62 78 70C74 86 56 92 44 82C28 88 12 76 16 60C6 46 14 30 28 30C30 22 38 16 48 14Z" fill="#fff" />
    <circle cx="51" cy="50" r="21" fill="#FFB81C" /><path d="M36 45Q39 36 48 34" stroke="#FFE79A" strokeWidth="4" fill="none" strokeLinecap="round" /><Face y={49} gap={8} />
  </>),
  manzana: model('Manzana', '#98E2C6', <>
    <path d="M50 30C42 20 16 22 16 50C16 74 32 92 42 90C47 89 53 89 58 90C68 92 84 74 84 50C84 22 58 20 50 30Z" fill="#E8283F" />
    <path d="M50 30C49 22 50 16 54 10" stroke="#7A4826" strokeWidth="4.5" fill="none" strokeLinecap="round" /><path d="M54 21C58 8 72 6 80 12C74 24 62 26 54 21Z" fill="#3FB868" />
    <path d="M25 48Q26 36 36 33" stroke="#FF93A0" strokeWidth="5" fill="none" strokeLinecap="round" /><Face y={56} />
  </>),
  sandia: model('Sandía', '#FFD166', <>
    <path d="M8 34H92C92 62 74 84 50 84S8 62 8 34Z" fill="#2F9E55" /><path d="M14 34H86C86 58 70 77 50 77S14 58 14 34Z" fill="#DDF5C0" /><path d="M19 34H81C81 55 67 71 50 71S19 55 19 34Z" fill="#FF4D6A" />
    <path d="M28 41V44M72 41V44M50 65V67M33 55L34 57M67 55L66 57" stroke={INK} strokeWidth="4" strokeLinecap="round" /><Face y={46} />
  </>),
  hamburguesa: model('Hamburguesa', '#A5B4FF', <>
    <path d="M16 46C16 10 84 10 84 46Z" fill="#E59A3C" /><path d="M34 27L37 26M48 22H51M62 27L65 28M42 34H44M58 35H60" stroke="#FFF0D0" strokeWidth="3.6" strokeLinecap="round" />
    <path d="M12 48Q20 42 27 48T42 48T57 48T72 48T88 48V55H12Z" fill="#5CC456" /><rect x="14" y="52" width="72" height="8" rx="3" fill="#E8283F" />
    <path d="M14 60H86L72 68L62 60Z" fill="#FFC93C" /><rect x="14" y="62" width="72" height="12" rx="6" fill="#6E3B20" /><path d="M58 60H84L71 70Z" fill="#FFC93C" />
    <path d="M16 75H84C84 86 78 88 72 88H28C22 88 16 86 16 75Z" fill="#E59A3C" />
  </>),
  pizza: model('Pizza', '#2F6F73', <>
    <path d="M12 26Q50 6 88 26L82 36H18Z" fill="#D98A3A" /><path d="M18 34Q50 18 82 34L50 94Z" fill="#FFD25E" />
    <path d="M36 62V70M62 50V60" stroke="#FFD25E" strokeWidth="6" strokeLinecap="round" />
    <circle cx="37" cy="42" r="7.5" fill="#D62F2F" /><circle cx="61" cy="40" r="7.5" fill="#D62F2F" /><circle cx="50" cy="62" r="7.5" fill="#D62F2F" />
    <path d="M47 38L52 47M42 54L38 50M57 53L63 55" stroke="#3FB868" strokeWidth="3.4" strokeLinecap="round" />
  </>),
  sushi: model('Sushi', '#FFB3C7', <>
    <rect x="16" y="46" width="68" height="34" rx="15" fill="#fff" /><path d="M12 42C14 22 40 18 56 20C76 22 90 34 88 46C86 56 76 50 64 48C46 45 32 54 20 52C14 51 12 48 12 42Z" fill="#FF7A4D" />
    <path d="M28 26L22 48M44 21L38 46M60 21L56 46M75 27L73 48" stroke="#FFC4A8" strokeWidth="4" strokeLinecap="round" /><Face y={62} />
  </>),
  donut: model('Dónut', '#38BDF8', <>
    <circle cx="50" cy="52" r="36" fill="#D9964F" /><path d="M50 14C72 14 86 30 85 50C84 60 78 56 74 64C70 72 62 66 56 74C50 82 42 72 36 74C28 76 26 66 20 62C14 58 15 50 15 46C16 28 30 14 50 14Z" fill="#FF6B9A" />
    <circle cx="50" cy="48" r="12" fill="#38BDF8" />
    <g strokeWidth="4" strokeLinecap="round"><path d="M30 34L34 30M66 62L70 58" stroke="#FFD23F" /><path d="M50 24H55M28 54L32 57" stroke="#fff" /><path d="M70 32L73 37M44 67H49" stroke="#7A3FF2" /><path d="M75 48V52M38 24L40 28" stroke="#C6F135" /></g>
  </>),
  helado: model('Helado', '#7A3FF2', <>
    <path d="M32 54H68L50 96Z" fill="#E59A3C" /><path d="M38 56L56 82M50 56L61 70M62 56L44 82M50 56L39 70" stroke="#B9702A" strokeWidth="2.2" />
    <circle cx="36" cy="44" r="16" fill="#FF8FB4" /><circle cx="64" cy="44" r="16" fill="#98E2C6" /><circle cx="50" cy="28" r="18" fill="#FFF3DF" /><path d="M24 50Q31 62 38 56Q44 62 50 56Q56 62 62 56Q69 62 76 50Z" fill="#FFF3DF" />
    <circle cx="50" cy="9" r="5" fill="#E8283F" /><Face y={27} gap={7} />
  </>),
  brocoli: model('Brócoli', '#C6F135', <>
    <path d="M40 54L34 40L42 44L46 50H54L58 44L66 40L60 54V84C60 92 40 92 40 84Z" fill="#9BD36A" />
    <path d="M50 8C60 6 68 12 69 20C80 20 88 30 84 40C82 52 70 54 64 49C58 56 42 56 36 49C30 54 18 52 16 40C12 30 20 20 31 20C32 12 40 6 50 8Z" fill="#2F9E55" />
    <path d="M28 32Q32 26 38 28M54 20Q60 16 64 22M66 36Q72 32 77 36" stroke="#5CC97F" strokeWidth="3.6" fill="none" strokeLinecap="round" /><Face y={66} gap={7} />
  </>),
  batido: model('Batido', '#FFB020', <>
    <path d="M56 26L64 4L74 7" stroke="#E8283F" strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M26 30H74L68 86Q67 92 60 92H40Q33 92 32 86Z" fill="#fff" /><path d="M29 44H72L68 84Q67 88 61 88H40Q35 88 34 84Z" fill="#FF7FA6" />
    <rect x="22" y="23" width="56" height="10" rx="5" fill={INK} /><Face y={60} />
  </>),
}
