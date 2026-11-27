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

// Timeline (ms dal mount). Ogni particella fa un tween curvo con ritardo suo:
// FORM_* e MORPH_* dicono quanto dura l'onda e il volo del singolo punto.
const FORM_AT = 0 // sparse → QR
const FORM_STAGGER = 900 // ritardo massimo tra la prima e l'ultima particella
const FORM_DUR = 1600 // durata del volo di ciascuna particella
const SCAN_AT = 2700 // inizio della linea di scansione (il QR è fermo)
const SCAN_DUR = 1100
const MORPH_AT = 4000 // QR → AB
const MORPH_STAGGER = 700
const MORPH_DUR = 1500
const REDIRECT_AT = 6600 // AB resta visibile ~400 ms, poi la home
const REDUCED_REDIRECT_AT = 350
// Se a MORPH_AT il font non è pronto si aspetta al massimo altri 300 ms
const FONT_GRACE = 300

// Easing "acquoso": easeOutBack morbido (piccolo superamento e ritorno)
const BACK_C1 = 1.2
const BACK_C3 = BACK_C1 + 1
const ANTICIPATION = 0.15 // primo 15% del tempo: partenza lenta (easeInSine)

// Curva del tween: spostamento perpendicolare del punto di controllo
// (frazione della distanza), con verso uguale per tutte le particelle
const CURVE_MIN = 0.18
const CURVE_MAX = 0.35
const FORM_SWIRL = 1 // orario
const MORPH_SWIRL = -1 // antiorario
const FORM_JITTER = 80 // ms di rumore sul ritardo
const MORPH_JITTER = 60
const DUR_VARIANCE = 0.15 // durata × (0.85..1.15)

// Squash and stretch: il raggio cresce del 25% a metà volo
const STRETCH = 0.25

// Vita mentre è ferma: oscillazione lenta, che cresce in 400 ms dopo l'arrivo
const WOBBLE_QR = 0.6
const WOBBLE_AB = 1.2
const WOBBLE_FREQ = 0.6
const WOBBLE_RAMP = 400

// Puntatore: offset separato dal tween (repulsione + molla di ritorno a zero)
const OFF_SPRING = 0.06
const OFF_FRICTION = 0.86

const GLOW_FADE = 250 // ms di dissolvenza dell'accensione da scansione

const NAVY = 'rgba(6,17,31,0.9)'
const PARTICLE_ALPHA = 0.9
const SCAN_PAD = 16 // la linea sporge dal QR di 8px per lato
const SCAN_HIT = 10 // distanza (px) entro cui la particella si illumina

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


const easeInSine = (x: number) => 1 - Math.cos((x * Math.PI) / 2)
const easeInOutSine = (x: number) => -(Math.cos(Math.PI * x) - 1) / 2
const easeOutBack = (x: number) => {
  const m = x - 1
  return 1 + BACK_C3 * m * m * m + BACK_C1 * m * m
}
/** Easing del volo: partenza piano (anticipazione), poi easeOutBack. */
const flyEase = (x: number) =>
  easeOutBack(x < ANTICIPATION ? easeInSine(x / ANTICIPATION) * ANTICIPATION : x)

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
    const n = w0 < 720 ? 1300 : 2600
    const margin = 0.12

    // Stato per particella in array tipizzati: nel ciclo di disegno solo aritmetica
    const fromX = new Float32Array(n)
    const fromY = new Float32Array(n)
    const toX = new Float32Array(n)
    const toY = new Float32Array(n)
    const ctrlX = new Float32Array(n)
    const ctrlY = new Float32Array(n)
    const delay = new Float32Array(n)
    const dur = new Float32Array(n)
    const offX = new Float32Array(n)
    const offY = new Float32Array(n)
    const offVx = new Float32Array(n)
    const offVy = new Float32Array(n)
    const glow = new Float32Array(n)
    const radius = new Float32Array(n)
    const colorVal = new Float32Array(n)
    const phase = new Float32Array(n)
    const cellIdx = new Uint16Array(n)
    const cu = new Float32Array(n) // posizione dentro la cella (0..1, con margine)
    const cv_ = new Float32Array(n)
    const finder = new Uint8Array(n)
    const qrX = new Float32Array(n) // target QR (per chi non ha il target AB)
    const qrY = new Float32Array(n)

    for (let i = 0; i < n; i++) {
      const cell = i % cells.length
      radius[i] = 1.2 + Math.random() * 2.6
      colorVal[i] = Math.random()
      phase[i] = Math.random() * 6.2832
      cellIdx[i] = cell
      cu[i] = margin + Math.random() * (1 - 2 * margin)
      cv_[i] = margin + Math.random() * (1 - 2 * margin)
      finder[i] = cells[cell]?.finder ? 1 : 0
      fromX[i] = Math.random() * w0
      fromY[i] = Math.random() * h0
    }

    const state = {
      ab: null as Point[] | null,
      pointerX: -9999,
      pointerY: -9999,
      raf: 0,
      done: false,
      disposed: false,
      start: performance.now(),
      // transizione corrente
      ts: 0, // inizio (ms dal mount)
      kind: 0 as 0 | 1, // 0 = formazione, 1 = morph
      morphStarted: false,
      lastNow: 0,
    }
    const timers: number[] = []

    const go = () => {
      if (state.done) return
      state.done = true
      window.location.replace(destination)
    }

    const cols = particleColors(PARTICLE_ALPHA)

    // Layout condiviso da transizioni e disegno
    const layout = () => {
      const w = cv.clientWidth
      const h = cv.clientHeight
      const side = Math.min(w, h) * (w < 900 ? 0.72 : 0.42)
      const moduleSize = side / SIZE
      const qrCx = w / 2
      const cy = h * 0.44
      const boxW = w < 900 ? w * 0.9 : w * 0.5
      return {
        w,
        h,
        side,
        moduleSize,
        qrCx,
        cy,
        qrLeft: qrCx - side / 2,
        qrTop: cy - side / 2,
        maxR: moduleSize * 0.45,
        boxW,
        boxH: boxW * 0.5625,
      }
    }

    /** Posizione del tween (senza offset del puntatore) della particella i. */
    const tweenPos = (i: number, elapsed: number, out: Float32Array) => {
      const d = dur[i]
      const u = d > 0 ? Math.min(1, Math.max(0, (elapsed - state.ts - delay[i]) / d)) : 1
      const t = flyEase(u)
      const m = 1 - t
      out[0] = m * m * fromX[i] + 2 * m * t * ctrlX[i] + t * t * toX[i]
      out[1] = m * m * fromY[i] + 2 * m * t * ctrlY[i] + t * t * toY[i]
    }

    const tmp = new Float32Array(2)

    /** Prepara una transizione: from = posizione attuale, nuovi to/delay/dur/ctrl. */
    const beginTransition = (kind: 0 | 1, elapsed: number) => {
      const L = layout()
      const ab = state.ab
      const swirl = kind === 0 ? FORM_SWIRL : MORPH_SWIRL
      const stagger = kind === 0 ? FORM_STAGGER : MORPH_STAGGER
      const jitter = kind === 0 ? FORM_JITTER : MORPH_JITTER
      const baseDur = kind === 0 ? FORM_DUR : MORPH_DUR

      // Nuovi target
      let minX = Infinity
      let maxX = -Infinity
      for (let i = 0; i < n; i++) {
        const cell = cells[cellIdx[i]]
        qrX[i] = L.qrLeft + ((cell?.c ?? 0) + cu[i]) * L.moduleSize
        qrY[i] = L.qrTop + ((cell?.r ?? 0) + cv_[i]) * L.moduleSize
      }
      const newX = new Float32Array(n)
      const newY = new Float32Array(n)
      for (let i = 0; i < n; i++) {
        const tg = kind === 1 ? ab?.[i] : undefined
        newX[i] = tg ? L.qrCx + tg[0] * L.boxW : qrX[i]
        newY[i] = tg ? L.cy + tg[1] * L.boxH : qrY[i]
        if (newX[i] < minX) minX = newX[i]
        if (newX[i] > maxX) maxX = newX[i]
      }
      const spanX = maxX - minX || 1
      const maxDist = L.side * 0.7071 || 1

      // Punto di partenza: dove la particella è disegnata ora (nessun salto)
      if (kind === 1) {
        const tt = performance.now() * 0.001
        for (let i = 0; i < n; i++) {
          tweenPos(i, elapsed, tmp)
          const k = Math.min(1, Math.max(0, (elapsed - state.ts - delay[i] - dur[i]) / WOBBLE_RAMP))
          fromX[i] = tmp[0] + Math.sin(tt * WOBBLE_FREQ + phase[i]) * WOBBLE_QR * k
          fromY[i] = tmp[1] + Math.cos(tt * WOBBLE_FREQ * 0.8 + phase[i]) * WOBBLE_QR * k
        }
      }

      for (let i = 0; i < n; i++) {
        toX[i] = newX[i]
        toY[i] = newY[i]
        const dx = toX[i] - fromX[i]
        const dy = toY[i] - fromY[i]
        const dist = Math.hypot(dx, dy)
        // Controllo: punto medio spostato in perpendicolare, stesso verso per tutti
        const k = (CURVE_MIN + Math.random() * (CURVE_MAX - CURVE_MIN)) * dist * swirl
        ctrlX[i] = (fromX[i] + toX[i]) / 2 - dy / (dist || 1) * k
        ctrlY[i] = (fromY[i] + toY[i]) / 2 + dx / (dist || 1) * k
        const wave =
          kind === 0
            ? Math.min(1, Math.hypot(toX[i] - L.qrCx, toY[i] - L.cy) / maxDist)
            : (toX[i] - minX) / spanX
        delay[i] = Math.max(0, wave * stagger + (Math.random() * 2 - 1) * jitter)
        dur[i] = baseDur * (1 + (Math.random() * 2 - 1) * DUR_VARIANCE)
      }
      state.kind = kind
      state.ts = elapsed
    }

    const draw = (elapsed: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const L = layout()
      const { w, h } = L
      if (!w || !h) return
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
        cv.width = Math.round(w * dpr)
        cv.height = Math.round(h * dpr)
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      const nowMs = performance.now()
      const dt = state.lastNow ? Math.min(64, nowMs - state.lastNow) : 16
      state.lastNow = nowMs

      // Avvio del morph: serve il campionamento di "AB" (o il fallback)
      if (!reduced && !state.morphStarted && elapsed >= MORPH_AT && state.ab) {
        state.morphStarted = true
        beginTransition(1, elapsed)
      }

      const morph = state.kind === 1
      const scanning = !reduced && elapsed >= SCAN_AT && elapsed < SCAN_AT + SCAN_DUR
      const scanY = scanning
        ? L.qrTop + easeInOutSine((elapsed - SCAN_AT) / SCAN_DUR) * L.side
        : -9999
      const amp = reduced ? 0 : morph ? WOBBLE_AB : WOBBLE_QR
      const tt = nowMs * 0.001
      const px = state.pointerX
      const py = state.pointerY
      const glowStep = dt / GLOW_FADE

      for (let i = 0; i < n; i++) {
        const d = dur[i]
        const uLin = d > 0 ? Math.min(1, Math.max(0, (elapsed - state.ts - delay[i]) / d)) : 1
        const t = flyEase(uLin)
        const m = 1 - t
        let x = m * m * fromX[i] + 2 * m * t * ctrlX[i] + t * t * toX[i]
        let y = m * m * fromY[i] + 2 * m * t * ctrlY[i] + t * t * toY[i]

        // Vita da ferma: oscillazione che cresce in 400 ms dopo l'arrivo
        if (amp > 0 && uLin >= 1) {
          const k = Math.min(1, (elapsed - state.ts - delay[i] - d) / WOBBLE_RAMP) * amp
          x += Math.sin(tt * WOBBLE_FREQ + phase[i]) * k
          y += Math.cos(tt * WOBBLE_FREQ * 0.8 + phase[i]) * k
        }

        // Puntatore: offset con fisica a molla, si somma al tween
        if (!reduced) {
          const dx = x + offX[i] - px
          const dy = y + offY[i] - py
          const d2 = dx * dx + dy * dy
          if (d2 < REPEL_RADIUS_SQ) {
            const f = ((REPEL_RADIUS_SQ - d2) / REPEL_RADIUS_SQ) * REPEL_FORCE
            const dd = Math.sqrt(d2) || 1
            offVx[i] += (dx / dd) * f
            offVy[i] += (dy / dd) * f
          }
          offVx[i] = (offVx[i] - offX[i] * OFF_SPRING) * OFF_FRICTION
          offVy[i] = (offVy[i] - offY[i] * OFF_SPRING) * OFF_FRICTION
          offX[i] += offVx[i]
          offY[i] += offVy[i]
          x += offX[i]
          y += offY[i]
        }

        // Scansione: i finder non si accendono, così il QR resta riconoscibile
        if (scanning && !finder[i] && Math.abs(y - scanY) < SCAN_HIT) glow[i] = 1
        else if (glow[i] > 0) glow[i] = Math.max(0, glow[i] - glowStep)

        const r =
          Math.min(radius[i], L.maxR) * (1 + STRETCH * Math.sin(Math.PI * (uLin < 1 ? uLin : 1)))
        const base = cols[colorIndex(colorVal[i])]

        if (finder[i] && morph) {
          // Dissolvenza navy → colore del sito, sullo stesso t del tween
          const a = Math.min(1, Math.max(0, t))
          ctx.globalAlpha = 1 - a
          ctx.fillStyle = NAVY
          ctx.beginPath()
          ctx.arc(x, y, r, 0, 6.2832)
          ctx.fill()
          ctx.globalAlpha = a
          ctx.fillStyle = base
          ctx.beginPath()
          ctx.arc(x, y, r, 0, 6.2832)
          ctx.fill()
          ctx.globalAlpha = 1
          continue
        }

        ctx.fillStyle = finder[i] ? NAVY : base
        ctx.beginPath()
        ctx.arc(x, y, r, 0, 6.2832)
        ctx.fill()
        if (glow[i] > 0) {
          ctx.globalAlpha = glow[i]
          ctx.fillStyle = COLOR_ACCENT_2
          ctx.beginPath()
          ctx.arc(x, y, r, 0, 6.2832)
          ctx.fill()
          ctx.globalAlpha = 1
        }
      }

      if (scanning) {
        ctx.save()
        ctx.shadowBlur = 12
        ctx.shadowColor = 'rgba(47,111,208,0.6)'
        ctx.fillStyle = COLOR_ACCENT
        ctx.fillRect(L.qrLeft - SCAN_PAD / 2, scanY - 1, L.side + SCAN_PAD, 2)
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

    const settleReduced = () => {
      // QR fermo: le particelle sono già a destinazione
      beginTransition(0, 0)
      for (let i = 0; i < n; i++) {
        fromX[i] = toX[i]
        fromY[i] = toY[i]
        ctrlX[i] = toX[i]
        ctrlY[i] = toY[i]
        delay[i] = 0
        dur[i] = 1
      }
      draw(1e6)
    }
    const onResizeReduced = () => settleReduced()

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('blur', resetPointer)

    if (reduced) {
      settleReduced()
      window.addEventListener('resize', onResizeReduced)
      timers.push(window.setTimeout(go, REDUCED_REDIRECT_AT))
    } else {
      beginTransition(0, FORM_AT)
      state.start = performance.now() - FORM_AT
      state.raf = requestAnimationFrame(loop)
      timers.push(window.setTimeout(go, REDIRECT_AT))

      // "AB": il campionamento va in parallelo al QR, che non dipende dal font
      const sampleAb = () => {
        if (state.ab || state.disposed) return
        state.ab = sampleShape('AB', n)
      }
      void waitForDisplayFont().then(sampleAb)
      timers.push(window.setTimeout(sampleAb, MORPH_AT + FONT_GRACE))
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
