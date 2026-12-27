'use client'

import { useEffect, useRef, useState } from 'react'
import { Download, Pause, Play, RotateCcw } from 'lucide-react'
import { paint, palettes, typeset, width, height } from './poster'

const start = { text: 'BEYOND', palette: 0, wave: 66 }
const canPlay = () =>
  !matchMedia('(prefers-reduced-motion: reduce)').matches &&
  !new URLSearchParams(location.search).has('capture')

export function Playground() {
  const poster = useRef<HTMLCanvasElement>(null)
  const phase = useRef(0)
  const [style, setStyle] = useState(start)
  const [playing, setPlaying] = useState(false)
  const [unavailable, setUnavailable] = useState(false)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setPlaying(canPlay())
    sync()
    reduce.addEventListener('change', sync)
    return () => reduce.removeEventListener('change', sync)
  }, [])
  useEffect(() => {
    const el = poster.current!
    const ctx = el.getContext('2d')
    if (!ctx) {
      setUnavailable(true)
      return
    }
    let cancelled = false,
      frame = 0,
      previous = 0,
      visible = false
    let buffer: HTMLCanvasElement | undefined
    function tick(now: number) {
      if (!buffer || !ctx) return
      frame = requestAnimationFrame(tick)
      if (now - previous < 32) return
      phase.current += Math.min(now - previous, 66) * 0.0012
      previous = now
      paint(ctx, buffer, style, phase.current)
    }
    function sync() {
      cancelAnimationFrame(frame)
      if (playing && visible && !document.hidden && buffer) {
        previous = performance.now()
        frame = requestAnimationFrame(tick)
      }
    }
    function update() {
      if (cancelled || !ctx) return
      buffer = typeset(style)
      if (!buffer) {
        setUnavailable(true)
        return
      }
      paint(ctx, buffer, style, phase.current)
      setReady(true)
      sync()
    }
    update()
    Promise.all([document.fonts.load('220px Anton'), document.fonts.load('27px "IBM Plex Mono"')])
      .then(update)
      .catch(() => {})
    const observer = new IntersectionObserver(([item]) => {
      visible = item.isIntersecting
      sync()
    })
    observer.observe(el)
    document.addEventListener('visibilitychange', sync)
    return () => {
      cancelled = true
      observer.disconnect()
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [style, playing])
  function save() {
    setPlaying(false)
    poster.current?.toBlob((blob) => {
      if (!blob) return
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = 'BM-Type-Echo.png'
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 10000)
    })
  }
  return (
    <div className="playground grid12">
      <figure className="poster">
        <canvas
          ref={poster}
          width={width}
          height={height}
          aria-label={
            'Type Echo poster · ' +
            (style.text || start.text) +
            ' · ' +
            palettes[style.palette].title
          }
        />
        {unavailable && <figcaption>Enable Canvas 2D to create a poster.</figcaption>}
      </figure>
      <fieldset className="controls" disabled={unavailable}>
        <label htmlFor="word" className="label">
          Your word
        </label>
        <input
          id="word"
          className="word"
          value={style.text}
          placeholder={start.text}
          maxLength={12}
          onChange={(e) => setStyle({ ...style, text: e.target.value })}
        />
        <div className="between">
          <span className="label">Palette</span>
          <span>{palettes[style.palette].title}</span>
        </div>
        <div role="group" aria-label="Poster palette" className="swatches">
          {palettes.map(({ title, paper, accent }, i) => (
            <button
              key={title}
              aria-label={title}
              aria-pressed={style.palette === i}
              onClick={() => setStyle({ ...style, palette: i })}
            >
              <span
                style={{
                  background: 'linear-gradient(135deg,' + paper + ' 65%,' + accent + ' 65%)',
                }}
              />
            </button>
          ))}
        </div>
        <label className="between" htmlFor="bend">
          <span className="label">Wave height</span>
          <output>{style.wave}%</output>
        </label>
        <input
          id="bend"
          type="range"
          min="0"
          max="100"
          value={style.wave}
          onChange={(e) => setStyle({ ...style, wave: +e.target.value })}
        />
        <div className="between">
          <button onClick={() => setPlaying(!playing)}>
            {playing ? (
              <>
                <Pause size={17} />
                Pause
              </>
            ) : (
              <>
                <Play size={17} />
                Play
              </>
            )}
          </button>
          <button
            onClick={() => {
              phase.current = 0
              setStyle({ ...start })
              setPlaying(canPlay())
            }}
          >
            <RotateCcw size={17} />
            Reset
          </button>
        </div>
        <button className="export" disabled={!ready} onClick={save}>
          <Download size={19} />
          Save poster as PNG
        </button>
      </fieldset>
    </div>
  )
}
