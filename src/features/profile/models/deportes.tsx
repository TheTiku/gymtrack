import { INK, Mirror, model, type PhotoModels } from './art'

export const DEPORTES: PhotoModels = {
  futbol: model('Fútbol', '#3DDC97', <>
    <circle cx="50" cy="50" r="34" fill="#fff" />
    <path d="M50 36L63 45.5L58 61H42L37 45.5Z" fill={INK} strokeLinejoin="round" stroke={INK} strokeWidth="2" />
    <path d="M50 36V22M63 45.5L77 41M58 61L67 73M42 61L33 73M37 45.5L23 41" stroke={INK} strokeWidth="2.6" />
    <Mirror><path d="M50 16A34 34 0 0 0 39 18L50 25ZM18 39A34 34 0 0 0 16.5 55L25 43ZM27 75A34 34 0 0 0 40 82.5L34 71Z" fill={INK} /></Mirror>
  </>),
  baloncesto: model('Baloncesto', '#2B3A67', <>
    <circle cx="50" cy="50" r="34" fill="#F47B20" />
    <g fill="none" stroke={INK} strokeWidth="3"><path d="M50 16V84M16 50H84" /><path d="M27 25C41 38 41 62 27 75M73 25C59 38 59 62 73 75" /></g>
    <path d="M30 32Q36 24 45 21" stroke="#FFB27A" strokeWidth="4" fill="none" strokeLinecap="round" />
  </>),
  tenis: model('Tenis', '#7A3FF2', <>
    <g transform="rotate(40 50 50)">
      <rect x="45" y="58" width="10" height="38" rx="4" fill={INK} /><path d="M38 52L47 66H53L62 52Z" fill="#FF6B4A" />
      <ellipse cx="50" cy="32" rx="21" ry="26" fill="#fff" fillOpacity=".25" stroke="#FF6B4A" strokeWidth="5" />
      <path d="M40 10V54M50 6V58M60 10V54M30 22H70M29 32H71M30 42H70" stroke="#fff" strokeWidth="1.5" />
    </g>
    <circle cx="28" cy="30" r="13" fill="#D9F24B" /><path d="M18 22C26 26 28 36 24 42M38 22C32 24 30 28 31 33" stroke="#fff" strokeWidth="2.4" fill="none" />
  </>),
  ciclismo: model('Bicicleta', '#FFD166', <>
    <g fill="none" stroke={INK} strokeWidth="4.5"><circle cx="27" cy="61" r="16" /><circle cx="73" cy="61" r="16" /></g>
    <g fill="none" stroke="#E8283F" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round"><path d="M27 61L38 40H62L50 61ZM38 40L50 61M62 40L73 61M62 40L59 30" /></g>
    <path d="M31 34H43M59 30H69" stroke={INK} strokeWidth="5" strokeLinecap="round" /><circle cx="50" cy="61" r="5" fill={INK} />
  </>),
  correr: model('Zapatilla', '#38BDF8', <>
    <path d="M14 36C20 42 30 40 34 30L58 50C66 56 86 54 88 66V72H12C10 58 12 46 14 36Z" fill="#FF4D6A" />
    <path d="M14 36C20 42 30 40 34 30L40 35C36 48 24 52 13 50Z" fill="#C4213F" />
    <path d="M12 70H88C90 78 86 81 80 81H20C13 81 11 76 12 70Z" fill="#fff" />
    <path d="M44 48L52 41M51 54L59 48M58 58L65 53" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" />
    <path d="M22 66C34 66 40 62 44 56" stroke="#FFD166" strokeWidth="4.5" fill="none" strokeLinecap="round" />
  </>),
  natacion: model('Natación', '#7FDBFF', <>
    <path d="M22 46C22 14 78 14 78 46Z" fill="#E8283F" /><path d="M50 22V46" stroke="#fff" strokeWidth="6" />
    <path d="M24 44H76C76 66 66 76 50 76S24 66 24 44Z" fill="#EDB98A" />
    <path d="M20 46H80" stroke={INK} strokeWidth="5" />
    <Mirror><rect x="26" y="41" width="21" height="14" rx="7" fill="#1787D9" stroke={INK} strokeWidth="3" /><path d="M31 46H37" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" /></Mirror>
    <path d="M44 63Q50 69 56 63" stroke={INK} strokeWidth="2.2" fill="none" strokeLinecap="round" />
    <path d="M0 78Q12 68 25 78T50 78T75 78T100 78V100H0Z" fill="#1787D9" /><path d="M0 88Q12 80 25 88T50 88T75 88T100 88" stroke="#fff" strokeWidth="2.6" fill="none" opacity=".7" />
  </>),
  voleibol: model('Voleibol', '#FF6B4A', <>
    <circle cx="50" cy="50" r="34" fill="#fff" />
    <path d="M50 50C46 34 34 26 22 31A34 34 0 0 1 50 16C58 26 58 38 50 50Z" fill="#FFC93C" />
    <path d="M50 50C66 46 78 54 80 66A34 34 0 0 1 52 84C46 72 44 60 50 50Z" fill="#1787D9" />
    <g fill="none" stroke={INK} strokeWidth="2.2"><circle cx="50" cy="50" r="34" /><path d="M50 50C58 38 58 26 50 16M50 50C46 34 34 26 22 31M50 50C40 40 26 40 17 46M50 50C66 46 78 54 80 66M50 50C44 60 46 72 52 84M50 50C38 56 32 68 34 80M50 50C62 40 76 38 83 42" /></g>
  </>),
  golf: model('Golf', '#98C7FF', <>
    <ellipse cx="50" cy="92" rx="62" ry="26" fill="#3FB868" /><ellipse cx="56" cy="78" rx="12" ry="3.6" fill="#1F6E3B" />
    <path d="M56 78V14" stroke="#fff" strokeWidth="4" strokeLinecap="round" /><path d="M56 14L86 25L56 37Z" fill="#E8283F" />
    <circle cx="30" cy="76" r="9" fill="#fff" /><path d="M27 73H27.1M32 73H32.1M29.5 78H29.6M34 78H34.1" stroke="#B3BAC9" strokeWidth="2.2" strokeLinecap="round" />
  </>),
  surf: model('Surf', '#FFB98A', <>
    <circle cx="70" cy="30" r="13" fill="#FFF0A8" />
    <g transform="rotate(18 44 48)"><path d="M44 6C60 22 60 72 44 92C28 72 28 22 44 6Z" fill="#fff" /><path d="M44 6C48 22 48 72 44 92C40 72 40 22 44 6Z" fill="#E8283F" /><path d="M32 38H56V46H32Z" fill="#2F6F73" /></g>
    <path d="M0 80C18 62 32 88 50 76S84 66 100 78V100H0Z" fill="#1787D9" /><path d="M0 90C18 76 32 98 50 88S84 80 100 90" stroke="#fff" strokeWidth="3" fill="none" opacity=".8" />
  </>),
  esqui: model('Esquí', '#5561C9', <>
    <path d="M-10 100L34 50L60 74L78 58L112 100Z" fill="#EEF1F6" />
    <g strokeLinecap="round"><path d="M30 86L62 14" stroke="#FF4D6A" strokeWidth="7" /><path d="M70 86L38 14" stroke="#FFC93C" strokeWidth="7" /><path d="M16 84L26 30M84 84L74 30" stroke={INK} strokeWidth="3" /><path d="M11 77L23 79M77 79L89 77" stroke={INK} strokeWidth="3" /></g>
    <path d="M14 18H14.1M86 16H86.1M50 10H50.1M8 46H8.1M92 44H92.1" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" />
  </>),
  yoga: model('Yoga', '#C9B6FF', <>
    <circle cx="50" cy="46" r="36" fill="#E6DCFF" />
    <path d="M46 14A7 7 0 1 1 54 14" fill="#3A2218" /><circle cx="50" cy="24" r="10.5" fill="#C98B5E" /><path d="M39.5 23C40 10 60 10 60.5 23C54 18 46 18 39.5 23Z" fill="#3A2218" />
    <Mirror><path d="M43 42C30 46 26 58 20 70" stroke="#C98B5E" strokeWidth="7" fill="none" strokeLinecap="round" /></Mirror>
    <path d="M46 32H54V40H46Z" fill="#A96F45" /><path d="M39 42Q50 36 61 42L58 70H42Z" fill="#FF6B9A" />
    <path d="M44 66C28 66 14 74 16 80C20 88 42 84 62 82Z" fill="#4A2FA8" /><path d="M56 66C72 66 86 74 84 80C80 88 58 84 38 82Z" fill="#5E3FD0" />
  </>),
  bolos: model('Bolos', '#98E2C6', <>
    {[30, 70].map((x) => (
      <g key={x} transform={`translate(${x - 50} -4)`}><path d="M50 14C60 14 58 26 56 34C55 42 64 48 64 64C64 78 58 86 50 86S36 78 36 64C36 48 45 42 44 34C42 26 40 14 50 14Z" fill="#fff" /><path d="M43.5 33H56.5M44 39H56" stroke="#E8283F" strokeWidth="3.6" /></g>
    ))}
    <circle cx="50" cy="68" r="22" fill="#2B3A67" /><path d="M46 60H46.1M55 59H55.1M51 68H51.1" stroke="#fff" strokeWidth="6" strokeLinecap="round" /><path d="M34 64Q36 55 43 51" stroke="#6E80B8" strokeWidth="3.6" fill="none" strokeLinecap="round" />
  </>),
}
