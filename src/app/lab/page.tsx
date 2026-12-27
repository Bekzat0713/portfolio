import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { experiments } from '@/content/experiments'
import { Playground } from '@/components/lab/Playground'
import { metadata as seo } from '@/lib/seo'
import { TextRow, Gallery } from '@/components/projects/Media'

export const metadata = seo(
  'The Lab — Bekzat Muftakhiden',
  'Creative coding experiments and interactive visualizations. Design and save a kinetic poster with Type Echo.',
  '/lab',
)

export default function LabPage() {
  const source = readFileSync(join(process.cwd(), 'src/components/lab/strip.ts'), 'utf8')
  return (
    <article className="shell article studio">
      <a className="back label" href="/#lab">
        <ArrowLeft size={17} />
        Back to portfolio
      </a>
      <h1 className="sr-only">The Lab</h1>
      {experiments.map((item) => (
        <section key={item.name} className="experiment">
          <div className="studio-head">
            <div>
              <div className="label">
                {['The Lab', item.status, item.date].filter(Boolean).join(' / ')}
              </div>
              <h2>{item.name}</h2>
            </div>
            <p>{item.description}</p>
          </div>
          {item.image && <Gallery items={[item.image]} />}
          {item.demo === 'type-echo' && <Playground source={source.trim()} />}
          <TextRow label="Built with">{item.technology.join(' / ')}</TextRow>
          <TextRow label="Observation">{item.lessons}</TextRow>
          <div className="actions">
            {item.url && (
              <a href={item.url}>
                Open experiment
                <ArrowUpRight />
              </a>
            )}
            {item.repositoryUrl && (
              <a href={item.repositoryUrl}>
                GitHub
                <ArrowUpRight />
              </a>
            )}
          </div>
        </section>
      ))}
    </article>
  )
}
