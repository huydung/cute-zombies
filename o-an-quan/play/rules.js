// Cells 0-4: player 0, 5: mandarin, 6-10: player 1, 11: mandarin. The board is a ring.
export const QUAN = [5, 11]
export const owner = c => c < 6 ? 0 : 1
const next = (c, dir) => (c + dir + 12) % 12

export function newGame({ citizens = 5, value = 5, small = false, turn = 0 } = {}) {
  return {
    n: Array.from({ length: 12 }, (_, c) => QUAN.includes(c) ? 0 : citizens),
    q: Array.from({ length: 12 }, (_, c) => QUAN.includes(c) ? 1 : 0),
    got: [0, 0], quan: [0, 0], turn, over: false, value, small,
  }
}
export const copy = s => ({ ...s, n: [...s.n], q: [...s.q], got: [...s.got], quan: [...s.quan] })
export const score = (s, p) => s.got[p] + s.quan[p] * s.value
export const canPlay = (s, c) => !s.over && !QUAN.includes(c) && owner(c) === s.turn && s.n[c] > 0
export const moves = s => s.n.flatMap((_, c) => canPlay(s, c) ? [[c, 1], [c, -1]] : [])

// Plays a whole turn. Changes s and returns the steps for the animation.
export function play(s, cell, dir) {
  const steps = [], p = s.turn, empty = c => !s.n[c] && !s.q[c]
  let at = cell, hand = 0, ate = false
  const take = c => { hand = s.n[c]; s.n[c] = 0; at = c; steps.push({ t: 'take', c }) }
  take(cell)
  for (;;) {
    const a = next(at, dir), b = next(a, dir)
    if (hand) { s.n[a]++; hand--; at = a; ate = false; steps.push({ t: 'drop', c: a }); continue }
    if (QUAN.includes(a)) break
    if (!empty(a)) { if (ate) break; take(a); continue }
    // A mandarin with fewer than 5 citizens is still too small to capture
    if (empty(b) || (s.q[b] && s.n[b] < 5 && !s.small)) break
    steps.push({ t: 'eat', c: b, p, n: s.n[b], q: s.q[b] })
    s.got[p] += s.n[b]; s.quan[p] += s.q[b]; s.n[b] = s.q[b] = 0
    at = b; ate = true
  }
  if (QUAN.every(empty)) {
    for (let c = 0; c < 12; c++) if (!QUAN.includes(c)) { s.got[owner(c)] += s.n[c]; s.n[c] = 0 }
    s.over = true
    steps.push({ t: 'end' })
    return steps
  }
  s.turn = 1 - p
  const own = s.turn * 6
  if (s.n.slice(own, own + 5).every(n => !n)) {
    for (let c = own; c < own + 5; c++) s.n[c] = 1
    s.got[s.turn] -= 5 // can go below zero: the player owes citizens
    steps.push({ t: 'refill', p: s.turn })
  }
  return steps
}

// level 0: random, 1: takes the most it can, 2: also looks at the answer
export function choose(s, level, random = Math.random) {
  const all = moves(s), me = s.turn
  if (!level) return all[Math.floor(random() * all.length)]
  const rated = all.map(m => {
    const t = copy(s)
    play(t, ...m)
    const lead = x => score(x, me) - score(x, 1 - me)
    let v = level === 1 ? score(t, me) : lead(t)
    if (level === 2 && !t.over) v = Math.min(...moves(t).map(r => { const u = copy(t); play(u, ...r); return lead(u) }))
    return [v, m]
  })
  const best = Math.max(...rated.map(r => r[0])), top = rated.filter(r => r[0] === best)
  return top[Math.floor(random() * top.length)][1]
}
