import { Eyes, INK, Mirror, model, Snout, type PhotoModels } from './art'

export const ANIMALES: PhotoModels = {
  gato: model('Gato', '#7C8CFF', <>
    <Mirror><path d="M20 50L22 16Q23 12 27 15L46 29Z" fill="#FFA63D" /><path d="M26 34L27 22L37 30Z" fill="#FF8FA3" /></Mirror>
    <path d="M50 24C72 24 84 38 84 56S70 86 50 86S16 74 16 56S28 24 50 24Z" fill="#FFA63D" />
    <path d="M50 24V36M41 25L43 34M59 25L57 34" stroke="#D97712" strokeWidth="4" strokeLinecap="round" />
    <ellipse cx="50" cy="69" rx="18" ry="13" fill="#FFE7C7" />
    <Eyes y={53} gap={16} r={4.4} /><Snout y={62} color="#8A3B2A" />
    <path d="M12 60L28 63M12 70L28 68M88 60L72 63M88 70L72 68" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
  </>),
  perro: model('Perro', '#3DDC97', <>
    <path d="M50 18C70 18 78 34 78 52S68 86 50 86S22 70 22 52S30 18 50 18Z" fill="#F3D3A2" />
    <path d="M52 18C72 18 79 36 77 54C64 56 55 46 52 18Z" fill="#A5683A" />
    <Mirror><path d="M34 20C20 16 10 30 12 50C13 62 22 64 26 54C29 44 30 32 34 20Z" fill="#7A4826" /></Mirror>
    <ellipse cx="50" cy="66" rx="17" ry="15" fill="#FFF3DF" />
    <path d="M45 72H55V79Q50 86 45 79Z" fill="#FF7A8A" />
    <Eyes y={47} gap={13} r={4} /><Snout y={59} />
  </>),
  conejo: model('Conejo', '#FF8FB4', <>
    <Mirror><path d="M36 46C22 30 20 6 31 4C42 4 47 26 46 44Z" fill="#fff" /><path d="M37 38C29 26 28 13 32 11C38 13 41 27 41 37Z" fill="#FFB3C7" /></Mirror>
    <path d="M50 36C70 36 80 48 80 63S68 90 50 90S20 78 20 63S30 36 50 36Z" fill="#fff" />
    <Mirror><circle cx="30" cy="70" r="5.5" fill="#FFC4D3" /></Mirror>
    <Eyes y={59} gap={14} r={4} />
    <path d="M45 78H55V85Q50 87 45 85Z" fill="#fff" stroke="#C9C6D6" strokeWidth="1.4" /><path d="M50 78V86" stroke="#C9C6D6" strokeWidth="1.4" />
    <Snout y={67} color="#D9557C" />
  </>),
  pajaro: model('Pájaro', '#FFD166', <>
    <path d="M50 8C46 14 42 14 38 10C38 18 42 24 50 26C58 24 60 18 58 8C55 13 53 13 50 8Z" fill="#1787D9" />
    <path d="M50 20C72 20 82 38 82 58S70 92 50 92S18 78 18 58S28 20 50 20Z" fill="#33A7F2" />
    <Mirror><path d="M50 40C40 32 26 40 27 54C28 70 40 80 50 80Z" fill="#fff" /></Mirror>
    <Eyes y={52} gap={12} r={4.4} />
    <path d="M40 60Q50 54 60 60Q56 72 50 75Q44 72 40 60Z" fill="#FF9F1C" /><path d="M41 62Q50 66 59 62" stroke="#D97300" strokeWidth="2" fill="none" />
  </>),
  leon: model('León', '#2F6F73', <>
    <path d="M50 4L61 11L74 9L79 21L91 27L89 40L97 50L89 60L91 73L79 79L74 91L61 89L50 96L39 89L26 91L21 79L9 73L11 60L3 50L11 40L9 27L21 21L26 9L39 11Z" fill="#B4541A" strokeLinejoin="round" stroke="#B4541A" strokeWidth="4" />
    <Mirror><circle cx="28" cy="30" r="8" fill="#F6B73C" /><circle cx="28" cy="30" r="4" fill="#B4541A" /></Mirror>
    <path d="M50 22C68 22 77 35 77 51S66 82 50 82S23 67 23 51S32 22 50 22Z" fill="#F6B73C" />
    <ellipse cx="50" cy="66" rx="16" ry="13" fill="#FFE9BF" />
    <Eyes y={48} gap={13} r={3.8} /><Snout y={59} color="#5A2A12" />
  </>),
  tigre: model('Tigre', '#98E2C6', <>
    <Mirror><circle cx="26" cy="27" r="11" fill="#FF8A1F" /><circle cx="26" cy="27" r="5" fill="#fff" /></Mirror>
    <path d="M50 18C72 18 84 34 84 54S70 88 50 88S16 74 16 54S28 18 50 18Z" fill="#FF8A1F" />
    <path d="M50 18V34M40 20L43 30M60 20L57 30" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
    <Mirror><path d="M16 50L29 54L17 58ZM19 66L31 66L23 74Z" fill={INK} /><ellipse cx="36" cy="46" rx="9" ry="8" fill="#fff" /></Mirror>
    <ellipse cx="50" cy="69" rx="19" ry="14" fill="#fff" />
    <Eyes y={48} gap={14} r={4} /><Snout y={61} />
  </>),
  lobo: model('Lobo', '#5561C9', <>
    <Mirror><path d="M18 52L20 10Q22 7 25 10L45 30Z" fill="#6C7689" /><path d="M25 34L25 20L35 30Z" fill="#3E4557" /></Mirror>
    <path d="M50 22C66 22 80 32 86 54L74 62L70 74L50 92L30 74L26 62L14 54C20 32 34 22 50 22Z" fill="#8D98AC" />
    <Mirror><path d="M50 50C40 42 28 46 20 56L28 62L32 73L50 90Z" fill="#EEF1F6" /></Mirror>
    <path d="M50 22L57 44L50 60L43 44Z" fill="#6C7689" />
    <Mirror><path d="M30 50L42 53Q38 58 33 56Z" fill="#FFC93C" /><circle cx="37" cy="53.5" r="2" fill={INK} /></Mirror>
    <Snout y={70} />
  </>),
  zorro: model('Zorro', '#38BDF8', <>
    <Mirror><path d="M14 48L18 10Q20 7 23 10L44 28Z" fill="#F2641F" /><path d="M21 32L22 19L33 28Z" fill="#40211A" /></Mirror>
    <path d="M50 22C70 22 84 36 88 54L50 92L12 54C16 36 30 22 50 22Z" fill="#F2641F" strokeLinejoin="round" />
    <Mirror><path d="M50 58C44 48 28 46 12 54L50 92Z" fill="#fff" /></Mirror>
    <Eyes y={50} gap={15} r={4} />
    <path d="M43 82Q50 76 57 82Q56 90 50 93Q44 90 43 82Z" fill={INK} />
  </>),
  oso: model('Oso', '#FFB020', <>
    <Mirror><circle cx="25" cy="28" r="13" fill="#7B4A2D" /><circle cx="25" cy="28" r="6.5" fill="#C78E66" /></Mirror>
    <circle cx="50" cy="55" r="35" fill="#7B4A2D" />
    <ellipse cx="50" cy="67" rx="17" ry="14" fill="#E3B48F" />
    <Eyes y={49} gap={14} r={4} /><Snout y={59} />
  </>),
  panda: model('Panda', '#7BD66B', <>
    <Mirror><circle cx="24" cy="27" r="13" fill={INK} /></Mirror>
    <circle cx="50" cy="55" r="35" fill="#fff" />
    <Mirror><ellipse cx="35" cy="52" rx="9" ry="11" transform="rotate(25 35 52)" fill={INK} /><circle cx="37" cy="51" r="3.6" fill="#fff" /><circle cx="38" cy="51" r="2" fill={INK} /></Mirror>
    <Snout y={65} />
  </>),
  gorila: model('Gorila', '#C6F135', <>
    <Mirror><circle cx="17" cy="52" r="8" fill="#3B3A48" /><circle cx="17" cy="52" r="4" fill="#8C8796" /></Mirror>
    <path d="M50 8C68 8 84 28 84 54S72 92 50 92S16 78 16 54S32 8 50 8Z" fill="#3B3A48" />
    <path d="M50 42C42 32 26 36 26 50C26 58 30 60 28 68C28 80 38 86 50 86S72 80 72 68C70 60 74 58 74 50C74 36 58 32 50 42Z" fill="#A39EAE" />
    <path d="M28 45Q38 38 48 46M72 45Q62 38 52 46" stroke="#3B3A48" strokeWidth="5" fill="none" strokeLinecap="round" />
    <Eyes y={52} gap={11} r={3.4} />
    <Mirror><ellipse cx="45.5" cy="65" rx="2.6" ry="2" fill="#3B3A48" /></Mirror>
    <path d="M38 75Q50 81 62 75" stroke="#3B3A48" strokeWidth="2.8" fill="none" strokeLinecap="round" />
  </>),
  toro: model('Toro', '#FF6B4A', <>
    <Mirror><path d="M34 32C20 34 8 26 9 8C14 18 24 20 38 20Z" fill="#FFF1D6" /><path d="M28 38C18 32 8 36 6 44C14 50 24 50 30 46Z" fill="#54301F" /></Mirror>
    <path d="M50 18C66 18 76 28 75 42C74 54 70 62 68 72C66 84 58 90 50 90S34 84 32 72C30 62 26 54 25 42C24 28 34 18 50 18Z" fill="#6E4029" />
    <path d="M38 22Q50 12 62 22Q58 34 50 36Q42 34 38 22Z" fill="#3D2114" />
    <ellipse cx="50" cy="73" rx="21" ry="15" fill="#E7B59A" />
    <Mirror><ellipse cx="42" cy="71" rx="3.2" ry="4" fill="#54301F" /></Mirror>
    <path d="M43 77C43 88 57 88 57 77" stroke="#FFD23F" strokeWidth="3.2" fill="none" strokeLinecap="round" />
    <Eyes y={46} gap={14} r={3.8} />
  </>),
}
