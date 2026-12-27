import { projects } from '@/content/projects'
import { asset } from './assets'

export const previews = projects.map(
  ({ slug, title, shortTitle, category, group, status, coverImage, featured }) => ({
    slug,
    title,
    shortTitle,
    category,
    group,
    status,
    coverImage: asset(coverImage),
    featured,
  }),
)
