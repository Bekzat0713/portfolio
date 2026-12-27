import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { events } from '@/content/events'
import { projects } from '@/content/projects'
import { Gallery, TextRow } from '@/components/projects/Media'
import { metadata } from '@/lib/seo'

type Props = { params: Promise<{ slug: string }> }
export const dynamicParams = false
export function generateStaticParams() {
  return events.map(({ slug }) => ({ slug }))
}
async function eventFor({ params }: Props) {
  const { slug } = await params
  return events.find((e) => e.slug === slug) ?? notFound()
}
export async function generateMetadata(props: Props) {
  const e = await eventFor(props)
  return metadata(e.title + ' — Field Notes', e.description, '/field-notes/' + e.slug)
}
export default async function Note(props: Props) {
  const e = await eventFor(props)
  return (
    <article className="shell article journal">
      <a className="back label" href="/#field-notes">
        <ArrowLeft size={17} />
        Field notes
      </a>
      <div className="case-head">
        <div className="label">{e.category}</div>
        <h1 className="display">
          {e.title}
          <b>.</b>
        </h1>
        <p className="lead">{e.subtitle}</p>
      </div>
      {e.cover && <Gallery items={[e.cover]} />}
      <div className="grid12 text-row">
        <div className="label">
          {e.date}
          <br />
          {e.location}
        </div>
        <p>{e.description}</p>
      </div>
      <TextRow label="Organizer">{e.organizer}</TextRow>
      <TextRow label="Reflections">{e.reflections}</TextRow>
      <Gallery items={e.photographs} />
      <TextRow label="Technical takeaways">{e.takeaways}</TextRow>
      <div className="actions">
        {projects
          .filter((p) => e.related?.includes(p.slug))
          .map((p) => (
            <a key={p.slug} href={'/work/' + p.slug}>
              {p.title}
              <ArrowUpRight />
            </a>
          ))}
        {e.url && (
          <a href={e.url}>
            Event page
            <ArrowUpRight />
          </a>
        )}
      </div>
    </article>
  )
}
