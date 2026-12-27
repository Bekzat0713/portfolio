'use client'

import { useEffect, useRef } from 'react'
import { motionSettings } from '@/config/motion'

// All strands share a continuous cubic spline. The two edges travel
// different paths, so the line spacing tightens naturally at each fold.
function strand(t: number, phase: number, x: number, y: number) {
  const a = Math.sin(phase + t * 1.9) * 38 + x * 48
  const b = Math.cos(phase * 0.76 - t * 2.1) * 44 + y * 60
  const crest = 55 + 197 * t + b * 0.48
  const edge = 591 + a * 0.55 - 155 * t
  const left = 108 + t * 120 + a * 0.32
  const lift = 355 - t * 172 - b * 0.52
  return [
    0,
    610 - 210 * t,
    265,
    720 - t * 65,
    394 - 75 * t,
    crest,
    edge,
    crest,
    739 - 135 * t + a * 0.6,
    crest,
    649 + 87 * t,
    349 + b,
    534,
    480 - 114 * t,
    385,
    660 - 270 * t,
    left + 95,
    lift,
    left,
    lift,
    left - 145,
    lift,
    272 + a,
    753 - t * 30,
    844,
    347 - 142 * t + b,
  ]
}

const lines = Array.from({ length: 144 }, (_, i) => {
  const t = i / 143
  const shine = Math.pow(Math.cos(3.9 * t - 0.55), 8)
  return {
    t,
    color: 'rgb(' + Math.round(8 + 34 * shine) + ',' + Math.round(41 + 75 * shine) + ',255)',
    opacity: (0.52 + 0.28 * shine) * (i % 4 === 0 ? 1 : 0.64),
    width: i % 9 === 0 ? 1.45 : 0.82,
  }
})

export function Ribbon({ children }: { children: React.ReactNode }) {
  const front = useRef<HTMLCanvasElement>(null)
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')
    const near = front.current!.getContext('2d')
    if (!ctx || !near) return
    const hero = canvas.closest('.hero')!
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    const capture = new URLSearchParams(location.search).has('capture')
    let boost = 0
    let frame = 0,
      visible = false,
      last = 0,
      phase = 0,
      x = 0,
      y = 0,
      tx = 0,
      ty = 0
    function draw() {
      ctx!.clearRect(0, 0, 840, 760)
      ctx!.globalCompositeOperation = 'lighter'
      for (const { t, width, color, opacity } of lines) {
        const p = strand(t, phase, x, y)
        ctx!.beginPath()
        ctx!.moveTo(p[0], p[1])
        for (let i = 2; i < p.length; i += 6) {
          ctx!.bezierCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3], p[i + 4], p[i + 5])
        }
        ctx!.lineWidth = width
        ctx!.strokeStyle = color
        ctx!.globalAlpha = opacity
        ctx!.stroke()
      }
      if (!canvas.hasAttribute('data-painted')) canvas.dataset.painted = ''
      weave(near!, phase, x, y, boost)
    }
    function animate(now: number) {
      frame = requestAnimationFrame(animate)
      if (now - last < 1000 / 32) return
      phase += (Math.min(now - last, 60) * Math.PI * 2) / (1000 * motionSettings.ribbonSeconds)
      last = now
      x += (tx - x) * 0.095
      y += (ty - y) * 0.095
      boost *= 0.935
      draw()
    }
    function sync() {
      cancelAnimationFrame(frame)
      if (visible && !document.hidden && !reduce.matches && !capture) {
        last = performance.now()
        frame = requestAnimationFrame(animate)
      }
    }
    const resize = new ResizeObserver(() => {
      const scale = Math.min(2, devicePixelRatio)
      canvas.width = Math.round(canvas.clientWidth * scale)
      canvas.height = Math.round(canvas.clientHeight * scale)
      front.current!.width = canvas.width
      front.current!.height = canvas.height
      near.setTransform(canvas.width / 840, 0, 0, canvas.height / 760, 0, 0)
      ctx.setTransform(canvas.width / 840, 0, 0, canvas.height / 760, 0, 0)
      draw()
    })
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    function move(event: Event) {
      const e = event as PointerEvent
      if (e.pointerType !== 'mouse' || reduce.matches || capture) return
      tx = (e.clientX / innerWidth) * 2 - 1
      ty = (e.clientY / innerHeight) * 2 - 1
    }
    function pulse(event: Event) {
      if (capture || reduce.matches) return
      const e = event as PointerEvent
      const r = canvas.getBoundingClientRect()
      if (
        e.clientX > r.left + r.width * 0.24 &&
        e.clientX < r.left + r.width * 0.76 &&
        e.clientY > r.top &&
        e.clientY < r.bottom
      )
        boost = 1
    }
    function reset() {
      tx = ty = 0
    }
    resize.observe(canvas)
    observer.observe(canvas)
    hero.addEventListener('pointerdown', pulse)
    hero.addEventListener('pointermove', move)
    hero.addEventListener('pointerleave', reset)
    document.addEventListener('visibilitychange', sync)
    reduce.addEventListener('change', sync)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      resize.disconnect()
      hero.removeEventListener('pointerdown', pulse)
      hero.removeEventListener('pointermove', move)
      hero.removeEventListener('pointerleave', reset)
      document.removeEventListener('visibilitychange', sync)
      reduce.removeEventListener('change', sync)
    }
  }, [])
  return (
    <>
      <div className="ribbon" aria-hidden>
        <canvas ref={ref} />
        <svg viewBox="0 0 840 760" preserveAspectRatio="none" fill="none">
          {lines
            .filter((_, i) => i % 3 === 0)
            .map(({ t, color }) => {
              const [x, y, ...rest] = strand(t, 0, 0, 0).map(Math.round)
              return (
                <path
                  key={t}
                  d={'M' + x + ' ' + y + 'C' + rest.join(' ')}
                  stroke={color}
                  strokeWidth="1.4"
                />
              )
            })}
        </svg>
      </div>
      {children}
      <div className="ribbon near" aria-hidden>
        <canvas ref={front} />
      </div>
    </>
  )
}
// A shallower pass in front of the jacket completes the sweep in depth.
function weave(c: CanvasRenderingContext2D, t: number, x: number, y: number, boost: number) {
  c.clearRect(0, 0, 840, 760)
  const lift = 18 * Math.sin(t * 1.4) + y * 22
  const drift = 24 * Math.cos(t) + x * 35
  const glint = 0.5 + 0.21 * Math.sin(t * 2.6) + x * 0.12
  c.globalCompositeOperation = 'lighter'
  const color = c.createLinearGradient(120, 0, 710, 0)
  color.addColorStop(0, '#0635ff00')
  color.addColorStop(0.21, '#1549ff')
  color.addColorStop(glint, '#91cdff')
  color.addColorStop(0.9, '#0b40ff')
  color.addColorStop(1, '#0b40ff00')
  c.strokeStyle = color
  for (let i = 0; i < 58; i++) {
    const u = i / 57
    const bow = Math.sin(u * 2.5 + t) * 24 + boost * 94 * Math.sin(u * 6)
    c.beginPath()
    c.moveTo(80, 386 - 136 * u)
    c.bezierCurveTo(193 + bow, 387, 209 + drift, 595 + lift + bow, 390, 613 + u * 65 + lift)
    c.bezierCurveTo(541, 630 + 137 * u + lift, 635 + drift + bow, 526 + u * 24, 762, 373 + 162 * u)
    c.lineWidth = i % 7 === 0 ? 1.75 : 0.95
    c.globalAlpha = (0.17 + 0.57 * Math.pow(Math.cos(u * 3.7), 6)) * (1 + boost * 0.3)
    c.stroke()
  }
  c.globalAlpha = 1
}
