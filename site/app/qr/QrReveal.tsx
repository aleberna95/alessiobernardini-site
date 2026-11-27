'use client'

import { useEffect, useMemo, useRef } from 'react'
import {
  COLOR_ACCENT,
  COLOR_ACCENT_2,
  colorIndex,
  particleColors,
  REPEL_FORCE,
  REPEL_RADIUS_SQ,
  sampleShape,
  waitForDisplayFont,
  type Point,
} from '@/lib/particles'

const SIZE = 25

// Timeline (ms dal mount)
const QR_AT = 0 // le particelle partono verso il QR
const SCAN_AT = 1100 // inizia la linea di scansione
const AB_AT = 1900 // le particelle vanno verso "AB"
const REDIRECT_AT = 2900
const REDUCED_REDIRECT_AT = 350
// Se a AB_AT il font non è pronto si aspetta al massimo altri 300 ms
const FONT_GRACE = 300

// Fisica: più rapida della home (0.018 / 0.86) perché il QR deve formarsi in ~1 s
const SPRING = 0.045
const FRICTION = 0.82

// Ampiezza dell'oscillazione: ridotta con QR fermo, altrimenti il QR "trema"
const WOBBLE_QR = 0.4
const WOBBLE_AB = 1.2

const NAVY = 'rgba(6,17,31,0.9)'
const PARTICLE_ALPHA = 0.9
const SCAN_PAD = 16 // la linea sporge dal QR di 8px per lato
const SCAN_HIT = 10 // distanza (px) entro cui la particella si illumina
const FINDER_SWAP_DIST = 20 // il finder torna al colore del sito a <20px dal target AB

type Cell = {
  r: number
  c: number
  finder: boolean
}

/**
 * Costruisce una matrice che *sembra* un QR reale: 3 finder pattern agli
 * angoli, timing pattern, alignment pattern e dati pseudo-casuali ma
 * deterministici (nessun mismatch di hydration). Non è scansionabile: è puro
 * effetto scenico prima del redirect.
 */
function buildCells(): Cell[] {
  const dark: boolean[][] = Array.from({ length: SIZE }, () => Array(SIZE).fill(false))
  const finder: boolean[][] = Array.from({ length: SIZE }, () => Array(SIZE).fill(false))
  const reserved: boolean[][] = Array.from({ length: SIZE }, () => Array(SIZE).fill(false))

  const placeFinder = (r0: number, c0: number) => {
    for (let i = -1; i <= 7; i++) {
      for (let j = -1; j <= 7; j++) {
        const r = r0 + i
        const c = c0 + j
        if (r < 0 || r >= SIZE || c < 0 || c >= SIZE) continue
        reserved[r][c] = true
        if (i >= 0 && i <= 6 && j >= 0 && j <= 6) {
          const isDark =
            i === 0 || i === 6 || j === 0 || j === 6 || (i >= 2 && i <= 4 && j >= 2 && j <= 4)
          dark[r][c] = isDark
          finder[r][c] = isDark
        } else {
          dark[r][c] = false // separatore (quiet zone)
        }
      }
    }
  }
  placeFinder(0, 0)
  placeFinder(0, SIZE - 7)
  placeFinder(SIZE - 7, 0)

  // Timing pattern
  for (let i = 8; i < SIZE - 8; i++) {
    if (!reserved[6][i]) {
      dark[6][i] = i % 2 === 0
      reserved[6][i] = true
    }
    if (!reserved[i][6]) {
      dark[i][6] = i % 2 === 0
      reserved[i][6] = true
    }
  }

  // Alignment pattern 5x5 in basso a destra
  const ac = SIZE - 7
  for (let i = -2; i <= 2; i++) {
    for (let j = -2; j <= 2; j++) {
      const r = ac + i
      const c = ac + j
      dark[r][c] = Math.max(Math.abs(i), Math.abs(j)) !== 1
      reserved[r][c] = true
    }
  }

  // PRNG deterministico (mulberry32) per i moduli dati
  let seed = 0x9e3779b9
  const rand = () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (!reserved[r][c]) dark[r][c] = rand() < 0.46
    }
  }

  const cells: Cell[] = []
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (!dark[r][c]) continue
      cells.push({
        r,
        c,
        finder: finder[r][c],
      })
    }
  }
  return cells
}


interface QrParticle {
  x: number
  y: number
  vx: number
  vy: number
  s: number
  c: number
  cell: number
  u: number // posizione dentro la cella (0..1, con margine)
  v: number
  finder: boolean
  swapped: boolean
}

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

export default function QrReveal({ destination }: { destination: string }) {
  const cells = useMemo(() => buildCells(), [])
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const cv = canvasRef.current
    if (!cv) return
    const ctx = cv.getContext('2d')
    if (!ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const w0 = window.innerWidth
    const h0 = window.innerHeight
    const count = w0 < 720 ? 1300 : 2600
    const margin = 0.12

    const state = {
      parts: [] as QrParticle[],
      ab: null as Point[] | null,
      pointerX: -9999,
      pointerY: -9999,
      raf: 0,
      done: false,
      disposed: false,
      start: performance.now() - QR_AT,
    }
    const timers: number[] = []

    for (let i = 0; i < count; i++) {
      const cell = i % cells.length
      state.parts.push({
        x: Math.random() * w0,
        y: Math.random() * h0,
        vx: 0,
        vy: 0,
        s: 1.2 + Math.random() * 2.6,
        c: Math.random(),
        cell,
        u: margin + Math.random() * (1 - 2 * margin),
        v: margin + Math.random() * (1 - 2 * margin),
        finder: cells[cell]?.finder ?? false,
        swapped: false,
      })
    }

    const go = () => {
      if (state.done) return
      state.done = true
      window.location.replace(destination)
    }

    const cols = particleColors(PARTICLE_ALPHA)

    const draw = (elapsed: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = cv.clientWidth
      const h = cv.clientHeight
      if (!w || !h) return
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
        cv.width = Math.round(w * dpr)
        cv.height = Math.round(h * dpr)
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      // Layout QR
      const side = Math.min(w, h) * (w < 900 ? 0.72 : 0.42)
      const moduleSize = side / SIZE
      const qrCx = w / 2
      const cy = h * 0.44
      const qrLeft = qrCx - side / 2
      const qrTop = cy - side / 2
      const maxR = moduleSize * 0.45
      // Layout AB
      const boxW = w < 900 ? w * 0.9 : w * 0.5
      const boxH = boxW * 0.5625

      const ab = state.ab
      const abPhase = !reduced && elapsed >= AB_AT && ab !== null
      const scanning = !reduced && elapsed >= SCAN_AT && elapsed < AB_AT
      const scanY = scanning
        ? qrTop + easeInOutCubic((elapsed - SCAN_AT) / (AB_AT - SCAN_AT)) * side
        : -9999
      const amp = abPhase ? WOBBLE_AB : WOBBLE_QR
      const t = performance.now() * 0.001
      const px = state.pointerX
      const py = state.pointerY

      for (let i = 0; i < state.parts.length; i++) {
        const p = state.parts[i]
        if (!p) continue
        let tx: number
        let ty: number
        const tg = abPhase ? ab?.[i] : undefined
        if (tg) {
          tx = qrCx + tg[0] * boxW
          ty = cy + tg[1] * boxH
        } else {
          const cell = cells[p.cell]
          tx = qrLeft + ((cell?.c ?? 0) + p.u) * moduleSize
          ty = qrTop + ((cell?.r ?? 0) + p.v) * moduleSize
        }
        if (reduced) {
          p.x = tx
          p.y = ty
        } else {
          tx += Math.sin(t + i) * amp
          ty += Math.cos(t * 0.8 + i) * amp
          p.vx += (tx - p.x) * SPRING
          p.vy += (ty - p.y) * SPRING
          const dx = p.x - px
          const dy = p.y - py
          const d2 = dx * dx + dy * dy
          if (d2 < REPEL_RADIUS_SQ) {
            const f = ((REPEL_RADIUS_SQ - d2) / REPEL_RADIUS_SQ) * REPEL_FORCE
            const d = Math.sqrt(d2) || 1
            p.vx += (dx / d) * f
            p.vy += (dy / d) * f
          }
          p.vx *= FRICTION
          p.vy *= FRICTION
          p.x += p.vx
          p.y += p.vy
          if (tg && p.finder && !p.swapped && Math.hypot(tx - p.x, ty - p.y) < FINDER_SWAP_DIST) {
            p.swapped = true
          }
        }
        if (scanning && Math.abs(p.y - scanY) < SCAN_HIT) {
          ctx.fillStyle = COLOR_ACCENT_2
        } else if (p.finder && !p.swapped) {
          ctx.fillStyle = NAVY
        } else {
          ctx.fillStyle = cols[colorIndex(p.c)]
        }
        ctx.beginPath()
        ctx.arc(p.x, p.y, Math.min(p.s, maxR), 0, 6.2832)
        ctx.fill()
      }

      if (scanning) {
        ctx.save()
        ctx.shadowBlur = 12
        ctx.shadowColor = 'rgba(47,111,208,0.6)'
        ctx.fillStyle = COLOR_ACCENT
        ctx.fillRect(qrLeft - SCAN_PAD / 2, scanY - 1, side + SCAN_PAD, 2)
        ctx.restore()
      }
    }

    const loop = () => {
      if (state.disposed) return
      draw(performance.now() - state.start)
      state.raf = requestAnimationFrame(loop)
    }

    const onPointerMove = (e: PointerEvent) => {
      state.pointerX = e.clientX
      state.pointerY = e.clientY
    }
    const resetPointer = () => {
      state.pointerX = -9999
      state.pointerY = -9999
    }
    const onResizeReduced = () => draw(0)

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('blur', resetPointer)

    if (reduced) {
      // QR fermo, disegnato una volta, poi redirect quasi immediato
      draw(0)
      window.addEventListener('resize', onResizeReduced)
      timers.push(window.setTimeout(go, REDUCED_REDIRECT_AT))
    } else {
      state.raf = requestAnimationFrame(loop)
      timers.push(window.setTimeout(go, REDIRECT_AT))

      // "AB": il campionamento va in parallelo al QR, che non dipende dal font
      const sampleAb = () => {
        if (state.ab || state.disposed) return
        state.ab = sampleShape('AB', count)
      }
      void waitForDisplayFont().then(sampleAb)
      timers.push(window.setTimeout(sampleAb, AB_AT + FONT_GRACE))
    }

    return () => {
      state.disposed = true
      cancelAnimationFrame(state.raf)
      timers.forEach((id) => window.clearTimeout(id))
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('blur', resetPointer)
      window.removeEventListener('resize', onResizeReduced)
    }
  }, [cells, destination])

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Reindirizzamento in corso"
      className="fixed inset-0 z-[100] overflow-hidden bg-bg"
    >
      {/* Prefetch della destinazione per chi ha connessione lenta */}
      <link rel="prefetch" href={destination} />

      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 z-0 block h-full w-full" />

      <div
        aria-hidden="true"
        className="absolute top-[18px] left-[clamp(20px,5vw,64px)] z-[2] inline-flex size-8 items-center justify-center rounded-[7px] bg-ink font-[family-name:var(--font-display)] font-bold text-white"
      >
        B<span className="text-accent-2">A</span>
      </div>

      <div className="absolute inset-x-0 bottom-[max(48px,calc(env(safe-area-inset-bottom)+32px))] z-[2] flex flex-col items-center">
        <div className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-[13px] text-muted">
          <span className="text-accent">›</span>
          <span>ti porto sul sito</span>
          <span
            aria-hidden="true"
            className="inline-block h-[14px] w-[7px] bg-accent animate-[qr-blink_1s_steps(1)_infinite] motion-reduce:animate-none"
          />
        </div>
        <a
          href={destination}
          className="mt-1 inline-flex min-h-11 items-center px-4 font-[family-name:var(--font-mono)] text-xs text-faint hover:text-text"
        >
          salta →
        </a>
      </div>
    </div>
  )
}
