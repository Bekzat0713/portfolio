import type { MetadataRoute } from 'next'
import { domain } from '@/lib/seo'
import { events } from '@/content/events'
import { projects } from '@/content/projects'
export default function sitemap(): MetadataRoute.Sitemap {
  const base = domain || 'http://localhost:3000'
  return [
    '/',
    '/lab',
    ...events.map((e) => '/field-notes/' + e.slug),
    ...projects.map((p) => '/work/' + p.slug),
  ].map((path) => ({ url: base + path }))
}
