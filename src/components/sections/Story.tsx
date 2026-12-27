import { Trace } from '../layout/Trace'
import { ArrowUpRight, Plus } from 'lucide-react'
import { education } from '@/content/education'
import { experiences } from '@/content/experience'
import { toolkit } from '@/content/toolkit'
import { profile } from '@/content/profile'
import { events } from '@/content/events'
import { asset } from '@/lib/assets'

export function About() {
  return (
    <section className="shell section about grid12" id="about">
      <div>
        <div className="label eyebrow">Independent digital builder</div>
        <h2 className="display">
          Beyond
          <br /> the code<b>.</b>
        </h2>
        <div className="label route">
          <span>Kazakhstan</span>
          <Trace />
          <span>Malaysia</span>
        </div>
      </div>
      <div className="bio">
        {profile.bio.map((p, i) => (
          <p key={i} className={i === 0 ? 'lead' : ''}>
            {p}
          </p>
        ))}
      </div>
    </section>
  )
}

export function Education() {
  const published = experiences.filter((e) => e.published)
  return (
    <section className="shell section education" id="experience">
      <div className="eyebrow label">Experience &amp; education</div>
      <div className="grid12">
        <h2>{education.university}</h2>
        <div>
          <p>{education.location}</p>
          {education.degree && <p>{education.degree}</p>}
          {education.period && <p>{education.period}</p>}
          {education.modules?.length && <p>{education.modules.join(' / ')}</p>}
          {education.certifications?.length && <p>{education.certifications.join(' / ')}</p>}
        </div>
      </div>
      {published.map((e) => (
        <div className="grid12" key={e.title}>
          <h3>{e.title}</h3>
          <div>
            <p>{e.type}</p>
            <p>{e.organization}</p>
            {e.period && <p>{e.period}</p>}
          </div>
        </div>
      ))}
    </section>
  )
}

export function Toolkit() {
  return (
    <section className="shell section grid12 toolkit">
      <h2 className="display">
        Tools I<br /> work with<b>.</b>
      </h2>
      <div>
        {Object.entries(toolkit).map(([title, list], i) => (
          <details key={title} open={i === 0}>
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
  )
}

export function Notes() {
  return (
    <section id="field-notes" className="shell section notes">
      <h2 className="display">
        Field notes<b>.</b>
      </h2>
      {events.map((e) => (
        <a className="grid12" href={'/field-notes/' + e.slug} key={e.slug}>
          <span className="note-date">
            <strong>{e.date.split(' ')[0]}</strong>
            <span className="label">{e.date.split(' ').slice(1).join(' ')}</span>
          </span>
          <div>
            {asset(e.cover?.src) && <img src={e.cover?.src} alt={e.cover?.alt} />}
            <h3>{e.title}</h3>
            <p>{e.subtitle}</p>
          </div>
          <span className="venue">{e.location}</span>
          <ArrowUpRight />
        </a>
      ))}
    </section>
  )
}
