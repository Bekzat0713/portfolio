import { ArrowUpRight, CodeXml } from 'lucide-react'

import { experiments } from '@/content/experiments'

export function Lab() {
  return (
    <section className="lab" id="lab">
      <div className="shell section grid12">
        <div>
          <div className="eyebrow label">{experiments[0].status}</div>
          <h2 className="display">
            The lab<b>.</b>
          </h2>
          <p className="lead">Give me one word. I’ll turn it into a moving poster.</p>
          <div className="lab-links">
            <a className="cta" href="/lab">
              <span>
                <ArrowUpRight />
              </span>
              Make a poster
            </a>
            <a className="inspect-link" href="/lab?inspect=1">
              <CodeXml size={19} />
              Inspect motion
            </a>
          </div>
        </div>
        <div className="lab-print" aria-hidden="true">
          {Array.from({ length: 5 }, (_, i) => (
            <span key={i}>CREATE.</span>
          ))}
        </div>
      </div>
    </section>
  )
}
