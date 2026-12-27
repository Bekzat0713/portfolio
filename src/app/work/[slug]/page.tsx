import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowUpRight, ArrowRight } from 'lucide-react'
import { projects } from '@/content/projects'
import { Cover } from '@/components/projects/Cover'
import { TextRow, Gallery } from '@/components/projects/Media'
import { metadata } from '@/lib/seo'
import { asset } from '@/lib/assets'

type Props = { params: Promise<{ slug: string }> }
export const dynamicParams = false
export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }))
}
async function projectFor({ params }: Props) {
  const { slug } = await params
  return projects.find((p) => p.slug === slug) ?? notFound()
}
export async function generateMetadata(props: Props) {
  const p = await projectFor(props)
  return metadata(p.title + ' — Bekzat Muftakhiden', p.description, '/work/' + p.slug)
}
export default async function Study(props: Props) {
  const p = await projectFor(props)
  const next = projects[(projects.indexOf(p) + 1) % projects.length]
  const video = asset(p.video)
  const rows: [string, string | string[] | undefined][] = [
    ['Overview', p.overview],
    ['The problem', p.problem],
    ['Product concept', p.concept],
    ['Solution', p.solution],
    ['Focus areas', p.features],
    ['Development process', p.process],
    ['Implementation', p.implementation],
    ['Technology', p.technologies],
    ['Architecture', p.architecture],
    ['Challenges', p.challenges],
    ['Lessons learned', p.lessons],
    ['Next steps', p.roadmap],
  ]
  return (
    <article className="shell article">
      <a href="/#work" className="back label">
        <ArrowLeft size={17} />
        Selected work
      </a>
      <div className="case-head">
        <div className="label">{[p.category, p.status, p.year].filter(Boolean).join(' / ')}</div>
        <h1 className="display">
          {p.title}
          <b>.</b>
        </h1>
        <p className="lead">{p.description}</p>
        <div className="actions">
          {p.liveUrl && (
            <a href={p.liveUrl}>
              {p.liveLabel || 'Visit website'} <ArrowUpRight />
            </a>
          )}
          {p.demoUrl && (
            <a href={p.demoUrl}>
              Open prototype <ArrowUpRight />
            </a>
          )}
          {p.repositoryUrl && (
            <a href={p.repositoryUrl}>
              GitHub <ArrowUpRight />
            </a>
          )}
        </div>
      </div>
      <div className="case-cover">
        <Cover project={{ ...p, coverImage: asset(p.coverImage) }} priority />
      </div>
      {asset(p.logo) && <img className="logo" src={p.logo} alt={p.title + ' logo'} />}
      <TextRow label="My role">{p.role}</TextRow>
      {rows.slice(0, 5).map(([name, value]) => (
        <TextRow label={name} key={name}>
          {value}
        </TextRow>
      ))}
      {video && (
        <video
          controls
          preload="none"
          playsInline
          aria-label={p.title + ' demonstration'}
          src={video}
        >
          {asset(p.captions) && (
            <track kind="captions" srcLang="en" label="English" src={p.captions} />
          )}
        </video>
      )}
      <Gallery items={p.screenshots} />
      <Gallery items={p.mobileScreenshots} mobile />
      <Gallery items={p.gallery} />
      {rows.slice(5).map(([name, value]) => (
        <TextRow label={name} key={name}>
          {value}
        </TextRow>
      ))}
      {projects.length > 1 && (
        <a className="next-work between" href={'/work/' + next.slug}>
          <div>
            <span className="label">Next project</span>
            <h2>{next.title}</h2>
          </div>
          <ArrowRight />
        </a>
      )}
    </article>
  )
}
