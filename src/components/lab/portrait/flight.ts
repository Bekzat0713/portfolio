import { clamp } from './field'
import type { renderer } from './gl'
import { sources } from './source'
import { greeting } from './type'

export type Phase =
  | 'idle'
  | 'loading'
  | 'mirror'
  | 'countdown'
  | 'developing'
  | 'shot'
  | 'flight'
  | 'reading'
  | 'return'
  | 'done'
  | 'error'
export type State = {
  phase: Phase
  message?: string
  count?: number
  source?: (typeof sources)[number]
  fallback?: boolean
}
export type Update = (state: State) => void

// Run on the visible clock only. The close-up is an exact still for two seconds.
export function flight(
  painter: ReturnType<typeof renderer>,
  canvas: HTMLCanvasElement,
  update: Update,
  shot: boolean,
) {
  const still = !painter.gpu || matchMedia('(prefers-reduced-motion: reduce)').matches
  const ease = (n: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(n))
  const lead = shot && !still ? 960 : 0
  const duration = still ? 420 : 4600
  const back = still ? 420 : 1850
  let time = 0,
    last = 0,
    raf = 0,
    phase: Phase = 'idle',
    running = true
  const stage = (next: Phase) => {
    if (phase === next) return
    phase = next
    if (phase === 'reading')
      update({ phase, message: greeting, source: sources[0], fallback: !painter.gpu })
    else update({ phase, fallback: !painter.gpu })
  }
  function draw(t: number) {
    if (still) {
      const close = t >= 0.5
      canvas.style.opacity = String(Math.abs(2 * t - 1))
      if (painter.gpu) painter.draw(close ? 1 : 0)
      else if (close) canvas.style.opacity = '0'
    } else painter.draw(ease(t))
  }
  function tick(now: number) {
    if (last) time += now - last
    last = now
    const t = time - lead
    if (t < 0) {
      stage('shot')
      painter.draw(0, Math.sin(Math.PI * clamp(time / 780)) ** 2)
    } else if (t < duration) {
      stage('flight')
      draw(t / duration)
    } else if (t < duration + 2000) {
      if (phase !== 'reading') {
        draw(1)
        stage('reading')
      }
    } else if (t < duration + 2000 + back) {
      stage('return')
      draw(1 - (t - duration - 2000) / back)
    } else {
      finish()
      return
    }
    raf = requestAnimationFrame(tick)
  }
  function pause() {
    cancelAnimationFrame(raf)
    last = 0
  }
  function resume() {
    pause()
    if (running) raf = requestAnimationFrame(tick)
  }
  function stop() {
    pause()
    running = false
    canvas.style.opacity = '1'
  }
  function finish() {
    stop()
    painter.draw(0)
    stage('done')
  }
  resume()
  return { pause, resume, stop, finish }
}
