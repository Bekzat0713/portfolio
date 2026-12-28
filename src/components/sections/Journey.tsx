'use client'
import { useEffect, useRef, useState } from 'react'
import { ChapterPrint } from './ChapterPrint'
import { ChapterStory } from './ChapterStory'
import { journey } from '@/content/experience'
const num = (n: number) => String(n + 1).padStart(2, '0')

export function Journey() {
  const list = useRef<HTMLOListElement>(null)
  const [active, setActive] = useState(0)
  useEffect(() => {
    const elements = Array.from(list.current!.children)
    function scroll() {
      const current = elements.reduce(
        (last, el, i) => (el.getBoundingClientRect().top < innerHeight * 0.52 ? i : last),
        0,
      )
      setActive(current)
    }
    scroll()
    window.addEventListener('scroll', scroll, { passive: true })
    return () => window.removeEventListener('scroll', scroll)
  }, [])
  return (
    <section className="section shell grid12 journey">
      <div>
        <h2 className="display">
          The journey
          <br /> so far<b>.</b>
        </h2>
        <ChapterPrint index={active} />
        <div className="chapters flex gap-2">
          {journey.map(({ title }, i) => (
            <a
              key={title}
              href={'#chapter-' + num(i)}
              aria-label={num(i) + ' · Jump to ' + title}
              aria-current={active === i ? 'step' : undefined}
            >
              {num(i)}
            </a>
          ))}
        </div>
      </div>
      <ol ref={list}>
        {journey.map(({ title, body, story }, i) => (
          <li key={title} className={active === i ? 'current' : ''} id={'chapter-' + num(i)}>
            <span aria-hidden="true">{num(i)}</span>
            <ChapterPrint index={i} mini />
            <div>
              <h3>{title}</h3>
              <p>{body}</p>
              {story && <ChapterStory story={story} />}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
