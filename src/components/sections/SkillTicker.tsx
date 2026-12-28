'use client'
import { useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { toolkit } from '@/content/toolkit'

// Split every category between the rows, then spread it evenly along each row.
const rows = [0, 1].map((row) =>
  Object.entries(toolkit)
    .flatMap(([group, names]) =>
      names
        .filter((_, i) => i % 2 === row)
        .map((name, i, half) => ({ group, name, place: (i + 0.5) / half.length })),
    )
    .sort((a, b) => a.place - b.place),
)

/** Decorative echo of the toolkit list. Skills from open categories are filled in. */
export function SkillTicker({ active }: { active: string[] }) {
  const [paused, setPaused] = useState(false)
  return (
    <div className="ticker" data-paused={paused}>
      <div className="ticker-rows" aria-hidden="true">
        {rows.map((row, i) => (
          <div className="ticker-track" key={i}>
            {[0, 1].map((copy) => (
              <div className="ticker-set" key={copy}>
                {row.map(({ group, name }) => (
                  <span key={name} data-active={active.includes(group)}>
                    {name}
                  </span>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="shell">
        <button type="button" onClick={() => setPaused(!paused)}>
          {paused ? <Play size={16} /> : <Pause size={16} />}
          {paused ? 'Play skills' : 'Pause skills'}
        </button>
      </div>
    </div>
  )
}
