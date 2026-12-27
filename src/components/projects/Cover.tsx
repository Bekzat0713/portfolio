import type { Project } from '@/types/portfolio'
export type Preview = Pick<
  Project,
  'slug' | 'title' | 'shortTitle' | 'coverImage' | 'coverLoop' | 'category' | 'group' | 'status'
>

export function Cover({ project: p, priority = false }: { project: Preview; priority?: boolean }) {
  const artwork =
    p.coverImage?.endsWith('/cover.webp') &&
    ['gbn', 'novatech-nexus', 'kazyouthdiplomacy', 'pair-global'].includes(p.slug)
  return (
    <div className={'cover ' + p.slug} aria-hidden="true">
      {p.coverImage && <img src={p.coverImage} alt="" loading={priority ? 'eager' : 'lazy'} />}
      {(!p.coverImage || artwork) && <span>{p.shortTitle ?? p.title}</span>}
    </div>
  )
}
