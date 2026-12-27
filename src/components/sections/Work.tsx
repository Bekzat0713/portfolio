'use client'
import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Cover, type Preview } from '../projects/Cover'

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
            <a
              key={p.slug}
              href={'/work/' + p.slug}
              className="work-link"
              onPointerMove={(e) => {
                if (e.pointerType !== 'mouse') return
                const box = e.currentTarget.getBoundingClientRect()
                e.currentTarget.style.setProperty('--px', e.clientX - box.left + 'px')
                e.currentTarget.style.setProperty('--py', e.clientY - box.top + 'px')
              }}
            >
              <div className="work-print">
                <Cover project={p} />
                <span className="open-work" aria-hidden>
                  View
                  <br />
                  project
                </span>
              </div>
              <div className="between">
                <h3>
                  <small className="label" aria-hidden>
                    {String(items.indexOf(p) + 1).padStart(2, '0')} /
                  </small>
                  {p.title}
                </h3>
                <ArrowUpRight />
              </div>
              <p>{[p.category, p.status].filter(Boolean).join(' / ')}</p>
            </a>
          ))}
      </div>
    </section>
  )
}
