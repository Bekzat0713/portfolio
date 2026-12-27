'use client'

import { useEffect, useRef, useState } from 'react'
import {
  ArrowUpRight,
  Camera,
  Download,
  ImageUp,
  Maximize2,
  ScanEye,
  LockKeyhole,
  X,
} from 'lucide-react'
import type { State } from './portrait/flight'
import type { session, Input } from './portrait/session'

const labels = {
  idle: '',
  loading: 'Preparing portrait…',
  mirror: 'Live mirror',
  countdown: 'Hold still',
  developing: 'Composing portrait…',
  shot: 'Composing portrait',
  flight: 'Looking closer',
  reading: 'Source code',
  return: 'Returning to portrait',
  done: 'Portrait ready',
  error: 'Camera or photo unavailable',
}

export function Lab({ full = false }: { full?: boolean }) {
  const [state, set] = useState<State>({ phase: 'idle' })
  const { phase, message, source, count } = state
  const host = useRef<HTMLDivElement>(null)
  const root = useRef<HTMLElement>(null)
  const file = useRef<HTMLInputElement>(null)
  const camera = useRef<HTMLButtonElement>(null)
  const controls = useRef<HTMLDivElement>(null)
  const active = useRef<ReturnType<typeof session> | null>(null)
  const id = useRef(0)
  const idle = phase === 'idle' || phase === 'error'
  const flying = ['shot', 'flight', 'reading', 'return'].includes(phase)
  function reset() {
    id.current++
    active.current?.destroy()
    active.current = null
    set({ phase: 'idle' })
    requestAnimationFrame(() => camera.current?.focus({ preventScroll: true }))
  }
  useEffect(() => {
    const el = root.current!
    const observer = new IntersectionObserver(([entry]) =>
      el.classList.toggle('in-view', entry.isIntersecting),
    )
    observer.observe(el)
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && el.querySelector('.code-close')) reset()
    }
    window.addEventListener('keydown', key)
    return () => {
      observer.disconnect()
      id.current++
      active.current?.destroy()
      window.removeEventListener('keydown', key)
    }
  }, [])
  useEffect(() => {
    if (
      ['mirror', 'error', 'done', 'flight'].includes(phase) &&
      (!document.activeElement ||
        document.activeElement === document.body ||
        root.current?.contains(document.activeElement))
    )
      controls.current?.querySelector('button')?.focus({ preventScroll: true })
  }, [phase])

  async function begin(input: Input) {
    const current = ++id.current
    active.current?.destroy()
    active.current = null
    set({ phase: 'loading' })
    root.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
    try {
      const mod = await import('./portrait/session')
      if (current !== id.current) return
      if (input === 'camera' && document.hidden) {
        reset()
        return
      }
      active.current = mod.session(host.current!, input, set, reset)
    } catch {
      if (current === id.current)
        set({ phase: 'error', message: 'The studio couldn’t load. Please try again.' })
    }
  }
  const upload = () => file.current?.click()
  return (
    <section
      ref={root}
      id="lab"
      className={'code-lab' + (full ? ' full' : '')}
      aria-labelledby="code-title"
      data-phase={phase}
    >
      <div className="shell code-stage">
        <div className="code-intro">
          <div className="label code-kicker">
            <i /> The Lab <span>/</span> Code portrait
          </div>
          <h2 id="code-title" className="display">
            Made of <br />
            my code<b>.</b>
          </h2>
        </div>
        <div className="code-view">
          <div className="code-image">
            {(idle || phase === 'loading') && (
              <img
                loading="lazy"
                width="1200"
                height="1500"
                src="/images/profile/code.webp"
                alt="Bekzat’s portrait made of code"
              />
            )}
            <div
              className="code-pixels"
              ref={host}
              style={{ visibility: idle || phase === 'loading' ? 'hidden' : 'visible' }}
            />
            {idle && (
              <button className="code-peek" onClick={() => begin('profile')}>
                <ScanEye size={18} /> Look closer
              </button>
            )}
            {count && (
              <div className="code-count" aria-hidden="true">
                {count}
              </div>
            )}
            {source && (
              <>
                {state.fallback && (
                  <pre className="code-static">
                    {source.lines.map((l) => l.trim() || message).join('\n')}
                  </pre>
                )}
                <a className="code-credit" href={source.href}>
                  {source.project} <ArrowUpRight size={15} />
                  <small>{source.path}</small>
                </a>
              </>
            )}
          </div>
          {!idle && (
            <button className="code-close" onClick={reset} aria-label="Close portrait">
              <X size={20} />
            </button>
          )}
        </div>
        <div className="code-tools">
          <input
            type="file"
            hidden
            accept="image/*"
            ref={file}
            onChange={(e) => {
              const image = e.target.files?.[0]
              e.target.value = ''
              if (image) begin(image)
            }}
          />
          <div role="status" aria-atomic="true">
            <span className="sr-only">
              {labels[phase]} {count} {source && message}
            </span>
            {message && !source && <p className="code-warning">{message}</p>}
          </div>
          <div className="code-buttons" ref={controls}>
            {idle ? (
              <>
                <button className="primary" ref={camera} onClick={() => begin('camera')}>
                  <Camera /> Now you
                </button>
                <button onClick={upload}>
                  <ImageUp /> Upload a photo
                </button>
              </>
            ) : phase === 'mirror' ? (
              <button className="primary" onClick={() => active.current?.take()}>
                <Camera /> Take the shot
              </button>
            ) : phase === 'done' ? (
              <>
                <button
                  className="primary"
                  onClick={async () => {
                    const data = active.current?.getFrame()
                    if (data) await (await import('./portrait/export')).save(data)
                  }}
                >
                  <Download /> Save portrait
                </button>
                <button onClick={() => active.current?.replay()}>
                  <ScanEye /> Look closer
                </button>
                <button className="again" onClick={reset}>
                  Try again
                </button>
              </>
            ) : flying ? (
              <button onClick={() => active.current?.skip()}>Skip flight</button>
            ) : (
              <span className="label">{labels[phase]}</span>
            )}
          </div>
          <p className="code-private">
            <LockKeyhole size={14} /> Your photo never leaves this device.
          </p>
        </div>
        <div className="code-foot label">
          {full ? (
            <a href="/#lab">
              Back to portfolio <ArrowUpRight size={15} />
            </a>
          ) : (
            <a href="/lab">
              Full screen <Maximize2 size={14} />
            </a>
          )}
          <a href={full ? '#echo' : '/lab#echo'}>
            Type Echo <ArrowUpRight size={15} />
          </a>
        </div>
      </div>
    </section>
  )
}
