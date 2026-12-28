import { photo, vision } from './input'
import { sampler, surface, type Frame, type Sample } from './field'
import { renderer } from './gl'
import { flight, type Update } from './flight'

export type Input = File | 'profile' | 'camera'

export function session(host: HTMLElement, input: Input, update: Update, close: () => void) {
  const canvas = document.createElement('canvas')
  const compact = innerWidth < 761 || navigator.hardwareConcurrency <= 4
  canvas.width = compact ? 800 : 1200
  canvas.height = canvas.width * 1.25
  canvas.setAttribute('role', 'img')
  canvas.setAttribute('aria-label', 'Portrait composed of source code')
  host.replaceChildren(canvas)
  const sample = sampler()
  const detector = vision()
  let painter: ReturnType<typeof renderer>
  let motion: ReturnType<typeof flight> | undefined
  let frame: Frame | undefined
  let stream: MediaStream | undefined
  let video: HTMLVideoElement | undefined
  let raf = 0,
    timer = 0,
    closed = false,
    visible = true,
    shooting = false
  let cameraPending = input === 'camera'
  let hint: string | undefined
  const live = surface(480, 600, true)
  live.translate(480, 0)
  live.scale(-1, 1)
  const stopTracks = (source: MediaStream) =>
    source.getTracks().forEach((t) => {
      t.onended = null
      t.stop()
    })
  function stop() {
    cameraPending = false
    cancelAnimationFrame(raf)
    clearTimeout(timer)
    if (stream) stopTracks(stream)
    stream = undefined
    if (video) video.srcObject = null
    video = undefined
    live.canvas.width = 1
  }
  function play(shot = false) {
    motion?.stop()
    motion = flight(
      painter,
      canvas,
      (state) => update({ ...state, message: state.message ?? hint }),
      shot,
    )
    if (!visible || document.hidden) motion.pause()
  }
  async function develop(image: HTMLCanvasElement) {
    const result = await detector.analyse(image)
    detector.end()
    if (closed) return
    frame = sample(image, result ?? {})
    image.width = 1
    painter.set(frame, compact ? 188 : 232)
    painter.draw()
    if (!result?.face) {
      hint = 'No face found. Turn toward the light or continue with a center zoom.'
      update({ phase: 'shot', message: hint })
      timer = window.setTimeout(() => play(true), 1800)
    } else play(input !== 'profile')
  }
  let detection: Sample = {},
    analysing = false,
    next = 0,
    last = 0,
    slow = 0
  let columns = compact ? 144 : 192
  function feed(now: number) {
    if (!video || !visible || closed) return
    raf = requestAnimationFrame(feed)
    if (video.readyState < 2 || now - last < (painter.gpu ? 12 : 180)) return
    if (now - last > 38 && ++slow === 14) columns = 112
    last = now
    const w = video.videoWidth,
      h = video.videoHeight,
      crop = Math.min(w, h * 0.8)
    live.drawImage(video, (w - crop) / 2, (h - crop * 1.25) / 2, crop, crop * 1.25, 0, 0, 480, 600)
    if (!analysing && now > next) {
      analysing = true
      next = now + 190
      detector.analyse(live.canvas).then((result) => {
        if (!video) return
        analysing = false
        detection = result ?? {}
        if (!shooting)
          update({
            phase: 'mirror',
            message: result?.face ? undefined : 'Turn toward the light. You can still take a shot.',
          })
      })
    }
    const f = sample(live.canvas, detection, true)
    // Keep the live mesh fixed. Only one luminance texture changes per frame.
    painter.set({ ...f, x: 0.5, y: 0.5 }, columns)
    painter.draw()
  }
  function fail() {
    if (closed) return
    stop()
    detector.end()
    update({
      phase: 'error',
      message:
        input === 'camera'
          ? 'Camera unavailable. Allow camera access or upload a photo.'
          : 'Couldn’t open this photo. Try a JPEG, PNG or WebP.',
    })
  }
  async function start() {
    try {
      await document.fonts.load('76px "IBM Plex Mono"')
      if (closed) return
      painter = renderer(canvas)
      if (input !== 'camera') {
        const image = await photo(input)
        if (!closed) await develop(image)
        return
      }
      const source = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } },
      })
      if (closed || document.hidden) {
        stopTracks(source)
        if (!closed) close()
        return
      }
      cameraPending = false
      stream = source
      source.getVideoTracks()[0].onended = fail
      video = document.createElement('video')
      video.playsInline = true
      video.muted = true
      video.srcObject = stream
      await video.play()
      if (closed) return
      update({ phase: 'mirror' })
      feed(performance.now())
    } catch {
      fail()
    }
  }
  function take(n = 3) {
    if (!video || closed) return
    shooting = true
    if (n > 0) {
      update({ phase: 'countdown', count: n })
      timer = window.setTimeout(() => take(n - 1), 1000)
    } else {
      const still = surface(480, 600)
      still.drawImage(live.canvas, 0, 0)
      stop()
      update({ phase: 'developing' })
      develop(still.canvas).catch(fail)
    }
  }
  function sync() {
    if (closed) return
    if (document.hidden || !visible) {
      motion?.pause()
      if (cameraPending || stream) close()
    } else motion?.resume()
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  })
  observer.observe(host)
  document.addEventListener('visibilitychange', sync)
  window.addEventListener('pagehide', close)
  start()
  return {
    take: () => take(),
    skip() {
      if (!frame) return
      clearTimeout(timer)
      if (!motion) play()
      motion?.finish()
    },
    replay: () => play(),
    getFrame: () => frame,
    destroy() {
      closed = true
      stop()
      detector.end()
      motion?.stop()
      painter?.dispose()
      frame = undefined
      canvas.remove()
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener('pagehide', close)
    },
  }
}
