// All drawings are code: sharp at any size, no image files.
// A face is drawn around 0,0 with a radius of 48.
const INK = '#141414'
const BODY = 'M-4-47C26-50 49-26 48 3C47 31 27 48 0 48C-28 48-48 28-48 0C-48-27-30-45-4-47Z'
export const SKIN = {
  red: { base: '#ed1c24', dark: '#b30f1b', blush: '#a50d18' },
  gold: { base: '#ffc814', dark: '#e09a00', blush: '#f08a1d' },
  blue: { base: '#00a9ec', dark: '#0079bd', blush: '#5b6fc0' },
}
// Needed once per page
export const DEFS = `<clipPath id="body"><path d="${BODY}"/></clipPath>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd0f7"/><stop offset=".62" stop-color="#fff"/><stop offset=".7" stop-color="#f4f8dc"/><stop offset="1" stop-color="#cfe07c"/></linearGradient>`

const line = (d, w = 4) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const ink = d => `<path d="${d}" fill="${INK}"/>`
const dot = (x, y, r, c = INK) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`

function ball(skin, blush) {
  const s = SKIN[skin]
  return `<path d="${BODY}" fill="${s.base}"/><g clip-path="url(#body)">
<path d="M-60-60H60V60H-60ZM-10-58A52 50 0 1 0-10 42A52 50 0 1 0-10-58Z" fill="${s.dark}" fill-rule="evenodd"/>
${blush.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="6" fill="${s.blush}" opacity=".75"/>`).join('')}</g>
<path d="${BODY}" fill="none" stroke="${INK}" stroke-width="3.5"/>`
}

// Farmers: the cone hat, the half-closed eyes. Red ones scowl, gold ones are up to something.
const DAN_MOUTH = {
  grin: ink('M-26 9C-10 16 6 18 23 15C21 28 12 35 0 35C-14 34-24 24-26 9Z') + `<path d="M-20 14C-8 18 6 20 18 18L17 22C5 24-8 22-18 18Z" fill="#fff"/>`,
  smirk: line('M-14 20C-4 28 10 26 18 15', 4.5),
  oh: `<ellipse cx="-2" cy="22" rx="8" ry="10" fill="${INK}"/>`,
  shout: `<ellipse cx="-3" cy="21" rx="19" ry="14" fill="${INK}"/><path d="M-14 29C-8 23 2 23 8 29C2 36-8 36-14 29Z" fill="#fff" opacity=".9"/>`,
  grr: line('M-18 25C-8 14 8 14 18 23', 5),
}
export function dan(skin = 'red', mood = 'grin', { hat = true } = {}) {
  const half = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-13 0A13 13 0 0 0 13 0Z" fill="#fff" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>${dot(a > 0 ? 5 : -5, 5, 3.2)}</g>`
  const round = (x, y) => dot(x, y, 12, INK) + dot(x, y, 10.2, '#fff') + dot(x + 3, y + 2, 3.4)
  const shut = (x, y) => dot(x, y, 12, INK) + dot(x, y, 10.2, '#fff') + line(`M${x - 6} ${y + 2}Q${x} ${y - 6} ${x + 6} ${y + 2}`, 3)
  const eyes = mood === 'happy' ? shut(-13, -14) + shut(13, -16)
    : skin === 'gold' ? round(-13, -13) + round(12, -16) + line('M-26-28L-6-31', 4) + line('M4-34Q14-39 24-32', 4)
    : half(-14, -17, 20) + half(13, -20, -24)
  return ball(skin, [[-31, 0], [30, -2]]) + eyes + (DAN_MOUTH[mood] || DAN_MOUTH.grin) +
    (hat ? `<path d="M-41-33L-15-71Q-12-74-8-71L47-42Q8-50-41-33Z" fill="${INK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-32-39L-13-66" stroke="#5a5a5a" stroke-width="2.5" stroke-linecap="round"/>` : '')
}

// The mandarin: the winged hat, the round eyes, the moustache.
const HAT = `<path d="M0-70L25-66 17-45 1-48Z" fill="${INK}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>${line('M-23-57L-24-52 37-43 37-49', 4.5)}<path d="M4-65L5-53" stroke="#5a5a5a" stroke-width="2.5" stroke-linecap="round"/>`
const TACHE = ink('M-34 0C-30-8-24-12-16-13L-15-8C-23-7-29-4-34 0Z') + ink('M18-7C25-4 30 3 31 11C27 5 22 0 16-2Z')
const TACHE_LOW = ink('M-22 30C-24 18-20 10-12 5L-8 8C-15 14-19 21-22 30Z') + ink('M6 4C16 2 26 8 32 17C24 12 14 8 6 9Z')
const LAUGH = `<path d="M-10 26C4 26 16 20 22 10C30 26 16 40 4 38C-4 37-8 32-10 26Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`
const QUAN = {
  panic: ['open', TACHE + ink('M-36 13C-34 1-22-5-8-4C12-3 27 9 25 22C24 32 18 32 8 27C-4 20-14 20-26 20C-33 20-36 18-36 13Z') + `<path d="M-14 17C-4 11 10 15 17 26C16 28 13 28 8 26C0 21-7 19-14 17Z" fill="#e4404a"/>`, true],
  normal: ['open', TACHE_LOW + dot(2, 27, 4.5)],
  smile: ['open', TACHE_LOW + line('M-8 26C2 32 12 29 18 22', 4)],
  laugh: ['shut', TACHE_LOW + LAUGH],
  sad: ['down', TACHE_LOW + line('M-8 32C0 24 12 24 18 31', 4)],
  worry: ['open', TACHE_LOW + ink('M-8 28C0 22 14 22 20 28C16 36-2 37-8 28Z'), true],
}
export function quan(mood = 'normal') {
  const [eye, mouth, sweat] = QUAN[mood] || QUAN.normal
  const white = (x, y) => dot(x, y, 13, INK) + dot(x, y, 11.3, '#fff')
  const eyes = white(-7, -31) + white(16, -28) + (
    eye === 'shut' ? line('M-13-28Q-8-37-1-30', 3) + line('M10-25Q16-34 22-26', 3)
    : eye === 'down' ? dot(-9, -24, 3) + dot(14, -21, 3) + `<path d="M-19-32A12 12 0 0 1 5-31Z M4-29A12 12 0 0 1 28-28Z" fill="${SKIN.blue.dark}"/>`
    : dot(-9, -25, 3) + dot(11, -23, 3))
  return ball('blue', [[-31, -16], [31, -10]]) + eyes + mouth + HAT +
    (sweat ? `<path d="M-34-26C-28-17-26-13-27-9A7 7 0 0 1-41-9C-42-13-38-18-34-26Z" fill="#d9f3ff" stroke="${INK}" stroke-width="2"/>` : '')
}

export function fan(paper = 'red', hand = 'blue') {
  const n = 7, pt = (r, i) => { const a = (-160 + i * 140 / n) * Math.PI / 180; return `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}` }
  let folds = '', ribs = ''
  for (let i = 0; i < n; i++) {
    folds += `<path d="M${pt(24, i)}L${pt(56, i)} ${pt(56, i + 1)} ${pt(24, i + 1)}Z" fill="${SKIN[paper][i % 2 ? 'dark' : 'base']}"/>`
  }
  for (let i = 0; i <= n; i++) ribs += `M0 0L${pt(25, i)}`
  let edge = ''
  for (let i = 0; i <= n; i++) edge += (i ? 'L' : 'M') + pt(56, i)
  for (let i = n; i >= 0; i--) edge += 'L' + pt(24, i)
  return `${line(ribs, 2)}${folds}<path d="${edge}Z" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle r="9" fill="${SKIN[hand].base}" stroke="${INK}" stroke-width="3"/>`
}

export const shadow = (y = 58, rx = 40) => `<ellipse cx="4" cy="${y}" rx="${rx}" ry="${rx / 6}" fill="#8aa04a" opacity=".55"/>`
export const at = (x, y, s, inner, a = 0) => `<g transform="translate(${x} ${y}) scale(${s})${a ? ` rotate(${a})` : ''}">${inner}</g>`

// Ô = a farmer (his hat is the accent). Q = the mandarin, his arm is the tail.
const GLYPH = {
  A: 'M0 60L22 0 42-2 62 58 44 62 40 48 22 49 19 62ZM27 34L36 33 31 17Z',
  N: 'M0 58L2 2 18 0 33 30 32 0 50-2 52 56 36 59 19 30 18 60Z',
  U: 'M0 2L19 0 20 34C21 46 34 45 34 33L33 0 53-2 54 34C54 70 2 72 1 36Z',
}
const glyph = (g, x, y, s, a, c) => at(x, y, s, `<path d="${GLYPH[g]}" fill="${c}" stroke="${INK}" stroke-width="5" stroke-linejoin="round" paint-order="stroke" fill-rule="evenodd"/>`, a)
export function logo() {
  let burst = ''
  for (let i = 0; i < 28; i++) { const r = i % 2 ? 42 : 72 + (i * 7 % 5) * 4, a = i * Math.PI / 14; burst += `${i ? 'L' : 'M'}${(118 + r * Math.cos(a)).toFixed(1)} ${(66 + r * Math.sin(a)).toFixed(1)}` }
  let tiles = '<rect width="205" height="32" fill="#ffe600"/>'
  ;[...'MANCALA'].forEach((ch, i) => {
    const x = 8 + i * 27
    tiles += `${i % 2 ? `<rect x="${x}" width="27" height="32" fill="#fff"/>` : ''}<text x="${x + 13.5}" y="24.5" text-anchor="middle" font-family="Merriweather,serif" font-weight="900" font-size="22" fill="${INK}">${ch}</text>${i ? `<path d="M${x} 0V32" stroke="${INK}" stroke-width="2"/>` : ''}`
  })
  return `<path d="${burst}Z" fill="#ffe600"/>` +
    at(52, 86, .98, dan('red', 'oh')) +
    `<path d="M112 14Q122 32 135 13" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M112 14Q122 32 135 13" fill="none" stroke="${SKIN.red.base}" stroke-width="7" stroke-linecap="round"/>` +
    glyph('A', 88, 42, 1.12, -6, SKIN.red.base) + glyph('N', 143, 44, .9, 8, SKIN.red.base) +
    at(246, 72, 1.12, quan('panic')) +
    // the arm with chopsticks is the tail of the Q
    `<path d="M284 126L252 88" stroke="${INK}" stroke-width="17" stroke-linecap="round"/><path d="M284 126L252 88" stroke="${SKIN.blue.base}" stroke-width="10.5" stroke-linecap="round"/><path d="M253 90L230 70M258 86L238 63" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/><path d="M253 90L230 70M258 86L238 63" stroke="#ffe600" stroke-width="2.4" stroke-linecap="round"/><circle cx="254" cy="89" r="9" fill="${SKIN.blue.base}" stroke="${INK}" stroke-width="3.2"/>` +
    glyph('U', 300, 40, 1, -5, SKIN.blue.base) + glyph('A', 346, 44, 1.16, 4, SKIN.blue.base) + glyph('N', 409, 52, .92, 12, SKIN.blue.base) +
    `<g transform="translate(146 141) rotate(-3)"><clipPath id="strip"><rect width="205" height="32" rx="16"/></clipPath><g clip-path="url(#strip)">${tiles}</g><rect width="205" height="32" rx="16" fill="none" stroke="${INK}" stroke-width="3.5"/></g>`
}
export const LOGO_BOX = '-4 -20 468 200'

const cloud = (x, y, s) => at(x, y, s, '<path d="M-70 24C-92 24-92-2-68-4C-66-34-30-52-4-34C14-50 48-38 48-12C76-16 84 22 58 24Z" fill="#fff"/>')
export function scene() {
  let rays = ''
  for (let i = 0; i < 18; i += 2) { const a = Math.PI + i * Math.PI / 17, b = a + Math.PI / 17, R = 1500; rays += `M800 560L${(800 + R * Math.cos(a)).toFixed()} ${(560 + R * Math.sin(a)).toFixed()} ${(800 + R * Math.cos(b)).toFixed()} ${(560 + R * Math.sin(b)).toFixed()}Z` }
  return `<rect width="1600" height="1000" fill="url(#sky)"/><path d="${rays}" fill="#fff" opacity=".42"/>${cloud(150, 130, 1.3)}${cloud(470, 300, .9)}${cloud(1130, 150, 1.2)}${cloud(1450, 300, 1)}`
}

// The mandarin with two fans, for the winner
export const winner = () => shadow() + at(-62, -18, .95, fan('red'), -28) + at(62, -22, .95, fan('red'), 28) + quan('laugh')

// Two farmers over a game drawn on the ground, the mandarin peeps in. First help pages.
export function story() {
  let grid = '<path d="M330 330H670A90 45 0 0 1 700 420H300A90 45 0 0 1 330 330Z" fill="#fff" stroke="#8aa04a" stroke-width="5"/>'
  for (let i = 0; i <= 5; i++) grid += `<path d="M${340 + i * 64} 331L${325 + i * 70} 419" stroke="#8aa04a" stroke-width="4"/>`
  grid += '<path d="M333 373H668" stroke="#8aa04a" stroke-width="4"/>'
  for (let i = 0; i < 20; i++) grid += at(352 + (i % 10 >> 1) * 67 + (i % 2) * 22 + (i > 9 ? -4 : 0), i > 9 ? 398 : 353, .17, dan(i % 3 ? 'gold' : 'red', 'smirk', { hat: false }))
  return at(500, 235, 1.7, quan('smile')) + at(170, 330, 2.1, shadow() + dan('red', 'grr')) + at(840, 330, 2.1, shadow() + dan('gold', 'grin')) + grid
}
