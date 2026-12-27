import { ArrowDownRight, MapPin } from 'lucide-react'
import { profile, fullName } from '@/content/profile'
import { Portrait } from './Portrait'
import { Ribbon } from './Ribbon'
import { Featured } from './Featured'
import { Intro } from './Intro'
import type { Preview } from '../projects/Cover'

export function Hero({ items }: { items: Preview[] }) {
  return (
    <section className="hero" aria-label="Introduction">
      <Intro />
      <div className="shell hero-inner">
        <div className="hero-stage">
          <div className="identity">
            <div className="label eyebrow enter">
              Portfolio / {profile.year}
              <span className="mobile-place">{profile.shortLocation}</span>
            </div>
            <h1 aria-label={fullName}>
              {[profile.first, profile.last].map((name) => (
                <span key={name} aria-hidden="true">
                  {Array.from(name).map((c, i) => (
                    <i
                      key={i}
                      style={
                        {
                          '--letter': (name === profile.first ? 0.44 : 0.58) + i * 0.024 + 's',
                        } as React.CSSProperties
                      }
                    >
                      {c}
                    </i>
                  ))}
                </span>
              ))}
            </h1>
          </div>
          <div className="visual">
            <Ribbon>
              <div className="portrait">
                <Portrait />
              </div>
            </Ribbon>
          </div>
          <div className="hero-description">
            <p className="enter">
              Frontend developer &amp; software
              <br />
              engineering student.
              <br />
              Open to internships.
            </p>
            <a className="cta enter" href="#work">
              <span>
                <ArrowDownRight />
              </span>
              Explore my work
            </a>
          </div>
          <div className="spotlight">
            <Featured items={items} />
          </div>
        </div>
        <div className="strip between enter">
          <span className="flex items-center gap-2">
            <MapPin size={16} />
            {profile.shortLocation}
          </span>
          <span className="label">Think. Build. Connect.</span>
        </div>
      </div>
    </section>
  )
}
