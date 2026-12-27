'use client'

import { useEffect, useRef, useState } from 'react'
import { CodeXml, Download, Pause, Play, RotateCcw, SlidersHorizontal } from 'lucide-react'
import { paint, palettes, typeset, width, height } from './poster'
import { Guides, Inspector } from './Inspector'

const start = { text: 'BEYOND', palette: 0, wave: 66 }
const canPlay = () =>
  !matchMedia('(prefers-reduced-motion: reduce)').matches &&
  !new URLSearchParams(location.search).has('capture')

export function Playground({ source }: { source: string }) {
  const poster = useRef<HTMLCanvasElement>(null)
  const phase = useRef(0)
  const [style, setStyle] = useState(start)
  const [playing, setPlaying] = useState(false)
  const [unavailable, setUnavailable] = useState(false)
  const [buffer, setBuffer] = useState<HTMLCanvasElement>()
  const [sample, setSample] = useState<number | null>(null)
  const [x, select] = useState(360)
  const inspecting = sample !== null
  const { text, palette } = style

  function inspect() {
    setPlaying(false)
    setSample(phase.current % (2 * Math.PI))
  }

  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setPlaying(canPlay())
    if (new URLSearchParams(location.search).get('inspect') === '1') inspect()
    else sync()
    reduce.addEventListener('change', sync)
    return () => reduce.removeEventListener('change', sync)
  }, [])
  // Only changes to the typesetting require a new offscreen canvas.
  useEffect(() => {
    let cancelled = false
    function update() {
      if (cancelled) return
      const layer = typeset({ text, palette })
      if (layer) setBuffer(layer)
      else setUnavailable(true)
    }
    Promise.all([
      document.fonts.load('220px Anton'),
      document.fonts.load('27px "IBM Plex Mono"'),
    ]).then(update, update)
    return () => {
      cancelled = true
    }
  }, [text, palette])

  useEffect(() => {
    const el = poster.current!
    const ctx = el.getContext('2d')
    if (!ctx) {
      setUnavailable(true)
      return
    }
    if (!buffer) return
    if (sample !== null) phase.current = sample
    paint(ctx, buffer, style, phase.current)
    if (!playing || sample !== null) return

    let frame = 0,
      previous = 0,
      visible = false
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      if (now - previous < 32) return
      phase.current += Math.min(now - previous, 66) * 0.0012
      previous = now
      paint(ctx, buffer, style, phase.current)
    }
    function sync() {
      cancelAnimationFrame(frame)
      if (visible && !document.hidden) {
        previous = performance.now()
        frame = requestAnimationFrame(tick)
      }
    }
    const observer = new IntersectionObserver(([item]) => {
      visible = item.isIntersecting
      sync()
    })
    observer.observe(el)
    document.addEventListener('visibilitychange', sync)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [buffer, style, playing, sample])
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
        {inspecting && !unavailable && <Guides x={x} phase={sample} wave={style.wave} />}
        {unavailable && <figcaption>Enable Canvas 2D to create a poster.</figcaption>}
      </figure>
      <fieldset className="controls" disabled={unavailable}>
        <div role="group" aria-label="Poster mode" className="poster-mode">
          <button aria-pressed={!inspecting} onClick={() => setSample(null)}>
            <SlidersHorizontal size={17} />
            Edit poster
          </button>
          <button aria-pressed={inspecting} onClick={inspect}>
            <CodeXml size={19} />
            Inspect motion
          </button>
        </div>
        {inspecting ? (
          <Inspector
            x={x}
            phase={sample}
            wave={style.wave}
            select={select}
            seek={setSample}
            source={source}
          />
        ) : (
          <>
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
          </>
        )}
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
        {!inspecting && (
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
        )}
        <button className="export" disabled={!buffer} onClick={save}>
          <Download size={19} />
          Save poster as PNG
        </button>
      </fieldset>
    </div>
  )
}
