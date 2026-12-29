// The stadium at night. It is painted small with plain shapes, in pixels of the page, and
// Stadium.tsx turns the painting into characters. The board, the stand and the grass are painted
// where their elements are on the page.

import { seeded } from './daily'
import { colorsOf, flagUrl } from './flags'
import { stage, standSize } from './stage'

type Pen = CanvasRenderingContext2D
export type Place = { x: number; y: number; w: number; h: number }
export type Places = { board: Place; stand: Place; seats: Place }

const GUESS = '#ffd21f'
const ANSWER = '#ff4a3a'
const SKIN = ['#ffd9b8', '#f0b48a', '#d0905f', '#a5673f', '#8a5636', '#6b4128']
const HAIR = ['#3a2822', '#5b3828', '#9a5f2f', '#e0a545', '#c5502f', '#2a2733']
const CHEER_TIME = 3.6

const LOOKS = (() => {
  const random = seeded(100)
  const pick = <T,>(items: T[]) => items[Math.floor(random() * items.length)]
  return Array.from({ length: 100 }, () => ({
    skin: pick(SKIN), hair: pick(HAIR), cut: pick([0, 0, 1, 1, 2, 3, 4]), beard: random() < 0.2,
    glasses: random() < 0.15, age: random(), shirt: random(), sway: random() * 7,
  }))
})()

const STARS = (() => {
  const random = seeded(7)
  return Array.from({ length: 150 }, () => ({ x: random(), y: random(), size: random() > 0.85 ? 3 : 2, blink: random() * 9 }))
})()

const box = (g: Pen, x: number, y: number, w: number, h: number, fill: string | CanvasGradient, radius = 0) => {
  g.fillStyle = fill
  g.beginPath()
  g.roundRect(x, y, w, h, radius)
  g.fill()
}

const dot = (g: Pen, x: number, y: number, radius: number, fill: string) => {
  g.fillStyle = fill
  g.beginPath()
  g.arc(x, y, radius, 0, 7)
  g.fill()
}

const shade = (g: Pen, y0: number, y1: number, ...colors: string[]) => {
  const gradient = g.createLinearGradient(0, y0, 0, y1)
  colors.forEach((color, index) => gradient.addColorStop(index / (colors.length - 1), color))
  return gradient
}

/** A soft light. The color is a hex one, #rrggbb. */
const glow = (g: Pen, x: number, y: number, radius: number, color: string, power = 1) => {
  g.save()
  g.globalCompositeOperation = 'lighter'
  g.globalAlpha = power
  const light = g.createRadialGradient(x, y, 0, x, y, radius)
  light.addColorStop(0, color)
  light.addColorStop(0.4, color + '55')
  light.addColorStop(1, color + '00')
  g.fillStyle = light
  g.fillRect(x - radius, y - radius, radius * 2, radius * 2)
  g.restore()
}

export function createStadium() {
  const canvas = document.createElement('canvas')
  const g = canvas.getContext('2d')!
  let W = 0
  let H = 0
  /** How far up the card of every fan is, from 0 to 1, and its last color. */
  const lift = new Float32Array(100)
  const papers: string[] = Array(100).fill(GUESS)
  let before = 0
  /** How much the fans without a card step back into the dark, from 0 to 1. */
  let dim = 0
  let flag: { code: string; image: HTMLImageElement | null } = { code: '', image: null }

  function resize(width: number, height: number, detail: number) {
    W = width
    H = height
    canvas.width = Math.round(width * detail)
    canvas.height = Math.round(height * detail)
    g.setTransform(detail, 0, 0, detail, 0, 0)
  }

  function loadFlag(code: string) {
    if (flag.code === code) return
    const next = { code, image: null as HTMLImageElement | null }
    flag = next
    flagUrl(code).then((url) => {
      const image = new Image()
      image.onload = () => (next.image = image)
      image.src = url
    }, () => {})
  }

  function paintSky(t: number, horizon: number, wide: boolean) {
    g.fillStyle = shade(g, 0, Math.max(horizon, 1), '#0b0a2a', '#231a5e', '#5a2a7c')
    g.fillRect(0, 0, W, H)
    for (const { x, y, size, blink } of STARS) {
      g.globalAlpha = 0.45 + 0.45 * Math.sin(t * 1.5 + blink)
      g.fillStyle = '#ffffff'
      g.fillRect(x * W, y * horizon * 0.8, size, size)
    }
    g.globalAlpha = 1
    if (!wide) return
    // The city behind the stadium
    const random = seeded(21)
    for (let x = -10; x < W; ) {
      const w = 34 + random() * 40, h = 40 + random() * 90, y = horizon - h
      box(g, x, y, w - 3, h, '#1b1444')
      for (let a = x + 6; a < x + w - 10; a += 11) for (let b = y + 8; b < horizon - 6; b += 13) {
        const lit = random(), slow = random() * 40
        if (lit > 0.55 && Math.sin(t * 0.3 + slow) > -0.8) box(g, a, b, 5, 6, lit > 0.9 ? '#74e4ff' : '#ffc271')
      }
      x += w
    }
    // The moon, and somebody who came to see the match
    const moon = W * 0.9
    glow(g, moon, 62, 120, '#ffe9b0', 0.4)
    dot(g, moon, 62, 25, '#fff3cf')
    dot(g, moon - 8, 55, 6, '#dccb9c')
    dot(g, moon + 8, 70, 5, '#dccb9c')
    const flight = (t % 48) / 14
    if (flight < 1) {
      const x = W * (1.05 - 1.1 * flight), y = 34 + Math.sin(t * 2) * 8
      glow(g, x, y + 6, 46, '#58ffd6', 0.6)
      g.fillStyle = '#a8fff0'; g.beginPath(); g.ellipse(x, y - 5, 11, 10, 0, 0, 7); g.fill()
      g.fillStyle = '#c9c6e6'; g.beginPath(); g.ellipse(x, y, 28, 7, 0, 0, 7); g.fill()
      for (let i = -2; i < 3; i++) dot(g, x + i * 10, y + 1, 2.5, Math.floor(t * 6 + i) % 2 ? '#ff5a9d' : '#fff27a')
    }
  }

  function paintFireworks(age: number, horizon: number, colors: string[]) {
    const random = seeded(Math.floor(stage.cheer) || 1)
    for (let i = 0; i < 9; i++) {
      const x = W * (0.04 + 0.92 * random()), y = horizon * (0.1 + 0.6 * random()), time = age - i * 0.28
      const color = [...colors, '#ff7ad1', '#5fe3ff'][i % (colors.length + 2)]
      if (time < 0 || time > 1.3) continue
      const reach = 105 * (1 - (1 - time / 1.3) ** 3)
      glow(g, x, y, 130, color, 0.5 * (1 - time / 1.3))
      g.globalAlpha = 1 - time / 1.3
      for (let a = 0; a < 22; a++) {
        const far = reach * (a % 2 ? 1 : 0.62), turn = (a / 22) * Math.PI * 2
        dot(g, x + Math.cos(turn) * far, y + Math.sin(turn) * far + time * time * 26, 4, a % 3 ? color : '#ffffff')
      }
      g.globalAlpha = 1
    }
  }

  function paintTower(x: number, foot: number, side: number, t: number) {
    const top = 34
    g.strokeStyle = '#6b6496'; g.lineWidth = 5
    g.beginPath(); g.moveTo(x - 9, top + 50); g.lineTo(x - 15, foot); g.moveTo(x + 9, top + 50); g.lineTo(x + 15, foot); g.stroke()
    g.lineWidth = 3; g.beginPath()
    for (let y = top + 50; y < foot - 24; y += 24) { g.moveTo(x - 11, y); g.lineTo(x + 12, y + 24); g.moveTo(x + 11, y); g.lineTo(x - 12, y + 24) }
    g.stroke()
    // The beam
    g.save(); g.globalCompositeOperation = 'lighter'
    const beam = g.createLinearGradient(x, top, x + side * 330, foot + 210)
    beam.addColorStop(0, '#fff4c866'); beam.addColorStop(1, '#fff4c800')
    g.fillStyle = beam; g.beginPath(); g.moveTo(x - 30, top + 20); g.lineTo(x + 30, top + 20)
    g.lineTo(x + side * 480, foot + 260); g.lineTo(x + side * 90, foot + 260); g.fill(); g.restore()
    box(g, x - 44, top - 6, 88, 58, '#3b3560', 5)
    for (let a = 0; a < 4; a++) for (let b = 0; b < 3; b++) dot(g, x - 31 + a * 21, top + 6 + b * 17, 7, '#fffbe6')
    glow(g, x, top + 22, 150, '#ffeeb0', 0.75 + 0.04 * Math.sin(t * 9))
  }

  function paintBoard({ x, y, w, h }: Place, foot: number, t: number, colors: string[], cheering: boolean) {
    for (const post of [x + w * 0.16, x + w * 0.84]) {
      box(g, post - 10, y + h, 20, foot - y - h + 4, '#4a4472')
      box(g, post - 10, y + h, 6, foot - y - h + 4, '#8d85c4')
    }
    glow(g, x + w / 2, y + h / 2, w * 0.62, '#5a4bff', 0.35)
    box(g, x - 15, y - 15, w + 30, h + 30, shade(g, y - 15, y + h + 15, '#c9c2e8', '#7d75a8', '#3d3763'), 18)
    box(g, x - 7, y - 7, w + 14, h + 14, '#100d24', 12)
    // Bulbs run around the board
    const around = 2 * (w + h), count = Math.round(around / 26)
    for (let i = 0; i < count; i++) {
      let d = (i / count) * around, a = x, b = y - 11
      if (d < w) a = x + d
      else if ((d -= w) < h) { a = x + w + 11; b = y + d }
      else if ((d -= h) < w) { a = x + w - d; b = y + h + 11 }
      else { a = x - 11; b = y + h - (d - w) }
      const on = (i - Math.floor(t * (cheering ? 14 : 4))) % 4 === 0
      dot(g, a, b, 3.5, on ? '#ffffff' : colors[i % colors.length])
      if (on) glow(g, a, b, 20, colors[i % colors.length], 0.8)
    }
  }

  /** The cat from the room of Guesscii sleeps on the board, and looks up when the crowd is loud. */
  function paintCat(x: number, y: number, size: number, t: number, awake: boolean) {
    g.save(); g.translate(x, y); g.scale(size, size)
    const breath = Math.sin(t * 1.7), orange = '#ffa03c', dark = '#d06a1c'
    g.strokeStyle = orange; g.lineWidth = 9; g.lineCap = 'round'
    g.beginPath(); g.moveTo(40, -8); g.quadraticCurveTo(62, -2, 58 + Math.sin(t * (awake ? 7 : 1.3)) * 5, 26); g.stroke()
    g.fillStyle = orange; g.beginPath(); g.ellipse(8, -14 - breath * 0.6, 38, 17 + breath, 0, 0, 7); g.fill()
    g.strokeStyle = dark; g.lineWidth = 5
    g.beginPath(); for (const a of [-2, 12, 26]) { g.moveTo(a, -29); g.lineTo(a + 3, -16) } g.stroke()
    g.translate(-32, awake ? -30 : -15)
    g.fillStyle = orange
    g.beginPath(); g.moveTo(-15, -4); g.lineTo(-13, -24); g.lineTo(-2, -13); g.lineTo(4, -13); g.lineTo(14, -24); g.lineTo(16, -4); g.fill()
    dot(g, 0, 0, 16, orange)
    g.fillStyle = '#fff0d8'; g.beginPath(); g.ellipse(0, 7, 9, 6, 0, 0, 7); g.fill()
    if (awake) { dot(g, -6, -2, 3.5, '#1c1530'); dot(g, 6, -2, 3.5, '#1c1530') }
    else { g.fillStyle = '#5b2c10'; g.fillRect(-10, -1, 7, 3); g.fillRect(4, -1, 7, 3) }
    g.restore()
  }

  /** A big flag in the wind on both sides of the stand. */
  function paintFlag(x: number, foot: number, w: number, side: number, t: number) {
    const h = w * 0.75, top = foot - h - 96
    box(g, x - 4, top - 12, 8, foot - top + 12, '#d9d4f2')
    dot(g, x, top - 14, 8, '#ffd21f')
    const { image } = flag
    if (!image) return
    const slices = 24
    for (let i = 0; i < slices; i++) {
      const far = i / slices, wave = Math.sin(far * 7 - t * 4) * 9 * far, cut = image.width / slices
      const from = side < 0 ? slices - 1 - i : i
      const left = side < 0 ? x - (i + 1) * (w / slices) : x + i * (w / slices)
      g.drawImage(image, from * cut, 0, cut, image.height, left, top + wave, w / slices + 0.8, h)
      g.fillStyle = `rgb(0 0 20 / ${0.18 + 0.18 * Math.cos(far * 7 - t * 4)})`
      g.fillRect(left, top + wave, w / slices + 0.8, h)
    }
  }

  function paintFan(index: number, x: number, y: number, up: number, hop: number, t: number, colors: string[]) {
    const { skin, hair: own, cut, beard, glasses, age: luck, shirt: taste, sway } = LOOKS[index]
    const age = stage.ages[Math.floor(luck * stage.ages.length)]
    const hair = age === 3 ? '#d9dbe8' : own
    // Every other fan wears the main color of the flag
    const shirt = taste < 0.4 && colors.length < 5 ? colors[0] : colors[Math.floor(taste * colors.length)]
    g.save(); g.translate(x, y); g.globalAlpha = 1 - 0.5 * dim * (1 - up)
    box(g, -17, -27, 34, 27, '#231c63', 5)
    g.translate(0, -hop - up * 3)
    g.rotate(Math.sin(t * 1.6 + sway) * 0.025)
    if (age === 0) g.scale(0.8, 0.8)
    if (up > 0.02) {
      g.strokeStyle = skin; g.lineWidth = 5.5; g.lineCap = 'round'
      g.beginPath(); g.moveTo(-10, -14); g.lineTo(-14, -14 - 30 * up); g.moveTo(10, -14); g.lineTo(14, -14 - 30 * up); g.stroke()
      const top = -36 - 27 * up
      box(g, -18, top, 36, 24, papers[index], 2)
      g.fillStyle = '#ffffff66'; g.fillRect(-18, top, 36, 4)
      g.fillStyle = '#5a102088'; g.fillRect(-18, top + 19, 36, 5); g.fillRect(14, top, 4, 24)
    }
    if (cut === 1) box(g, -11.5, -38, 23, 25, hair, 10)
    box(g, -13.5, -19, 27, 20, shirt, 7)
    g.fillStyle = '#00000030'; g.fillRect(-13.5, -4, 27, 4)
    if (taste * 10 % 1 > 0.55) { g.fillStyle = colors[(colors.indexOf(shirt) + 1) % colors.length]; g.fillRect(-9, -19, 18, 5) }
    dot(g, 0, -27, 9.5, skin)
    if (cut < 2) box(g, -9.8, -37.5, 19.6, 8, hair, 5)
    if (cut === 2) box(g, -9.8, -38, 19.6, 10, hair, 7)
    if (cut === 3) { dot(g, -7, -33, 5.5, hair); dot(g, 0, -37, 6.5, hair); dot(g, 7, -33, 5.5, hair) }
    if (cut === 4) { box(g, -10, -38, 20, 8, colors[0], 5); g.fillRect(0, -32, 15, 3) }
    if (beard && cut !== 1 && age > 1) box(g, -7, -23, 14, 6, hair, 4)
    g.fillStyle = '#120f24'
    g.fillRect(-5.5, -28, 3.4, 4.4); g.fillRect(2.1, -28, 3.4, 4.4)
    if (glasses) g.fillRect(-7, -28, 14, 1.8)
    g.fillRect(-3, -21.5, 6, up > 0.5 || hop > 1 ? 3.2 : 1.6)
    g.restore()
  }

  function paintStand(stand: Place, seats: Place, t: number, passed: number, age: number, calm: boolean, colors: string[]) {
    const { rows, rise, width, height } = standSize(stage.columns)
    const unit = seats.w / width
    box(g, 0, stand.y, W, stand.h, shade(g, stand.y, stand.y + stand.h, '#1d1758', '#33289a'))
    // The rest of the crowd, in the dark
    const random = seeded(5), step = 40 * unit
    for (let row = 0; row < rows; row++) {
      const y = seats.y + (height - (rows - 1 - row) * rise) * unit
      box(g, 0, y - rise * unit, W, 4 * unit, '#5a4fd0')
      for (const side of [-1, 1]) {
        const edge = side < 0 ? seats.x : seats.x + seats.w
        for (let i = 0; i * step < W / 2; i++) {
          const x = edge + side * (i + 1) * step, tone = random(), move = random() * 7
          if (x < -step || x > W + step) continue
          const hop = age < CHEER_TIME ? Math.max(0, Math.sin(t * 9 + move)) * 6 : Math.sin(t * 1.4 + move) * 0.8
          g.globalAlpha = 0.34
          box(g, x - 12 * unit, y - (18 + hop) * unit, 24 * unit, 19 * unit, colors[Math.floor(tone * colors.length)], 6 * unit)
          dot(g, x, y - (26 + hop) * unit, 9 * unit, SKIN[Math.floor(move * 0.8)])
          g.globalAlpha = 1
          // Somebody takes a picture
          if (!calm && Math.sin(t * 1.1 + move * 40 + i * 9 + row * 5) > 0.997) glow(g, x, y - 26 * unit, 40 * unit, '#ffffff')
        }
      }
    }
    for (const x of [seats.x - 5, seats.x + seats.w + 1]) box(g, x, stand.y, 4, stand.h, '#8d85ff')

    const dimmed = stage.cards.some((card) => card) ? 1 : 0
    dim = calm ? dimmed : dim + (dimmed - dim) * (1 - Math.exp(-passed * 6))
    g.save(); g.translate(seats.x, seats.y); g.scale(unit, unit)
    for (let back = 0; back < rows; back++) {
      for (let column = 0; column < stage.columns; column++) {
        const index = column * rows + (rows - 1 - back), card = stage.cards[index]
        if (card) papers[index] = card === 'guess' ? GUESS : ANSWER
        const wanted = card ? 1 : 0
        lift[index] = calm ? wanted : lift[index] + (wanted - lift[index]) * (1 - Math.exp(-passed * 17))
        const time = age - column * (0.7 / stage.columns)
        const hop = age < CHEER_TIME && time > 0 ? Math.max(0, Math.sin(time * 6)) * 12 * (1 - age / CHEER_TIME) : 0
        paintFan(index, column * 40 + 20, height - (rows - 1 - back) * rise, lift[index], hop, calm ? 0 : t, colors)
      }
    }
    g.restore()

    // A garland above the crowd and a band of lights below it, in the colors of the flag
    const bulbs = Math.ceil(W / 34)
    g.strokeStyle = '#120e30'; g.lineWidth = 3; g.beginPath()
    for (let i = 0; i <= bulbs * 4; i++) { const x = (i / 4) * 34; g.lineTo(x, stand.y + 5 + Math.abs(Math.sin((x / 170) * Math.PI)) * 9) }
    g.stroke()
    for (let i = 0; i <= bulbs; i++) {
      const x = i * 34 + 10, y = stand.y + 10 + Math.abs(Math.sin((x / 170) * Math.PI)) * 9, color = colors[i % colors.length]
      const power = 0.5 + 0.5 * Math.sin(t * 2.4 + i * 1.7)
      dot(g, x, y, 5, color)
      glow(g, x, y, 26, color === '#3a3540' ? '#ffffff' : color, 0.35 + 0.5 * power)
    }
    const band = stand.y + stand.h - 12
    box(g, 0, band, W, 16, '#0c0920')
    for (let i = -1; i < W / 60 + 1; i++) {
      const x = i * 60 + ((t * 40) % (60 * colors.length)) % 60, turn = Math.floor((t * 40) / 60)
      box(g, x, band + 4, 44, 8, colors[(((i - turn) % colors.length) + colors.length) % colors.length], 2)
    }
  }

  function paintGrass(top: number, bottom: number, t: number) {
    const stripe = Math.max(70, W / 12)
    for (let i = 0; i * stripe < W; i++) {
      box(g, i * stripe, top, stripe + 1, H - top + 200, i % 2 ? '#0f6b3c' : '#148a4b')
    }
    g.strokeStyle = '#d9ffe4'; g.lineWidth = 4; g.globalAlpha = 0.75
    g.beginPath(); g.moveTo(0, top + 16); g.lineTo(W, top + 16); g.stroke()
    g.beginPath(); g.ellipse(W / 2, bottom + 30, Math.min(W * 0.42, 520), Math.min(150, bottom - top), 0, 0, 7); g.stroke()
    g.globalAlpha = 1
    glow(g, W * 0.2, top + 60, 330, '#c8ffb0', 0.2 + 0.01 * Math.sin(t * 9))
    glow(g, W * 0.8, top + 60, 330, '#c8ffb0', 0.2)
  }

  /** The time stands still for players who do not want motion. */
  function paint(t: number, { board, stand, seats }: Places, calm: boolean) {
    const passed = Math.min(0.1, Math.max(0, t - before))
    before = t
    if (calm) t = 30
    loadFlag(stage.code)
    const colors = colorsOf(stage.code)
    const age = calm ? Infinity : (performance.now() - stage.cheer) / 1000
    const cheering = age < CHEER_TIME
    const wide = W >= 700
    const horizon = stand.y
    paintSky(t, horizon, wide)
    if (cheering) paintFireworks(age, horizon, colors)
    if (wide) for (const side of [1, -1]) paintTower(side > 0 ? Math.max(50, board.x - 90) : Math.min(W - 50, board.x + board.w + 90), horizon, side, t)
    else for (const x of [0, W]) glow(g, x, 0, 220, '#ffeeb0', 0.6)
    paintBoard(board, horizon, t, colors, cheering)
    paintCat(board.x + board.w * 0.8, board.y - 14, wide ? 0.95 : 0.62, t, cheering)
    paintGrass(stand.y + stand.h, Math.max(H, stand.y + stand.h + 150), t)
    paintStand(stand, seats, t, passed, age, calm, colors)
    if (wide) {
      const foot = stand.y + stand.h + 70, w = Math.min(200, seats.x - 44)
      // Only where there is space for them, because all 100 fans have to be seen
      if (w > 60) {
        paintFlag(26, foot, w, 1, t)
        paintFlag(W - 26, foot, w, -1, t)
      }
    }
  }

  return { canvas, resize, paint }
}
