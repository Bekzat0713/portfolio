import { ArrowUpRight } from 'lucide-react'
import type { ChapterStoryContent } from '@/types/portfolio'

export function ChapterStory({ story }: { story: ChapterStoryContent }) {
  return (
    <div className="chapter-story">
      <dl className="chapter-stats">
        {story.stats.map(({ value, label }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <h4>{story.heading}</h4>
      {story.problems.map(({ title, problem, fix }) => (
        <article key={title}>
          <h5>{title}</h5>
          <p>{problem}</p>
          <p className="chapter-fix">
            <strong>Fix.</strong> {fix}
          </p>
        </article>
      ))}
      <a className="chapter-link" href={story.href}>
        {story.linkLabel} <ArrowUpRight size={18} aria-hidden="true" />
      </a>
    </div>
  )
}
