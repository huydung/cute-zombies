import * as art from './art.js'
import { TEXT } from './text.js'
import { QUAN, owner, newGame, play, choose, canPlay, score } from './rules.js'

const $ = (q, el = document) => el.querySelector(q)
const app = $('#app'), dialog = $('#ask')
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`)
const wait = ms => new Promise(r => setTimeout(r, ms))
const calm = matchMedia('(prefers-reduced-motion: reduce)')

// ---------- settings
const KEY = 'o-an-quan'
const opt = { music: true, sound: true, lang: navigator.language.startsWith('vi') ? 'vi' : 'en', citizens: 5, value: 5, small: false, names: ['', ''] }
try { Object.assign(opt, JSON.parse(localStorage.getItem(KEY))) } catch { /* first visit, or storage is blocked */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(opt)) } catch { /* play on without saving */ } }
let T = TEXT[opt.lang] || TEXT.en

// ---------- sounds, made in code
let audio
const LOOP = 80 * 60 / 58, LEAD = .5 // seconds: the file has half a second of the loop on both sides, so the seam is never heard
const music = { data: null, source: null, volume: null }
async function playMusic() {
  if (!opt.music) return music.volume?.gain.setTargetAtTime(0, audio.currentTime, .15)
  audio ??= new AudioContext()
  if (!document.hidden) audio.resume()
  if (!music.data) {
    const loading = music.data = fetch('music.mp3').then(r => r.arrayBuffer()).then(b => audio.decodeAudioData(b))
    loading.catch(() => { music.data = null }) // no music now, the next touch tries again
  }
  const buffer = await music.data.catch(() => null)
  if (!buffer) return
  if (!music.source) {
    music.volume = new GainNode(audio, { gain: 0 })
    music.source = new AudioBufferSourceNode(audio, { buffer, loop: true, loopStart: LEAD, loopEnd: LEAD + LOOP })
    music.source.connect(music.volume).connect(audio.destination)
    music.source.start(0, LEAD)
  }
  music.volume.gain.setTargetAtTime(opt.music ? .5 : 0, audio.currentTime, .6)
}
// Browsers allow sound only after a touch or a key
for (const e of ['pointerup', 'keydown']) addEventListener(e, () => { if (opt.music && !music.source) playMusic() })
document.addEventListener('visibilitychange', () => audio?.[document.hidden ? 'suspend' : 'resume']())
function tone(from, to, time, delay = 0, type = 'sine', loud = .25) {
  if (!opt.sound) return
  audio ??= new AudioContext()
  if (!document.hidden) audio.resume()
  const t = audio.currentTime + delay, o = audio.createOscillator(), g = audio.createGain()
  o.type = type
  o.frequency.setValueAtTime(from, t)
  o.frequency.exponentialRampToValueAtTime(to, t + time)
  g.gain.setValueAtTime(loud, t)
  g.gain.exponentialRampToValueAtTime(.001, t + time)
  o.connect(g).connect(audio.destination)
  o.start(t)
  o.stop(t + time)
}
const NOTES = [392, 440, 523, 587, 659, 784, 880, 1047]
const sfx = {
  click: () => tone(600, 300, .07),
  drop: i => tone(NOTES[i % 8], NOTES[i % 8] * .6, .12, 0, 'triangle'),
  eat: () => [0, 2, 4].forEach((n, i) => tone(NOTES[n], NOTES[n], .16, i * .07, 'triangle')),
  cheer: () => [0, 2, 4, 5, 4, 5, 7].forEach((n, i) => tone(NOTES[n], NOTES[n], .22, i * .1, 'triangle')),
}

// ---------- drawings used many times
const SKINS = ['red', 'gold']
$('#defs').innerHTML = `<defs>${art.DEFS}${SKINS.map(s => art.MOODS.map(m => `<g id="${s}-${m}">${art.dan(s, m, { hat: false })}</g>`).join('')).join('')}</defs>`
$('#scene').innerHTML = art.scene()
const svg = (box, inner, cls = '') => `<svg viewBox="${box}" class="${cls}" aria-hidden="true">${inner}</svg>`
const FACE = '-66 -80 132 148', HEAD = '-52 -52 104 104'
const logo = () => `<h1 class="logo" aria-label="Ô Ăn Quan">${svg(art.LOGO_BOX, art.logo())}</h1>`
const ICON = {
  home: 'M3 11L12 3l9 8M6 9v11h12V9M10 20v-6h4v6', redo: 'M20 11A8 8 0 1 0 18 17M20 4v7h-7', flag: 'M5 21V4M5 4c5-3 8 3 14 0v10c-6 3-9-3-14 0',
  on: 'M4 9v6h4l5 5V4L8 9ZM16 9q3 3 0 6M18.5 6q6 6 0 12', off: 'M4 9v6h4l5 5V4L8 9ZM16 9l6 6M22 9l-6 6', tune: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3M20 16a3 3 0 1 1-3-3 3 3 0 0 1 3 3', mute: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3M20 16a3 3 0 1 1-3-3 3 3 0 0 1 3 3M3 3l18 18', back: 'M15 4l-8 8 8 8', next: 'M9 4l8 8-8 8', info: 'M12 11v7M12 6v.5',
}
const icon = n => `<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="${ICON[n]}"/></svg>`
const button = (id, label, cls = '') => `<button data-go="${id}" class="btn ${cls}">${label}</button>`
const tool = (id, name, label) => `<button data-go="${id}" class="tool" aria-label="${label}" title="${label}">${icon(name)}</button>`

// ---------- moving between screens
let actions = {}, game = null
function show(cls, html, handlers) {
  app.className = cls
  app.innerHTML = html
  actions = handlers
  document.documentElement.lang = opt.lang
}
app.addEventListener('click', e => {
  const b = e.target.closest('[data-go]')
  if (b) { sfx.click(); actions[b.dataset.go]?.(b) }
})
// The back button or gesture of the phone
function enter() { if (!history.state) history.pushState(1, '') }
const leave = () => history.state ? history.back() : menu()
addEventListener('popstate', async () => {
  if (dialog.open) { history.pushState(1, ''); return dialog.close('') }
  if (game && !game.s.over) {
    history.pushState(1, '')
    if (await ask(T.leave, [['', T.no], ['yes', T.yes]]) === 'yes') { game = null; leave() }
  } else { game = null; menu() }
})
// side: 1 turns the question to the far player, 'both' gives each player their own answer
function ask(question, answers, side) {
  const part = list => `<h2>${esc(question)}</h2><div>${list.map(([v, l]) => `<button class="btn" value="${v}">${esc(l)}</button>`).join('')}</div>`
  dialog.innerHTML = `<form method="dialog">${side === 'both' ? `<section class="turned">${part([answers[1]])}</section><section>${part([answers[0]])}</section>` : part(answers)}</form>`
  dialog.classList.toggle('turned', side === 1)
  dialog.returnValue = ''
  dialog.showModal()
  return new Promise(r => dialog.addEventListener('close', () => r(dialog.returnValue), { once: true }))
}
dialog.addEventListener('click', e => { if (e.target.closest('button')) sfx.click() })

// ---------- menus
let installer = null
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installer = e; if (app.classList.contains('main')) menu() })
addEventListener('appinstalled', () => { installer = null; if (app.classList.contains('main')) menu() })

const CROWD = [[60, 60, .5, 'red', 'smirk'], [150, 92, .72, 'gold', 'oh'], [232, 52, .46, 'red', 'oh'], [330, 98, .98, 'red', 'grin'], [452, 84, .74, 'gold', 'shout'], [520, 52, .56, 'red', 'oh'], [604, 74, .68, 'gold', 'grin']]
const hero = () => svg('-72 -78 144 140', art.shadow(50, 60) + art.quan('panic'), 'giant') +
  svg('10 0 650 160', [...CROWD].sort((a, b) => a[1] - b[1]).map(([x, y, s, skin, mood]) => art.at(x, y, s, art.shadow() + art.dan(skin, mood))).join(''), 'crowd')
const page = (cls, inner, handlers) => show(`menu ${cls}`, hero() + `<main>${logo()}${inner}</main>`, handlers)

function menu() {
  page('main', `<nav>${button('one', T.one)}${button('two', T.two)}${button('settings', T.settings)}${button('help', T.help)}${installer ? button('install', T.install, 'red') : ''}</nav>
    <p class="langs"><button data-go="vi" lang="vi" aria-pressed="${opt.lang === 'vi'}">Tiếng Việt</button><button data-go="en" lang="en" aria-pressed="${opt.lang === 'en'}">English</button><button data-go="info">${T.info}</button></p>`, {
    one: () => { enter(); levels() }, two: () => { enter(); names() }, settings: () => { enter(); settings() }, help: () => { enter(); help(0) }, info: () => { enter(); info() },
    vi: () => language('vi'), en: () => language('en'), install: () => installer?.prompt(),
  })
}
function language(l) { opt.lang = l; T = TEXT[l]; save(); menu() }
function levels() {
  page('', `<nav><h2>${T.level}</h2>${T.levels.map((l, i) => button(i, l)).join('')}${button('back', T.back, 'plain')}</nav>`,
    { 0: () => start(0), 1: () => start(1), 2: () => start(2), back: leave })
}
function names() {
  page('', `<form><h2>${T.names}</h2>${[0, 1].map(i => `<label>${T.player} ${i + 1}<input maxlength="12" autocomplete="off" value="${esc(opt.names[i])}" placeholder="${T.player} ${i + 1}"></label>`).join('')}
    <button class="btn">${T.play}</button><button type="button" data-go="back" class="btn plain">${T.back}</button></form>`, { back: leave })
  $('form', app).onsubmit = e => {
    e.preventDefault()
    opt.names = [...app.querySelectorAll('input')].map(i => i.value.trim())
    save()
    start(null)
  }
}
function settings() {
  const row = (id, label, value) => `<div class="row"><span id="l-${id}">${label}</span><button data-go="${id}" class="btn" aria-describedby="l-${id}">${value}</button></div>`
  const change = f => () => { f(); save(); settings() }
  page('', `<section><h2>${T.settings}</h2>${row('music', T.music, opt.music ? T.on : T.off)}${row('sound', T.sound, opt.sound ? T.on : T.off)}${row('citizens', T.citizens, opt.citizens)}${row('value', T.value, opt.value)}${row('small', T.small, opt.small ? T.on : T.off)}${button('back', T.back, 'plain')}</section>`, {
    music: change(() => { opt.music = !opt.music; playMusic() }), sound: change(() => { opt.sound = !opt.sound }), citizens: change(() => { opt.citizens = opt.citizens === 5 ? 3 : opt.citizens + 1 }),
    value: change(() => { opt.value = 15 - opt.value }), small: change(() => { opt.small = !opt.small }), back: leave,
  })
}
function info() {
  page('', `<section><h2>${T.info}</h2>${T.credits.map(c => `<p>${c}</p>`).join('')}${button('back', T.back, 'plain')}</section>`, { back: leave })
}

// ---------- the board: 12 cells around a ring, upright on narrow screens
// Face to face, everyone's lands lie in a row in front of them, taller when the screen has room
function geometry(box, face) {
  const ratio = box.width / box.height, upright = !face && ratio < 1, tall = face && ratio < 2.4
  const [w, h, q] = upright ? [170, 98, 122] : tall ? [100, Math.max(118, Math.min(240, 350 / ratio - 28)), 92] : [108, 118, 130]
  const W = upright ? 2 * w : 2 * q + 5 * w, H = upright ? 2 * q + 5 * h : 2 * h
  const cells = Array.from({ length: 12 }, (_, c) => {
    const near = c < 6, i = near ? c : 10 - c
    if (c === 5) return upright ? { x: 0, y: 0, w: W, h: q } : { x: W - q, y: 0, w: q, h: H }
    if (c === 11) return upright ? { x: 0, y: H - q, w: W, h: q } : { x: 0, y: 0, w: q, h: H }
    return upright ? { x: near ? w : 0, y: q + (4 - i) * h, w, h } : { x: q + i * w, y: near ? h : 0, w, h }
  })
  return { upright, W, H, cells, edge: tall ? 8 : 22, turned: c => face && c > 4 && c < 11 }
}
const FRAME = '#8aa04a'
function frame(g) {
  let d = ''
  for (const [c, r] of g.cells.entries()) {
    if (QUAN.includes(c)) d += g.upright ? `M0 ${c === 5 ? r.h : r.y}H${g.W}` : `M${c === 5 ? r.x : r.w} 0V${g.H}`
    else if (g.upright ? c < 4 : c < 4) d += g.upright ? `M0 ${r.y}H${g.W}` : `M${r.x + r.w} 0V${g.H}`
  }
  d += g.upright ? `M${g.W / 2} ${g.cells[5].h}V${g.cells[11].y}` : `M${g.cells[11].w} ${g.H / 2}H${g.cells[5].x}`
  return `<rect x="4" y="7" width="${g.W}" height="${g.H}" rx="58" fill="${FRAME}" opacity=".35"/><rect width="${g.W}" height="${g.H}" rx="58" fill="#fffdf4" stroke="${FRAME}" stroke-width="5"/><path d="${d}" stroke="${FRAME}" stroke-width="3.5"/>`
}
// Where n citizens stand in a cell, as large as they fit
function spots(r, c, n, hasQuan) {
  let b = { x: r.x + 8, y: r.y + 8, w: r.w - 16, h: r.h - 20 }
  if (QUAN.includes(c)) {
    const wide = r.w > r.h
    b = wide ? { x: r.x + 26, y: r.y + 10, w: r.w - 52, h: r.h - 20 } : { x: r.x + 16, y: r.y + 24, w: r.w - 32, h: r.h - 48 }
    if (hasQuan) b = wide ? { ...b, x: r.x + 130, w: r.w - 156 } : { ...b, y: r.y + 122, h: r.h - 146 }
  }
  let cols = 1, d = 0
  for (let k = 1; k <= n; k++) { const s = Math.min(b.w / k, b.h / Math.ceil(n / k), 42); if (s > d || (game?.face && s === d)) { d = s; cols = k } }
  const rows = Math.ceil(n / cols)
  return Array.from({ length: n }, (_, i) => {
    const y = i / cols | 0, inRow = y === rows - 1 ? n - y * cols : cols
    return { x: b.x + b.w / 2 + (i % cols - (inRow - 1) / 2) * d, y: b.y + b.h / 2 + (y - (rows - 1) / 2) * d, k: d * .9 / 100, a: (i * 37 + c * 23) % 25 - 12 }
  })
}
const quanSpot = (r, n) => !n ? { x: r.x + r.w / 2, y: r.y + r.h / 2 + 7, k: Math.min(.9, r.w / 125) }
  : r.w > r.h ? { x: r.x + 82, y: r.y + r.h / 2 + 8, k: .78 } : { x: r.x + r.w / 2, y: r.y + 76, k: Math.min(.82, r.w / 125) }
// The far player's half of the board, seen from their side
const turn180 = (r, p) => ({ ...p, x: 2 * r.x + r.w - p.x, y: 2 * r.y + r.h - p.y, a: (p.a || 0) + 180 })
const css = p => `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) scale(${p.k.toFixed(3)}) rotate(${p.a || 0}deg)`
const hand = (skin, a) => `<g transform="rotate(${a})"><path d="M-14-9H2V-13Q2-16 6-16H24A5 5 0 0 1 24-6H14A5 5 0 0 1 13 3A5 5 0 0 1 11 11H-2Q-6 13-14 11Z" fill="${art.SKIN[skin].base}" stroke="#141414" stroke-width="3" stroke-linejoin="round"/><path d="M4-6H14M4 3H13" stroke="#141414" stroke-width="2.5" stroke-linecap="round"/></g>`
// The chosen cell: a two-tone card, a farmer on top, hands to both sides
function chosen(g, c) {
  const r = g.cells[c], skin = SKINS[owner(c)], v = g.upright
  return {
    under: v ? `<rect x="${r.x + 2}" y="${r.y + 2}" width="${r.w - 4}" height="${r.h / 2 - 2}" fill="#b9c3e6"/><rect x="${r.x + 2}" y="${r.y + r.h / 2}" width="${r.w - 4}" height="${r.h / 2 - 2}" fill="#fff0a0"/>`
      : `<rect x="${r.x + 2}" y="${r.y + 2}" width="${r.w / 2 - 2}" height="${r.h - 4}" fill="#b9c3e6"/><rect x="${r.x + r.w / 2}" y="${r.y + 2}" width="${r.w / 2 - 2}" height="${r.h - 4}" fill="#fff0a0"/>`,
    over: `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="none" stroke="#141414" stroke-width="4"/>` +
      (v ? art.at(r.x + r.w / 2, r.y - 13, 1.1, hand(skin, -90)) + art.at(r.x + r.w / 2, r.y + r.h + 13, 1.1, hand(skin, 90)) + art.at(owner(c) ? r.x + 6 : r.x + r.w - 6, r.y + r.h / 2, .4, art.dan(skin, 'oh'))
        : art.at(r.x - 13, r.y + r.h / 2, 1.1, hand(skin, 0).replace('rotate(0)', 'scale(-1 1)')) + art.at(r.x + r.w + 13, r.y + r.h / 2, 1.1, hand(skin, 0)) + art.at(r.x + r.w / 2, owner(c) ? r.y + 4 : r.y + 2, .4, art.dan(skin, 'oh'))),
  }
}

// ---------- playing
const mode = level => level === null ? 'two players' : ['easy', 'normal', 'difficult'][level] // for the site's play counts
async function start(level) {
  const names = [0, 1].map(p => p && level !== null ? T.computer : (level === null && opt.names[p]) || `${T.player} ${p + 1}`)
  const face = level === null && matchMedia('(hover: none) and (pointer: coarse)').matches // a phone or tablet between two players
  const me = game = { level, names, face, s: newGame(opt), cells: [], pool: [[], []], shown: { got: [0, 0], quan: [0, 0] }, busy: true, pick: null }
  show(face ? 'play face' : 'play', `
    <section class="panel p1"></section><section class="panel p0"></section>
    ${logo()}
    <div class="tools">${tool('home', 'home', T.home)}${tool('redo', 'redo', T.redo)}${face ? '' : tool('flag', 'flag', T.flag)}${tool('music', opt.music ? 'tune' : 'mute', T.music)}${tool('sound', opt.sound ? 'on' : 'off', T.sound)}</div>
    <div class="table"><svg id="board" role="group" aria-label="Ô Ăn Quan"><g class="base"></g><g class="under"></g><g class="stones"></g><g class="over" pointer-events="none"></g><g class="hits"></g></svg><div class="shout" role="status"></div></div>`, {
    home: () => history.state ? history.back() : menu(),
    redo: async () => { if (await ask(T.restart, [['', T.no], ['yes', T.yes]]) === 'yes') start(level) },
    flag: async () => {
      const p = me.s.turn
      if (await ask(T.resign(names[p]), [['', T.no], ['yes', T.yes]], face && p) === 'yes' && game === me) result(me, 1 - p, false)
    },
    music: b => { opt.music = !opt.music; save(); playMusic(); b.innerHTML = icon(opt.music ? 'tune' : 'mute') },
    sound: b => { opt.sound = !opt.sound; save(); b.innerHTML = icon(opt.sound ? 'on' : 'off') },
  })
  const layer = $('.stones')
  for (let c = 0; c < 12; c++) {
    me.cells[c] = []
    if (QUAN.includes(c)) me.cells[c].quan = stone(layer, 'quan')
    for (let i = 0; i < me.s.n[c]; i++) me.cells[c].push(stone(layer, SKINS[owner(c)]))
  }
  layout()
  const first = await ask(T.first, [['0', names[0]], ['1', names[1]]], face && 'both')
  if (game !== me) return
  if (first === '') { game = null; return leave() }
  me.s.turn = +first
  window.track?.('game_start', { mode: mode(level) })
  turn(me)
}
function stone(layer, skin) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'g')
  el.setAttribute('class', 'stone')
  layer.append(el)
  const nth = layer.children.length // neighbours get different faces
  const s = { el, skin, rest: art.REST[nth * 3 % art.REST.length], fierce: art.FIERCE[(nth * 2 + (nth / 5 | 0)) % art.FIERCE.length] }
  mood(s, skin === 'quan' ? 'normal' : s.rest)
  return s
}
function mood(s, m) {
  if (s.mood === m) return
  s.mood = m
  s.el.innerHTML = s.skin === 'quan' ? art.quan(m) : `<use href="#${s.skin}-${m}"/>`
}
function layout() {
  if (!game || !$('#board')) return
  const box = $('.table').getBoundingClientRect(), g = game.g = geometry(box, game.face)
  $('#board').setAttribute('viewBox', `${-g.edge} -26 ${g.W + 2 * g.edge} ${g.H + 56}`)
  $('.base').innerHTML = frame(g)
  for (let c = 0; c < 12; c++) arrange(c)
  refresh()
}
addEventListener('resize', layout)
function arrange(c) {
  const list = game.cells[c], r = game.g.cells[c], place = p => css(game.g.turned(c) ? turn180(r, p) : p)
  spots(r, c, list.length, !!list.quan).forEach((p, i) => { list[i].el.style.transform = place(p) })
  if (list.quan) {
    list.quan.el.style.transform = place(quanSpot(r, list.length))
    // Five citizens around him: now he can be captured
    mood(list.quan, list.length >= 5 || (game.s.small && list.length) ? 'worry' : 'normal')
  }
}
// Everyone in the lands of the side to move gets fierce, the others relax
function faces() {
  game.cells.forEach((list, c) => {
    const angry = !QUAN.includes(c) && owner(c) === game.s.turn && !game.s.over
    for (const s of list) { mood(s, angry ? s.fierce : s.rest); s.el.classList.toggle('angry', angry) }
  })
}
// Panels, playable cells, chosen cell
function refresh() {
  const { s, g, names, level, busy, pick, shown } = game, human = p => level === null || !p
  for (const p of [0, 1]) {
    const now = s.turn === p && !s.over
    const status = !now ? T.waiting : !human(p) ? (busy ? T.moving : T.thinking) : busy ? T.moving : pick === null ? T.pick : T.direction
    const el = $(`.p${p}`)
    el.classList.toggle('now', now)
    el.innerHTML = `${svg(HEAD, `<use href="#${SKINS[p]}-${now ? 'evil' : 'smile'}"/>`, 'who')}<b class="name">${esc(names[p])}</b><span class="status">${status}</span>
      <span class="got">${svg(HEAD, '<use href="#red-smile"/>')}${shown.got[p]} ${svg('-60 -76 120 128', art.quan())}${shown.quan[p]}</span><strong class="score">${shown.got[p] + shown.quan[p] * s.value}</strong>${game.face ? tool('flag', 'flag', T.flag) : ''}`
    if (game.face) $('.tool', el).hidden = !now
  }
  const mine = !busy && human(s.turn)
  let hits = ''
  g.cells.forEach((r, c) => {
    const n = game.cells[c].length, can = mine && canPlay(s, c)
    hits += `<text x="${r.x + (QUAN.includes(c) ? r.w / 2 : r.w - 7)}" y="${r.y + r.h - 7}" text-anchor="${QUAN.includes(c) ? 'middle' : 'end'}"${g.turned(c) ? ` transform="rotate(180 ${r.x + r.w / 2} ${r.y + r.h / 2})"` : ''}>${n || ''}</text>`
    if (can) hits += `<rect class="cell" data-c="${c}" x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" tabindex="0" role="button" aria-pressed="${pick === c}" aria-label="${T.land(n)}"/>`
  })
  const sel = pick === null ? { under: '', over: '' } : chosen(g, pick)
  if (pick !== null) {
    const r = g.cells[pick], v = g.upright, out = 34
    // +1 is right for the lower player and left for the upper one (up and down when upright)
    const ahead = owner(pick) ? 'first' : 'last', dir = side => v ? (side === 'first' ? 1 : -1) * (owner(pick) ? -1 : 1) : side === ahead ? 1 : -1
    hits += v
      ? `<rect class="way" data-d="${dir('first')}" x="${r.x}" y="${r.y - out}" width="${r.w}" height="${r.h / 2 + out}" role="button" tabindex="0" aria-label="${T.up}"/><rect class="way" data-d="${dir('last')}" x="${r.x}" y="${r.y + r.h / 2}" width="${r.w}" height="${r.h / 2 + out}" role="button" tabindex="0" aria-label="${T.down}"/>`
      : `<rect class="way" data-d="${dir('first')}" x="${r.x - out}" y="${r.y}" width="${r.w / 2 + out}" height="${r.h}" role="button" tabindex="0" aria-label="${T.left}"/><rect class="way" data-d="${dir('last')}" x="${r.x + r.w / 2}" y="${r.y}" width="${r.w / 2 + out}" height="${r.h}" role="button" tabindex="0" aria-label="${T.right}"/>`
  }
  $('.under').innerHTML = (mine ? g.cells.map((r, c) => canPlay(s, c) ? `<rect class="can" x="${r.x + 2}" y="${r.y + 2}" width="${r.w - 4}" height="${r.h - 4}"/>` : '').join('') : '') + sel.under
  $('.over').innerHTML = pick !== null && g.turned(pick) ? `<g transform="rotate(180 ${g.cells[pick].x + g.cells[pick].w / 2} ${g.cells[pick].y + g.cells[pick].h / 2})">${sel.over}</g>` : sel.over
  $('.hits').innerHTML = hits
  if (!game.face) $('[data-go=flag]').hidden = !human(s.turn)
}
function tap(el) {
  if (!game || game.busy || !el) return
  if (el.dataset.d) return go(game, game.pick, +el.dataset.d)
  if (!el.dataset.c) { if (game.pick !== null) { game.pick = null; refresh() } return }
  sfx.click()
  game.pick = +el.dataset.c
  refresh()
  $('.way')?.focus({ preventScroll: true })
}
app.addEventListener('click', e => { if (e.target.closest('#board')) tap(e.target.closest('.cell,.way') || $('#board')) })
addEventListener('keydown', e => {
  if (!game || game.busy || dialog.open) return
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.cell,.way')) { e.preventDefault(); tap(e.target) }
  if (e.key === 'Escape' && game.pick !== null) { game.pick = null; refresh() }
  const way = { ArrowLeft: T.left, ArrowRight: T.right, ArrowUp: T.up, ArrowDown: T.down }[e.key]
  if (way && game.pick !== null) tap([...app.querySelectorAll('.way')].find(w => w.getAttribute('aria-label') === way))
})

async function turn(me) {
  if (game !== me) return
  me.busy = false
  me.pick = null
  faces()
  refresh()
  if (me.level === null || !me.s.turn) return
  await wait(1000)
  if (game === me) go(me, ...choose(me.s, me.level))
}
const flash = async (me, text, ms, to = [me.s.turn]) => { // face to face: to = who should read it
  const el = $('.shout')
  sfx.cheer()
  el.innerHTML = me.face ? [1, 0].map(p => `<div class="${p ? 'turned' : ''}">${to.includes(p) ? `<span>${text}</span>` : ''}</div>`).join('') : `<span>${text}</span>`
  await wait(ms)
  if (game === me) el.innerHTML = ''
}
// The citizens fly to the panel of player p
function fly(stones, p) {
  const box = $(`.p${p} .got`).getBoundingClientRect(), m = $('#board').getScreenCTM().inverse()
  const to = new DOMPoint(box.x + (game.face && p ? box.width - 20 : 20), box.y + box.height / 2).matrixTransform(m)
  stones.forEach((s, i) => {
    mood(s, s.skin === 'quan' ? 'panic' : 'cry')
    s.el.parentNode.append(s.el)
    s.el.classList.remove('angry')
    s.el.classList.add('fly')
    s.el.style.transitionDelay = `${Math.min(i * 40, 400)}ms`
    s.el.style.transform = css({ ...to, x: to.x, y: to.y, k: .2 })
  })
}
async function go(me, cell, dir) {
  const { s, cells, pool, shown } = me, p = s.turn, before = { got: s.got[p], quan: s.quan[p] }
  me.busy = true
  me.pick = null
  // Show this player as moving until the animation is over
  const real = { ...s, n: [...s.n], q: [...s.q], got: [...s.got], quan: [...s.quan] }
  const steps = play(real, cell, dir)
  const eaten = steps.filter(x => x.t === 'eat').reduce((a, x) => a + x.n, 0)
  let hand = [], i = 0
  refresh()
  for (const x of steps) {
    if (x.t === 'take') {
      hand = cells[x.c].splice(0)
      for (const h of hand) { mood(h, 'roar'); h.el.classList.remove('angry'); h.el.parentNode.append(h.el); h.el.classList.add('up') }
      const r = me.g.cells[x.c]
      hand.forEach((h, k) => { h.el.style.transform = css({ x: r.x + r.w / 2 + (k - (hand.length - 1) / 2) * Math.min(26, 90 / hand.length), y: r.y + r.h / 2 + (k % 2 ? 7 : -7), k: .42, a: me.face && p ? 180 : 0 }) })
      refresh()
      await wait(380)
    } else if (x.t === 'drop') {
      const h = hand.shift()
      h.el.classList.remove('up')
      mood(h, owner(x.c) === p && !QUAN.includes(x.c) ? h.fierce : h.rest)
      cells[x.c].push(h)
      arrange(x.c)
      sfx.drop(i++)
      refresh()
      await wait(270)
    } else if (x.t === 'eat') {
      const taken = cells[x.c].splice(0)
      pool[p].push(...taken)
      const all = [...taken]
      if (x.q) { all.push(cells[x.c].quan); cells[x.c].quan = null }
      fly(all, p)
      sfx.eat()
      await wait(750)
      if (game !== me) return
      shown.got[p] += x.n
      shown.quan[p] += x.q
      for (const a of all) a.el.remove()
      refresh()
      await wait(200)
    }
    if (game !== me) return
  }
  Object.assign(s, real)
  const last = steps.at(-1)
  if (s.over) {
    refresh()
    cells.forEach((list, c) => { if (list.length) fly(list, owner(c)) })
    await flash(me, T.end, 2200, [0, 1])
    if (game === me) { shown.got = [...s.got]; result(me, score(s, 0) === score(s, 1) ? null : +(score(s, 1) > score(s, 0)), true) }
    return
  }
  if (s.quan[p] > before.quan) await flash(me, T.mandarin, 1900, [p])
  else if (eaten > 10) await flash(me, T.great, 1700, [p])
  if (game !== me) return
  if (last.t === 'refill') {
    const own = last.p * 6, box = $(`.p${last.p} .got`).getBoundingClientRect(), from = new DOMPoint(box.x + 20, box.y).matrixTransform($('#board').getScreenCTM().inverse())
    for (let c = own; c < own + 5; c++) {
      const back = pool[last.p].pop() || pool[1 - last.p].pop()
      const n = stone($('.stones'), back?.skin || SKINS[last.p])
      n.el.style.transform = css({ x: from.x, y: from.y, k: .2 })
      n.el.getBoundingClientRect() // start the flight from here
      cells[c].push(n)
      arrange(c)
    }
    shown.got[last.p] -= 5
    refresh()
    await wait(600)
  }
  turn(me)
}
// Now and then someone changes their face
setInterval(() => {
  if (!game || game.busy || calm.matches || document.hidden) return
  const list = game.cells.flat(), s = list[Math.random() * list.length | 0]
  if (!s) return
  const angry = s.mood === s.fierce, faces = angry ? art.FIERCE : art.REST, next = faces[Math.random() * faces.length | 0]
  s[angry ? 'fierce' : 'rest'] = next
  mood(s, next)
}, 700)

function result(me, winner, counted) {
  const { s, names, level } = me, alone = level !== null, lost = alone && winner === 1
  game = null
  window.track?.('game_finish', { mode: mode(level), ...(alone && { result: winner === null ? 'draw' : lost ? 'lose' : 'win' }) })
  const title = winner === null ? T.draw : !alone ? T.wins(names[winner]) : lost ? T.lose : T.win
  const crowd = (skin, m) => [[-150, 30, .42], [-112, -48, .32], [152, 24, .42], [118, -56, .32], [-84, 52, .3], [86, 54, .32]].map(([x, y, k], i) => art.at(x, y, k, art.dan(i % 2 ? skin : 'red', m), (i * 47) % 40 - 20)).join('')
  const pic = winner === null ? art.at(-62, 6, 1, art.shadow() + art.dan('red', 'smirk')) + art.at(62, 6, 1, art.shadow() + art.dan('gold', 'smirk'))
    : lost ? art.at(0, 0, 1, art.shadow() + art.quan('sad')) + art.at(-112, 22, .7, art.shadow() + art.dan('gold', 'happy')) + art.at(112, 22, .7, art.shadow() + art.dan('gold', 'happy'))
    : crowd('gold', 'happy') + art.winner()
  const head = text => `<h1>${esc(text)}</h1>${counted ? `<p class="scores">${names.map((n, p) => `<span>${esc(n)} <b>${score(s, p)}</b></span>`).join('')}</p>` : ''}`
  const own = p => winner === null ? T.draw : winner === p ? T.win : T.lose // face to face, everyone reads their own result
  show('result', `<main>${me.face ? `<header class="turned">${head(own(1))}</header>` : head(title)}
    ${svg('-185 -92 370 165', pic, 'pic')}${me.face ? `<header>${head(own(0))}</header>` : ''}<nav>${button('again', T.again)}${button('back', T.back, 'plain')}</nav></main>`, { again: () => start(level), back: leave })
}

// ---------- help pages, drawn with the same board
const G = geometry(false)
function still(n, { q = [1, 1], pick, hi = [], arrows = [], out = [] } = {}) {
  const sel = pick === undefined ? { under: '', over: '' } : chosen(G, pick)
  let s = frame(G) + hi.map(([c, color]) => { const r = G.cells[c]; return `<rect x="${r.x + 2}" y="${r.y + 2}" width="${r.w - 4}" height="${r.h - 4}" fill="${color}"/>` }).join('') + sel.under
  n.forEach((k, c) => {
    const hasQuan = QUAN.includes(c) && q[c === 5 ? 0 : 1]
    spots(G.cells[c], c, k, hasQuan).forEach((p, i) => { s += `<use href="#${(i + c) % 3 ? SKINS[owner(c)] : SKINS[1 - owner(c)]}-${owner(c) || QUAN.includes(c) ? art.REST[(i + c) % art.REST.length] : art.FIERCE[(i + c) % art.FIERCE.length]}" transform="translate(${p.x} ${p.y}) scale(${p.k}) rotate(${p.a})"${out.includes(c) ? ' opacity=".35"' : ''}/>` })
    if (hasQuan) { const p = quanSpot(G.cells[c], k); s += art.at(p.x, p.y, p.k, art.quan(k > 4 ? 'worry' : 'normal')) }
  })
  s += sel.over
  arrows.forEach(([a, b, label, color = '#bd0129'], i) => {
    const m = c => typeof c === 'number' ? { x: G.cells[c].x + G.cells[c].w / 2, y: G.cells[c].y + G.cells[c].h / 2 } : c
    const A = m(a), B = m(b), up = Math.max(36, Math.abs(B.x - A.x) * .28), top = Math.min(A.y, B.y) - 22 - up
    s += `<path d="M${A.x} ${A.y - 24}Q${(A.x + B.x) / 2} ${top} ${B.x} ${B.y - 26}" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round"/><path d="M${A.x} ${A.y - 24}Q${(A.x + B.x) / 2} ${top} ${B.x} ${B.y - 26}" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" marker-end="url(#tip)"/>` +
      (label ? `<circle cx="${(A.x + B.x) / 2}" cy="${(top + (A.y + B.y) / 2 - 25) / 2}" r="15" fill="${color}"/><text x="${(A.x + B.x) / 2}" y="${(top + (A.y + B.y) / 2 - 25) / 2 + 6.5}" text-anchor="middle" class="num">${label}</text>` : '')
  })
  return svg('-22 -70 844 330', `<defs><marker id="tip" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto"><path d="M0 0L10 5 0 10Z" fill="#bd0129"/></marker></defs>${s}`)
}
const YOU = '#ffe9e4', THEM = '#fff3c4', STOP = '#e3e3e3', YES = '#dff2c0'
const lands = (from, color) => [0, 1, 2, 3, 4].map(i => [from + i, color])
const PICTURES = [
  () => svg('30 60 940 390', art.story()),
  () => svg('30 60 940 390', art.at(320, 262, 2.6, art.shadow() + art.quan('laugh')) + art.at(705, 250, 1, `<path d="M-190-130H190V120H-190Z" fill="#fffdf4" stroke="#141414" stroke-width="7" stroke-linejoin="round"/><text x="0" y="22" text-anchor="middle" class="sum">2 − 5 = −3</text>`) + art.at(905, 392, .85, art.dan('gold', 'oh'))),
  () => still([5, 5, 5, 5, 5, 0, 5, 5, 5, 5, 5, 0], { hi: [...lands(0, YOU), ...lands(6, THEM)] }),
  () => still([5, 5, 5, 5, 5, 0, 5, 5, 5, 5, 5, 0], { pick: 2 }),
  () => still([0, 1, 1, 2, 0, 3, 4, 1, 6, 0, 2, 1], { hi: [[0, YOU], [3, YES]], arrows: [[0, 1, 1], [1, 2, 2], [3, 4, 3]] }),
  () => still([1, 0, 4, 2, 0, 3, 4, 1, 6, 0, 2, 1], { hi: [[1, STOP], [2, YES]], arrows: [[0, 2, ''], [2, { x: 90, y: -10 }, '+4']] }),
  () => still([0, 3, 0, 0, 2, 3, 4, 1, 6, 0, 2, 1], { hi: [[2, STOP], [3, STOP]] }),
  () => still([1, 1, 1, 1, 1, 3, 4, 1, 6, 0, 2, 1], { hi: lands(0, YOU) }),
  () => still([2, 1, 0, 3, 1, 0, 0, 4, 0, 1, 2, 0], { q: [0, 0], hi: [...lands(0, YOU), ...lands(6, THEM)] }),
]
function help(i) {
  const [title, body] = T.pages[i], last = i === PICTURES.length - 1
  show('help', `<main><figure>${PICTURES[i]()}</figure><article><h1>${title}</h1><p>${body}</p></article>
    <nav>${button('prev', icon('back') + (i ? T.prev : T.back), 'plain')}<span>${i + 1} / ${PICTURES.length}</span>${button('next', last ? T.done : T.next + icon('next'))}</nav></main>`, {
    prev: () => i ? help(i - 1) : leave(), next: () => last ? leave() : help(i + 1),
  })
}

menu()
