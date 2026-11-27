'use client'

import { useEffect, useRef } from 'react'

// Sfondo a particelle: porta l'algoritmo della bozza approvata
// (docs/specs/bozza-sito-approvata.html). Le particelle si dispongono nella
// forma indicata da `data-shape` della sezione attiva e si scostano dal puntatore.

type Point = [number, number]

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  s: number
  c: number
}

const FONT_FAMILY = '"Space Grotesk Variable", Arial, sans-serif'
const MOBILE_COUNT_BREAKPOINT = 720
const OFFSCREEN = -9999

function sampleShape(text: string, count: number): Point[] {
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

export default function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const cv = canvasRef.current
    if (!cv) return
    const ctx = cv.getContext('2d')
    if (!ctx) return

    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const state = {
      parts: [] as Particle[],
      shapes: new Map<string, Point[]>(),
      names: Array.from(
        document.querySelectorAll<HTMLElement>('section[data-shape]'),
      ).map((s) => s.dataset.shape ?? 'AB'),
      active: 0,
      pointerX: OFFSCREEN,
      pointerY: OFFSCREEN,
      wide: window.innerWidth >= MOBILE_COUNT_BREAKPOINT,
      raf: 0,
      scrollRaf: 0,
      resizeTimer: 0,
      ready: false,
      disposed: false,
      reduced: reducedQuery.matches,
    }

    const count = () => (state.wide ? 4200 : 1300)

    const initParts = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      state.parts = []
      for (let i = 0; i < count(); i++) {
        state.parts.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: 0,
          vy: 0,
          s: 1.2 + Math.random() * 2.6,
          c: Math.random(),
        })
      }
    }

    const shape = (name: string): Point[] => {
      let s = state.shapes.get(name)
      if (!s) {
        s = sampleShape(name, count())
        state.shapes.set(name, s)
      }
      return s
    }

    const draw = () => {
      if (!state.parts.length) return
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
      const mobile = w < 900
      const boxW = mobile ? w * 1.0 : w * 0.56
      const boxH = boxW * 0.5625
      const cx = mobile ? w / 2 : w * 0.7
      const cy = mobile ? h * 0.55 : h * 0.52
      const target = shape(state.names[state.active] ?? 'AB')
      const px = state.pointerX
      const py = state.pointerY
      const t = performance.now() * 0.001
      const alpha = mobile ? 0.28 : 0.9
      const cols = [
        `rgba(47,111,208,${alpha})`,
        `rgba(76,155,255,${alpha})`,
        `rgba(6,17,31,${alpha * 0.8})`,
      ]
      for (let i = 0; i < state.parts.length; i++) {
        const p = state.parts[i]
        const tg = target[i]
        if (!p || !tg) continue
        const wobbleX = state.reduced ? 0 : Math.sin(t + i) * 1.2
        const wobbleY = state.reduced ? 0 : Math.cos(t * 0.8 + i) * 1.2
        const tx = cx + tg[0] * boxW + wobbleX
        const ty = cy + tg[1] * boxH * 1.0 + wobbleY
        if (state.reduced) {
          p.x = tx
          p.y = ty
        } else {
          p.vx += (tx - p.x) * 0.018
          p.vy += (ty - p.y) * 0.018
          const dx = p.x - px
          const dy = p.y - py
          const d2 = dx * dx + dy * dy
          if (d2 < 12000) {
            const f = ((12000 - d2) / 12000) * 2.2
            const d = Math.sqrt(d2) || 1
            p.vx += (dx / d) * f
            p.vy += (dy / d) * f
          }
          p.vx *= 0.86
          p.vy *= 0.86
          p.x += p.vx
          p.y += p.vy
        }
        ctx.fillStyle = cols[p.c < 0.55 ? 0 : p.c < 0.85 ? 1 : 2] ?? cols[0] ?? ''
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.s, 0, 6.2832)
        ctx.fill()
      }
    }

    const loop = () => {
      draw()
      state.raf = requestAnimationFrame(loop)
    }

    const startLoop = () => {
      cancelAnimationFrame(state.raf)
      if (!state.ready || state.disposed || state.reduced) return
      if (document.visibilityState === 'hidden') return
      state.raf = requestAnimationFrame(loop)
    }

    // Con reduced motion si ridisegna solo quando serve.
    const drawOnce = () => {
      if (state.ready && state.reduced) draw()
    }

    const updateActive = () => {
      const secs = document.querySelectorAll<HTMLElement>('section[data-shape]')
      let idx = 0
      secs.forEach((s, i) => {
        if (s.getBoundingClientRect().top <= window.innerHeight * 0.5) idx = i
      })
      if (idx !== state.active) {
        state.active = idx
        drawOnce()
      }
    }

    const onScroll = () => {
      if (state.scrollRaf) return
      state.scrollRaf = requestAnimationFrame(() => {
        state.scrollRaf = 0
        updateActive()
      })
    }

    const onPointerMove = (e: PointerEvent) => {
      state.pointerX = e.clientX
      state.pointerY = e.clientY
    }
    const resetPointer = () => {
      state.pointerX = OFFSCREEN
      state.pointerY = OFFSCREEN
    }
    const onPointerOut = (e: PointerEvent) => {
      if (e.relatedTarget === null) resetPointer()
    }

    const onResize = () => {
      window.clearTimeout(state.resizeTimer)
      state.resizeTimer = window.setTimeout(() => {
        if (!state.ready) return
        const wide = window.innerWidth >= MOBILE_COUNT_BREAKPOINT
        if (wide !== state.wide) {
          state.wide = wide
          state.shapes.clear()
          initParts()
        }
        updateActive()
        drawOnce()
      }, 150)
    }

    const onVisibility = () => {
      if (document.visibilityState === 'hidden') cancelAnimationFrame(state.raf)
      else startLoop()
    }

    const onReducedChange = (e: MediaQueryListEvent) => {
      state.reduced = e.matches
      if (state.reduced) {
        cancelAnimationFrame(state.raf)
        drawOnce()
      } else {
        startLoop()
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerout', onPointerOut, { passive: true })
    window.addEventListener('blur', resetPointer)
    window.addEventListener('resize', onResize)
    document.addEventListener('visibilitychange', onVisibility)
    document.documentElement.addEventListener('pointerleave', resetPointer)
    reducedQuery.addEventListener('change', onReducedChange)

    const fontsReady = document.fonts
      ? document.fonts
          .load('700 100px "Space Grotesk Variable"', 'AB8+ZEROCRMR&DWWW@')
          .catch(() => undefined)
      : Promise.resolve(undefined)

    void fontsReady.then(() => {
      if (state.disposed) return
      initParts()
      updateActive()
      state.ready = true
      if (state.reduced) draw()
      else startLoop()
    })

    return () => {
      state.disposed = true
      cancelAnimationFrame(state.raf)
      cancelAnimationFrame(state.scrollRaf)
      window.clearTimeout(state.resizeTimer)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerout', onPointerOut)
      window.removeEventListener('blur', resetPointer)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisibility)
      document.documentElement.removeEventListener('pointerleave', resetPointer)
      reducedQuery.removeEventListener('change', onReducedChange)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 block h-screen w-screen"
    />
  )
}
