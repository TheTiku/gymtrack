// Dibuja las ilustraciones propias (public/exercises: gNN ejercicios, sNN estiramientos).
// Uso: node scripts/figuras.mjs [carpeta]. Solo hace falta al cambiar una postura.
import { writeFileSync } from 'node:fs'

const OUT = process.argv[2] ?? 'public/exercises'
const GROUND = 215
const LEN = { torso: 60, arm: 33, fore: 32, thigh: 50, shin: 50 }

const n = (v) => +v.toFixed(1)
const polar = ([x, y], deg, r) => [x + r * Math.cos((deg * Math.PI) / 180), y - r * Math.sin((deg * Math.PI) / 180)]

/** Codo o rodilla: `bend` elige hacia qué lado se dobla. */
function joint(root, target, l1, l2, bend) {
  let [dx, dy] = [target[0] - root[0], target[1] - root[1]]
  const wanted = Math.hypot(dx, dy) || 1
  const d = Math.min(wanted, l1 + l2 - 0.5)
  ;[dx, dy] = [dx / wanted, dy / wanted]
  const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d)
  const off = Math.sqrt(Math.max(0, l1 * l1 - along * along)) * bend
  return { mid: [root[0] + dx * along + dy * off, root[1] + dy * along - dx * off], end: [root[0] + dx * d, root[1] + dy * d] }
}

/** Segmento redondeado que se estrecha de r1 a r2. */
function limb([x1, y1], [x2, y2], r1, r2) {
  const d = Math.hypot(x2 - x1, y2 - y1) || 1
  const [ux, uy] = [(x2 - x1) / d, (y2 - y1) / d]
  const p = (x, y) => `${n(x)} ${n(y)}`
  return `M${p(x1 + uy * r1, y1 - ux * r1)}A${r1} ${r1} 0 1 0 ${p(x1 - uy * r1, y1 + ux * r1)}L${p(x2 - uy * r2, y2 + ux * r2)}A${r2} ${r2} 0 0 0 ${p(x2 + uy * r2, y2 - ux * r2)}Z`
}

/** Une varias piezas en una sola silueta: primero el borde de todas, después el relleno. */
const shape = (d, fill = '#fff') =>
  `<path d="${d}" fill="#000" stroke="#000" stroke-width="3" stroke-linejoin="round"/><path d="${d}" fill="${fill}"/>`

const arm = (root, [x, y, bend = -1]) => {
  const { mid, end } = joint(root, [x, y], LEN.arm, LEN.fore, bend)
  return shape(limb(root, mid, 7.5, 5.5) + limb(mid, end, 5.5, 4) + limb(end, end.map((v, i) => v + (v - mid[i]) * 0.15), 5, 4.5))
}
const leg = (root, [x, y, bend = 1, foot = 0]) => {
  const { mid, end } = joint(root, [x, y], LEN.thigh, LEN.shin, bend)
  const toe = polar(end, foot, 15)
  const short = [root[0] + (mid[0] - root[0]) * 0.55, root[1] + (mid[1] - root[1]) * 0.55]
  return shape(limb(root, mid, 12, 8) + limb(mid, end, 8, 5) + limb(end, toe, 5, 3.5)) + shape(limb(root, short, 12, 10.5), '#bbb')
}
const head = (neck, deg) => {
  const [x, y] = polar(neck, deg, 25)
  return shape(limb(neck, polar(neck, deg, 14), 6, 6)) + `<ellipse cx="${n(x)}" cy="${n(y)}" rx="14" ry="11.5" transform="rotate(${n(-deg)} ${n(x)} ${n(y)})" fill="#fff" stroke="#000" stroke-width="1.6"/>`
}

function side({ h, t, hd = t, a, a2, l, l2 }) {
  const s = polar(h, t, LEN.torso)
  const root = polar(s, t, -5)
  return [
    a2 ? arm(root, a2) : '',
    l2 ? leg(h, l2) : '',
    head(s, hd),
    shape(limb(h, polar(s, t, -6), 12.5, 14)),
    leg(h, l),
    arm(root, a),
  ].join('')
}

/** De frente: brazo y pierna derechos de la imagen; los otros son su reflejo si no se indican. */
function front({ h, tilt = 90, hd = tilt, a, a2, l, l2 }) {
  const mirror = ([x, y, b, f]) => [2 * h[0] - x, y, -b, 180 - (f ?? 0)]
  const s = polar(h, tilt, LEN.torso)
  const across = (c, r) => polar(c, tilt - 90, r)
  const rootOf = (r) => polar(across(s, r), tilt, -5)
  const torso = shape(limb(across(h, -6), across(polar(s, tilt, -8), -10), 9, 10) + limb(across(h, 6), across(polar(s, tilt, -8), 10), 9, 10) + limb(h, polar(s, tilt, -8), 11, 12))
  const [L, L2, A, A2] = [l, l2 ?? mirror(l), a, a2 ?? mirror(a)]
  return [leg(across(h, 9), L), leg(across(h, -9), L2), head(s, hd), torso, arm(rootOf(19), A), arm(rootOf(-19), A2)].join('')
}

// Material
const line = (x1, y1, x2, y2, w = 3) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#000" stroke-width="${w}" stroke-linecap="round" fill="none"/>`
const plate = (x, y, r = 19) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ddd" stroke="#000" stroke-width="2"/><circle cx="${x}" cy="${y}" r="3.5" fill="#000"/>`
const box = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#eee" stroke="#000" stroke-width="2"/>`
const dumbbell = (x, y, deg = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${-deg})" fill="#ddd" stroke="#000" stroke-width="1.8"><path d="M-9 0H9"/><rect x="-16" y="-7" width="8" height="14" rx="2"/><rect x="8" y="-7" width="8" height="14" rx="2"/></g>`
const kettlebell = (x, y, deg = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${-deg})"><path d="M-7 6C-9-4 9-4 7 6" fill="none" stroke="#000" stroke-width="4"/><circle cy="16" r="12" fill="#ddd" stroke="#000" stroke-width="2"/></g>`
const bench = (x, w, y = 168) => box(x, y, w, 10) + line(x + 10, y + 11, x + 10, GROUND) + line(x + w - 10, y + 11, x + w - 10, GROUND)
const seat = (x, y, back = 0, top = 95) => box(x, y, 40, 9) + line(x + 20, y + 10, x + 20, GROUND) + (back ? line(x, y, x + back, top, 6) : '')
const barFront = (x, y, w = 92) =>
  line(x - w, y, x + w, y) + [-w + 8, w - 16].map((d) => `<rect x="${x + d}" y="${y - 20}" width="8" height="40" rx="2" fill="#ddd" stroke="#000" stroke-width="1.8"/>`).join('')
const tower = (x, y, hx, hy) => line(x, 12, x, GROUND, 5) + `<circle cx="${x}" cy="${y}" r="5" fill="#fff" stroke="#000" stroke-width="2"/>` + line(x, y, hx, hy, 1.5)

const STAND = { h: [130, 113], t: 90, l: [130, 209], a: [130, 118] }
const FLAT = 209
const WALL = line(196, -5, 196, GROUND, 6)

/** Postura inicial y final; `b` va detrás del cuerpo y `f` delante. */
const F = {
  // Suelo
  g01: [
    { h: [125, 182], t: 10, hd: 0, a: [200, 208, -1], l: [30, 200, 1, -80] },
    { h: [125, 176], t: 6, hd: 0, a: [200, 208, -1], l: [30, 200, 1, -80] },
  ],
  g04: [
    { h: [118, 160], t: 18, hd: 5, a: [173, 208], l: [30, 200, 1, -80], l2: [130, 200, 1, -70] },
    { h: [118, 160], t: 18, hd: 5, a: [173, 208], l: [130, 200, 1, -70], l2: [30, 200, 1, -80] },
  ],
  g05: [
    { h: [105, 162], t: 18, hd: 5, a: [160, 208], l: [15, 200, 1, -80] },
    { h: [130, 98], t: 90, a: [142, -26], l: [122, 194, 1, -60] },
  ],
  g07: [
    { h: [140, 198], t: 182, hd: 182, a: [135, 208, 1], l: [185, 209], l2: [230, 165, 1, 60] },
    { h: [140, 170], t: 208, hd: 182, a: [135, 208, 1], l: [185, 209], l2: [215, 105, 1, 60] },
  ],
  g23: [
    { h: [105, 172], t: 27, hd: 15, a: [156, 208], l: [30, 172, 1, 120] },
    { h: [108, 186], t: 8, hd: 5, a: [156, 208, 1], l: [30, 172, 1, 120] },
  ],
  g24: [
    { h: [108, 150], t: 32, hd: 25, a: [172, 160], l: [30, 206, 1, -60], b: bench(155, 75) },
    { h: [112, 164], t: 24, hd: 20, a: [172, 160], l: [30, 206, 1, -60], b: bench(155, 75) },
  ],
  g26: [
    { h: [105, 162], t: 6, hd: 0, a: [160, 208], l: [60, 205, 1, 180], a2: [166, 208], l2: [66, 205, 1, 180] },
    { h: [105, 162], t: 6, hd: 0, a: [225, 148], l: [60, 205, 1, 180], a2: [160, 208], l2: [8, 155, 1, 200] },
  ],
  g27: [
    { h: [130, 198], t: 180, a: [78, 135, -1], l: [185, 158, 1, 60], a2: [84, 135, -1], l2: [185, 158, 1, 60] },
    { h: [130, 198], t: 180, a: [20, 190, 1], l: [185, 158, 1, 60], a2: [84, 135, -1], l2: [228, 195, 1, 80] },
  ],
  g28: [
    { h: [115, 196], t: 118, hd: 108, a: [122, 150], l: [185, 190, 1, 15], f: dumbbell(126, 148, 90) },
    { h: [115, 196], t: 118, hd: 108, a: [92, 190, -1], a2: [100, 192, -1], l: [185, 190, 1, 15], f: dumbbell(94, 196, 0) },
  ],
  g36: [
    { h: [115, 160], t: 4, hd: 0, a: [170, 208], l: [70, 205, 1, 180], l2: [75, 205, 1, 180] },
    { h: [115, 160], t: 4, hd: 0, a: [170, 208], l: [58, 100, 1, 100], l2: [72, 205, 1, 180] },
  ],
  g45: [
    { h: [125, 202], t: 176, a: [70, 206, 1], l: [225, 203, 1, 60] },
    { h: [125, 202], t: 160, hd: 150, a: [10, 160, 1], l: [218, 175, 1, 30] },
  ],
  g51: [
    { h: [130, 202], t: 178, a: [10, 200, 1], l: [230, 203, 1, 60] },
    { h: [130, 202], t: 125, hd: 118, a: [160, 135], l: [195, 128, 1, 60] },
  ],
  g52: [
    { h: [120, 202], t: 178, hd: 178, a: [70, 178, 1], l: [178, 209] },
    { h: [120, 202], t: 72, hd: 65, a: [150, 160, -1], l: [178, 209] },
  ],
  g03: [
    { h: [115, 162], t: 18, hd: 5, a: [170, 208], a2: [176, 208], l: [26, 200, 1, -80] },
    { h: [115, 162], t: 18, hd: 5, a: [182, 158, -1], a2: [172, 208], l: [26, 200, 1, -80] },
  ],
  // Peso corporal de pie
  g13: [
    { ...STAND, a: [185, 70] },
    { h: [95, 163], t: 60, hd: 75, a: [185, 112], l: [128, 209] },
  ],
  g14: [
    { ...STAND },
    { h: [130, 160], t: 88, a: [138, 165], l: [180, 209], l2: [68, 203, 1, -65] },
  ],
  g15: [
    { h: [70, 118], t: 90, a: [72, 122], l: [100, 209], b: line(51, 15, 51, GROUND, 6) },
    { h: [70, 158], t: 90, a: [112, 152], l: [120, 209], b: line(51, 15, 51, GROUND, 6) },
  ],
  g30: [
    { ...STAND, a: [165, 85], a2: [110, 118], l: [178, 160, 1, -20], l2: [125, 209] },
    { ...STAND, a: [110, 118], a2: [165, 85], l: [125, 209], l2: [178, 160, 1, -20] },
  ],
  g31: [
    { h: [60, 155], t: 50, hd: 70, a: [55, 150, -1], l: [80, 209], b: box(150, 158, 75, 57) },
    { h: [170, 108], t: 62, hd: 75, a: [225, 80], l: [188, 152], b: box(150, 158, 75, 57) },
  ],
  g32: [
    { h: [100, 160], t: 58, hd: 75, a: [80, 160, -1], l: [130, 209] },
    { h: [130, 92], t: 90, a: [142, -30], l: [130, 188, 1, -70] },
  ],
  g33: [
    { h: [90, 115], t: 84, a: [95, 120], l: [138, 162], l2: [85, 209], b: box(115, 168, 85, 47) },
    { h: [148, 68], t: 90, a: [150, 72], l: [150, 162], l2: [156, 162], b: box(115, 168, 85, 47) },
  ],
  g34: [
    { ...STAND },
    { ...STAND, h: [132, 101], l: [130, 197, 1, -48], a: [132, 106] },
  ],
  g29: [
    { front: 1, h: [130, 112], a: [158, 118, 1], l: [138, 209, 1] },
    { front: 1, h: [130, 112], a: [170, -5, -1], l: [188, 200, 1, -20] },
  ],
  g54: [
    { h: [105, 185], t: 176, hd: 176, a: [70, 205, 1], l: [195, 192, 1, 80], b: `<circle cx="205" cy="188" r="26" fill="#fff" stroke="#000" stroke-width="2"/>` },
    { h: [115, 168], t: 200, hd: 180, a: [70, 206, 1], l: [165, 160, 1, 70], b: `<circle cx="172" cy="188" r="26" fill="#fff" stroke="#000" stroke-width="2"/>` },
  ],
  g21: [
    { h: [130, 111], t: 90, a: [138, -9], l: [120, 204, 1, -60], b: line(100, -12, 180, -12, 5) },
    { h: [118, 64], t: 98, a: [138, -9, -1], l: [105, 153, 1, -60], b: line(100, -12, 180, -12, 5) },
  ],
  g22: [
    { h: [130, 110], t: 90, a: [135, -9], l: [130, 206, 1, -60], b: line(100, -12, 180, -12, 5) },
    { h: [124, 108], t: 94, a: [135, -9], l: [220, 98, 1, 60], b: line(100, -12, 180, -12, 5) },
  ],
  // Barra
  g06: [
    { h: [130, 192], t: 145, hd: 120, a: [140, 176, -1], l: [182, 209], b: bench(35, 58, 150), f: plate(143, 180) },
    { h: [140, 150], t: 178, hd: 160, a: [145, 134, -1], l: [186, 209], b: bench(35, 58, 156), f: plate(146, 136) },
  ],
  g38: [
    { front: 1, h: [130, 160], a: [142, 184, 1], l: [190, 209, 1, -10], b: barFront(130, 190) },
    { front: 1, h: [130, 122], a: [142, 142, 1], l: [186, 209, 1, -10], f: barFront(130, 146) },
  ],
  g39: [
    { h: [95, 125], t: 25, hd: 25, a: [150, 163], l: [115, 209], f: plate(150, 168) },
    { h: [95, 125], t: 25, hd: 25, a: [118, 125, -1], l: [115, 209], f: plate(118, 128) },
  ],
  g40: [
    { ...STAND, a: [146, 115], f: plate(148, 119, 14) },
    { ...STAND, a: [194, 58], f: plate(196, 58, 14) },
  ],
  g46: [
    { ...STAND, a: [152, 48, 1], f: plate(152, 44) },
    { ...STAND, h: [130, 118], t: 90, a: [134, -2], l: [130, 209], f: plate(134, -4, 15) },
  ],
  // Mancuernas
  g08: [
    { h: [115, 118], t: 84, a: [122, 124], l: [150, 209], l2: [52, 162, 1, 200], b: bench(25, 50, 170), f: dumbbell(122, 130) },
    { h: [108, 158], t: 74, hd: 80, a: [126, 165], l: [150, 209], l2: [48, 162, 1, 200], b: bench(25, 50, 170), f: dumbbell(127, 170) },
  ],
  g09: [
    { ...STAND, a: [150, 68], f: dumbbell(153, 72, 90) },
    { h: [98, 163], t: 68, hd: 80, a: [140, 118], l: [128, 209], f: dumbbell(143, 121, 90) },
  ],
  g17: [
    { h: [120, 160], t: 92, a: [140, 86], l: [165, 209], b: seat(95, 172, 3, 95), f: dumbbell(142, 82) },
    { h: [120, 160], t: 92, a: [124, 38, -1], l: [165, 209], b: seat(95, 172, 3, 95), f: dumbbell(124, 34) },
  ],
  g18: [
    { front: 1, h: [130, 155], a: [182, 76, 1], l: [168, 209, 1, -10], b: box(95, 166, 70, 10), f: dumbbell(182, 72) + dumbbell(78, 72) },
    { front: 1, h: [130, 155], a: [158, 40, -1], l: [168, 209, 1, -10], b: box(95, 166, 70, 10), f: dumbbell(158, 34) + dumbbell(102, 34) },
  ],
  g37: [
    { ...STAND, a: [142, 116], f: dumbbell(143, 122) },
    { h: [112, 118], t: 8, hd: 5, a: [160, 170], l: [118, 209], l2: [18, 118, 1, -80], f: dumbbell(160, 176) },
  ],
  g41: [
    { h: [95, 150], t: 42, hd: 40, a: [148, 168], l: [58, 206, 1, -30], b: line(78, 172, 165, 95, 7) + line(120, 135, 120, GROUND), f: dumbbell(148, 174) },
    { h: [95, 150], t: 42, hd: 40, a: [110, 142, -1], l: [58, 206, 1, -30], b: line(78, 172, 165, 95, 7) + line(120, 135, 120, GROUND), f: dumbbell(110, 146) },
  ],
  g44: [
    { ...STAND, l: [160, 207, 1, 15], l2: [98, 203, 1, -45], a: [130, 120], f: dumbbell(130, 126) },
    { ...STAND, l: [98, 203, 1, -45], l2: [160, 207, 1, 15], a: [130, 120], f: dumbbell(130, 126) },
  ],
  // Kettlebell
  g10: [
    { h: [90, 135], t: 25, hd: 30, a: [92, 160, 1], l: [115, 209], f: kettlebell(90, 160, -40) },
    { ...STAND, a: [194, 62], f: kettlebell(196, 62, 90) },
  ],
  g11: [
    { h: [88, 148], t: 35, hd: 45, a: [134, 178], l: [112, 209], f: kettlebell(134, 183) },
    { ...STAND, a: [142, 118], f: kettlebell(142, 122) },
  ],
  g12: [
    { ...STAND, a: [150, 72], f: kettlebell(152, 74) },
    { h: [98, 163], t: 68, hd: 80, a: [140, 122], l: [128, 209], f: kettlebell(142, 122) },
  ],
  g47: [
    { ...STAND, a: [150, 62, -1], a2: [110, 116], f: kettlebell(152, 60) },
    { ...STAND, a: [136, -2, -1], a2: [110, 116], h: [130, 119], f: kettlebell(118, -6, 60) },
  ],
  g48: [
    { h: [95, 128], t: 22, hd: 25, a: [150, 168], a2: [160, 125], l: [80, 209], l2: [150, 209], f: kettlebell(150, 172) },
    { h: [95, 128], t: 22, hd: 25, a: [112, 128, -1], a2: [160, 125], l: [80, 209], l2: [150, 209], f: kettlebell(112, 130) },
  ],
  // Polea, máquina y banda
  g16: [
    { h: [95, 113], t: 92, a: [158, 52], l: [95, 209], b: tower(235, 45, 163, 52) },
    { h: [92, 113], t: 94, a: [112, 34, 1], a2: [116, 34, 1], l: [95, 209], b: tower(235, 45, 118, 34) },
  ],
  g42: [
    { h: [120, 135], t: 15, hd: 20, a: [128, 165, 1], l: [140, 209], b: tower(25, 190, 126, 168) },
    { h: [140, 113], t: 90, a: [150, 118], l: [140, 209], b: tower(25, 190, 146, 118) },
  ],
  g43: [
    { front: 1, h: [120, 113], a: [122, 78, 1], a2: [118, 78, -1], l: [140, 209, 1], b: tower(235, 78, 124, 78) },
    { h: [120, 113], t: 90, a: [184, 72], l: [140, 209], l2: [100, 209], b: `<circle cx="190" cy="72" r="9" fill="none" stroke="#000" stroke-width="2"/>` },
  ],
  g19: [
    { h: [120, 160], t: 92, a: [146, 84, -1], l: [165, 209], b: seat(95, 172, 3, 95) + line(60, 12, 60, GROUND, 5) + line(60, 60, 150, 84, 4) },
    { h: [120, 160], t: 92, a: [140, 38, -1], l: [165, 209], b: seat(95, 172, 3, 95) + line(60, 12, 60, GROUND, 5) + line(60, 60, 145, 36, 4) },
  ],
  g20: [
    { front: 1, h: [130, 158], a: [190, 80, 1], l: [165, 209, 1, -10], b: box(95, 168, 70, 10) + box(112, 70, 36, 95), f: line(192, 62, 192, 112, 6) + line(68, 62, 68, 112, 6) },
    { front: 1, h: [130, 158], a: [138, 92, 1], l: [165, 209, 1, -10], b: box(95, 168, 70, 10) + box(112, 70, 36, 95), f: line(140, 72, 140, 116, 6) + line(120, 72, 120, 116, 6) },
  ],
  g49: [
    { front: 1, h: [130, 113], a: [152, 62, 1], l: [142, 209, 1], f: line(108, 62, 152, 62, 3) },
    { front: 1, h: [130, 113], a: [212, 62, 1], l: [142, 209, 1], f: line(48, 62, 212, 62, 2) },
  ],
  g50: [
    { h: [80, 113], t: 94, a: [140, 78], l: [80, 209], b: tower(235, 82, 143, 78) },
    { h: [78, 113], t: 96, a: [92, 92, -1], l: [80, 209], b: tower(235, 82, 94, 92) },
  ],
  g53: [
    { h: [130, 113], t: 88, a: [150, 65, -1], l: [120, 209], b: tower(25, 65, 148, 65) },
    { h: [130, 113], t: 86, a: [196, 64], l: [120, 209], b: tower(25, 65, 194, 64) },
  ],
  g55: [
    { ...STAND, a: [150, 58, -1], f: line(150, 58, 134, 212, 2) },
    { ...STAND, h: [130, 119], a: [136, -2, -1], f: line(136, 14, 134, 212, 2) },
  ],
  // Estiramientos: cómo se empieza y la postura que se aguanta
  s01: [
    { ...STAND, a: [186, 72], b: WALL },
    { ...STAND, a2: [186, 72], a: [104, 122, 1], l: [100, 130, 1, 120], l2: [130, 209], b: WALL },
  ],
  s02: [
    { ...STAND, l: [180, 200, 1, 60], l2: [128, 209] },
    { h: [104, 116], t: 38, hd: 40, a: [172, 150], l: [184, 200, 1, 60], l2: [106, 209] },
  ],
  s03: [
    { h: [130, 113], t: 88, a: [186, 66], l: [145, 209], l2: [120, 209], b: WALL },
    { h: [118, 126], t: 72, a: [188, 62], l: [150, 209], l2: [48, 204, 1, -8], b: WALL },
  ],
  s04: [
    { h: [115, 158], t: 90, a: [150, 160], l: [160, 209], l2: [68, 205, 1, 180] },
    { h: [132, 162], t: 94, a: [168, 162], l: [172, 209], l2: [62, 205, 1, 180] },
  ],
  s05: [
    { h: [130, 198], t: 180, a: [135, 206, 1], l: [185, 209], l2: [230, 203, 1, 80] },
    { h: [130, 198], t: 180, a: [112, 150, -1], l: [148, 150, 1, 40], l2: [230, 203, 1, 80] },
  ],
  s06: [
    { h: [80, 200], t: 88, a: [115, 190], l: [180, 203, 1, 80] },
    { h: [80, 200], t: 42, hd: 25, a: [172, 192], l: [180, 203, 1, 80] },
  ],
  s07: [
    { h: [80, 172], t: 85, a: [115, 180], l: [68, 206, 1, 180] },
    { h: [80, 180], t: 0, hd: -12, a: [205, 206], l: [68, 206, 1, 180] },
  ],
  s08: [
    { h: [125, 203], t: 2, hd: 8, a: [205, 206, -1], l: [28, 204, 1, 180] },
    { h: [125, 203], t: 42, hd: 60, a: [177, 208], l: [28, 204, 1, 180] },
  ],
  s09: [
    { ...STAND, a: [104, 118] },
    { ...STAND, t: 94, hd: 100, a: [74, 84, 1] },
  ],
  s10: [
    { front: 1, h: [130, 113], a: [160, 118, 1], l: [142, 209, 1] },
    { front: 1, h: [130, 113], a2: [142, 74, -1], a: [86, 66, 1], l: [142, 209, 1] },
  ],
  s11: [
    { front: 1, h: [130, 113], a: [150, 2, 1], a2: [100, 118, -1], l: [142, 209, 1] },
    { front: 1, h: [130, 113], a: [134, 52, -1], a2: [152, 24, 1], l: [142, 209, 1] },
  ],
  s12: [
    { front: 1, h: [130, 113], a: [150, 112, 1], a2: [108, 2, -1], l: [146, 209, 1] },
    { front: 1, h: [130, 113], tilt: 68, a: [168, 116, 1], a2: [186, 16, 1], l: [146, 209, 1] },
  ],
  s13: [
    { h: [110, 113], t: 80, a: [186, 78], l: [110, 209], b: WALL },
    { h: [72, 120], t: 4, hd: -5, a: [188, 104], l: [84, 209], b: WALL },
  ],
  s14: [
    { front: 1, h: [130, 122], a: [144, 118, 1], l: [178, 209, 1, 0] },
    { front: 1, h: [104, 150], tilt: 92, a: [128, 150, 1], l: [186, 207, 1, 10], l2: [70, 209, -1, 180] },
  ],
  s15: [
    { front: 1, h: [130, 113], a: [158, 118, 1], l: [142, 209, 1] },
    { front: 1, h: [130, 113], hd: 122, a: [158, 118, 1], a2: [116, 14, -1], l: [142, 209, 1] },
  ],
  // Cardio
  ...(() => {
    const treadmill = line(50, 212, 225, 205, 7) + line(215, 205, 232, 90, 4) + line(232, 90, 205, 95, 4)
    const bike = `<circle cx="205" cy="180" r="30" fill="#eee" stroke="#000" stroke-width="2.5"/>` + line(95, 125, 125, 212, 4) + line(80, 122, 112, 122, 7) + line(205, 180, 185, 85, 4) + line(185, 85, 168, 88, 4) + line(100, 214, 235, 214, 5) + line(125, 180, 205, 180, 4)
    const elliptic = `<circle cx="70" cy="178" r="30" fill="#eee" stroke="#000" stroke-width="2.5"/>` + line(45, 214, 235, 214, 5) + line(205, 214, 200, 80, 4)
    const rower = line(30, 200, 235, 200, 5) + `<circle cx="222" cy="178" r="20" fill="#eee" stroke="#000" stroke-width="2.5"/>` + line(40, 200, 40, 214) + line(222, 200, 222, 214) + line(180, 200, 192, 172, 5)
    const stairs = `<path d="M100 214V190H135V166H170V142H205V214Z" fill="#eee" stroke="#000" stroke-width="2.5"/>` + line(205, 142, 222, 65, 4) + line(222, 65, 192, 72, 4)
    return {
      g60: [
        { h: [120, 108], t: 82, a: [158, 75, -1], a2: [98, 105, -1], l: [155, 200, 1, 10], l2: [78, 192, 1, -50], b: treadmill },
        { h: [120, 108], t: 82, a: [98, 105, -1], a2: [158, 75, -1], l: [78, 192, 1, -50], l2: [155, 200, 1, 10], b: treadmill },
      ],
      g61: [
        { h: [96, 108], t: 55, hd: 65, a: [170, 85], l: [128, 200], l2: [138, 162], b: bike },
        { h: [96, 108], t: 55, hd: 65, a: [170, 85], l: [138, 162], l2: [128, 200], b: bike },
      ],
      g62: [
        { h: [130, 105], t: 86, a: [196, 85], a2: [160, 90], l: [165, 192, 1, 10], l2: [95, 198, 1, -25], b: elliptic },
        { h: [130, 105], t: 86, a: [160, 90], a2: [196, 85], l: [95, 198, 1, -25], l2: [165, 192, 1, 10], b: elliptic },
      ],
      g63: [
        { h: [128, 183], t: 65, hd: 70, a: [200, 150], l: [185, 188, 1, 45], b: rower + line(200, 150, 222, 170, 1.5) },
        { h: [88, 183], t: 108, hd: 100, a: [92, 145, -1], l: [185, 188, 1, 45], b: rower + line(94, 145, 222, 170, 1.5) },
      ],
      g64: [
        { front: 1, h: [130, 112], a: [178, 112, 1], l: [138, 209, 1], f: `<path d="M180 112C230-45 30-45 80 112" fill="none" stroke="#000" stroke-width="2"/>` },
        { front: 1, h: [130, 100], a: [178, 100, 1], l: [138, 196, 1, -60], f: `<path d="M180 100C215 250 45 250 80 100" fill="none" stroke="#000" stroke-width="2"/>` },
      ],
      g65: [
        { h: [122, 82], t: 80, a: [195, 72], l: [152, 160], l2: [118, 184], b: stairs },
        { h: [142, 62], t: 80, a: [200, 70], l: [152, 160], l2: [184, 136], b: stairs },
      ],
    }
  })(),
}

/** Las que saltan, cuelgan o suben a algo necesitan más sitio arriba. */
const TALL = new Set(['g05', 'g21', 'g22', 'g32', 'g33', 'g46', 'g47', 'g55', 'g65', 's11', 's12'])

for (const [id, poses] of Object.entries(F))
  poses.forEach((pose, i) => {
    const body = (pose.b ?? '') + (pose.front ? front(pose) : side(pose)) + (pose.f ?? '')
    writeFileSync(
      `${OUT}/${id}-${i + 1}.svg`,
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${TALL.has(id) ? '-46 260 270' : '-14 260 238'}">${line(5, 217, 255, 217, 1.5)}${body}</svg>\n`,
    )
  })
console.log(`${Object.keys(F).length} ilustraciones`)
