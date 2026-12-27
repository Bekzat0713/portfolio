import { projects } from '@/content/projects'
import { asset } from './assets'

export const previews = projects.map(
  ({ slug, title, shortTitle, category, group, status, coverImage, coverLoop, featured }) => ({
    slug,
    title,
    shortTitle,
    category,
    group,
    status,
    coverImage: asset(coverImage),
    coverLoop: asset(coverLoop),
    featured,
  }),
)
