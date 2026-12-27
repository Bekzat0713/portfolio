'use client'
import { useEffect, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Cover, type Preview } from '../projects/Cover'

// Only subscribe while a visitor is interacting with this card.
function PreviewLoop({ src, poster }: { src: string; poster?: string }) {
  const [enabled, setEnabled] = useState(false)
  useEffect(() => {
    const media = matchMedia(
      '(min-width: 761px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
    )
    const sync = () => setEnabled(media.matches && !document.hidden)
    sync()
    media.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      media.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])
  if (!enabled) return null
  return (
    <video
      className="work-loop"
      aria-hidden="true"
      src={src}
      poster={poster}
      autoPlay
      muted
      playsInline
      loop
      onPlaying={(e) => {
        e.currentTarget.dataset.playing = ''
      }}
      onError={(e) => {
        delete e.currentTarget.dataset.playing
      }}
    />
  )
}

export function Work({ items }: { items: Preview[] }) {
  const [group, select] = useState('All')
  const groups = ['All', ...new Set(items.map((p) => p.group))]
  return (
    <section className="shell section work" id="work">
      <div className="between work-head">
        <h2 className="display">
          Selected
          <br /> work<b>.</b>
        </h2>
        <div className="filters" role="group" aria-label="Filter projects">
          {groups.map((g) => (
            <button key={g} aria-pressed={g === group} onClick={() => select(g)}>
              {g}
            </button>
          ))}
        </div>
      </div>
      <div className="works" aria-live="polite">
        {items
          .filter((p) => group === 'All' || p.group === group)
          .map((p) => (
            <WorkCard key={p.slug} project={p} number={items.indexOf(p) + 1} />
          ))}
      </div>
    </section>
  )
}

function WorkCard({ project: p, number }: { project: Preview; number: number }) {
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  return (
    <a
      href={'/work/' + p.slug}
      className="work-link"
      data-loop={p.coverLoop ? '' : undefined}
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') setHovered(true)
      }}
      onPointerLeave={() => setHovered(false)}
      onPointerCancel={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return
        const box = e.currentTarget.getBoundingClientRect()
        e.currentTarget.style.setProperty('--px', e.clientX - box.left + 'px')
        e.currentTarget.style.setProperty('--py', e.clientY - box.top + 'px')
      }}
    >
      <div className="work-print">
        <Cover project={p} />
        {p.coverLoop && (hovered || focused) && (
          <PreviewLoop src={p.coverLoop} poster={p.coverImage} />
        )}
        <span className="open-work" aria-hidden>
          View
          <br />
          project
        </span>
      </div>
      <div className="between">
        <h3>
          <small className="label" aria-hidden>
            {String(number).padStart(2, '0')} /
          </small>
          {p.title}
        </h3>
        <ArrowUpRight />
      </div>
      <p>{[p.category, p.status].filter(Boolean).join(' / ')}</p>
    </a>
  )
}
