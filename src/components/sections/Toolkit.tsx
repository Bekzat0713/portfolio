'use client'
import { useState } from 'react'
import { Plus } from 'lucide-react'
import { toolkit } from '@/content/toolkit'
import { SkillTicker } from './SkillTicker'

const groups = Object.entries(toolkit)

export function Toolkit() {
  const [open, setOpen] = useState([groups[0][0]])

  function toggle(title: string, isOpen: boolean) {
    setOpen((last) => [...last.filter((t) => t !== title), ...(isOpen ? [title] : [])])
  }

  return (
    <>
      <section className="shell section grid12 toolkit">
        <h2 className="display">
          Tools I<br /> work with<b>.</b>
        </h2>
        <div>
          {groups.map(([title, list]) => (
            <details
              key={title}
              open={open.includes(title)}
              onToggle={(e) => toggle(title, e.currentTarget.open)}
            >
              <summary className="between">
                {title}
                <Plus />
              </summary>
              <ul>
                {list.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </details>
          ))}
        </div>
      </section>
      <SkillTicker active={open} />
    </>
  )
}
