// Logica condivisa delle particelle: usata dallo sfondo della home
// (components/ParticleField.tsx) e dall'animazione di /qr (app/qr/QrReveal.tsx).
// Modulo puro: nessun React. Il campionamento usa il DOM (canvas), quindi va
// chiamato solo dal browser.

export type Point = [number, number]

export const FONT_FAMILY = '"Space Grotesk Variable", Arial, sans-serif'
export const FONT_LOAD_SPEC = '700 100px "Space Grotesk Variable"'
export const FONT_LOAD_TEXT = 'AB8+ZEROCRMR&DWWW@'

// Colori del sito (blu accent, blu chiaro accent-2, navy ink)
export const COLOR_ACCENT = '#2F6FD0'
export const COLOR_ACCENT_2 = '#4C9BFF'
export const COLOR_INK = '#06111F'
export const COLOR_RGB_ACCENT = '47,111,208'
export const COLOR_RGB_ACCENT_2 = '76,155,255'
export const COLOR_RGB_INK = '6,17,31'
// Il navy è un po' più trasparente degli altri due
export const INK_ALPHA_FACTOR = 0.8

// Fisica della home
export const SPRING = 0.018
export const FRICTION = 0.86

// Repulsione dal puntatore: raggio al quadrato (px²) e forza massima
export const REPEL_RADIUS_SQ = 12000
export const REPEL_FORCE = 2.2

/** I tre colori delle particelle con l'alpha dato (il navy è attenuato). */
export function particleColors(alpha: number): [string, string, string] {
  return [
    `rgba(${COLOR_RGB_ACCENT},${alpha})`,
    `rgba(${COLOR_RGB_ACCENT_2},${alpha})`,
    `rgba(${COLOR_RGB_INK},${alpha * INK_ALPHA_FACTOR})`,
  ]
}

/** Indice del colore (0..2) a partire dal valore casuale `c` della particella. */
export function colorIndex(c: number): 0 | 1 | 2 {
  return c < 0.55 ? 0 : c < 0.85 ? 1 : 2
}

/** Attende il caricamento del font display (non rigetta mai). */
export function waitForDisplayFont(): Promise<unknown> {
  if (typeof document === 'undefined' || !document.fonts) return Promise.resolve(undefined)
  return document.fonts.load(FONT_LOAD_SPEC, FONT_LOAD_TEXT).catch(() => undefined)
}

export function sampleShape(text: string, count: number): Point[] {
  const W = 640
  const H = 360
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')
  if (!g) return []
  g.fillStyle = '#000'
  g.fillRect(0, 0, W, H)
  g.fillStyle = '#fff'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  let size = 300
  g.font = `700 ${size}px ${FONT_FAMILY}`
  while (g.measureText(text).width > W * 0.92 && size > 40) {
    size -= 10
    g.font = `700 ${size}px ${FONT_FAMILY}`
  }
  g.fillText(text, W / 2, H / 2 + size * 0.04)
  const data = g.getImageData(0, 0, W, H).data
  const pts: Point[] = []
  for (let y = 0; y < H; y += 2) {
    for (let x = 0; x < W; x += 2) {
      if ((data[(y * W + x) * 4] ?? 0) > 128) pts.push([x / W - 0.5, y / H - 0.5])
    }
  }
  const out: Point[] = []
  for (let i = 0; i < count; i++) {
    const p: Point = pts.length ? (pts[(i * 7919) % pts.length] ?? [0, 0]) : [0, 0]
    out.push([
      p[0] + (Math.random() - 0.5) * 0.004,
      p[1] + (Math.random() - 0.5) * 0.004,
    ])
  }
  return out
}
