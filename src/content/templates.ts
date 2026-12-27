import type { Project } from '@/types/portfolio'

// Copy a draft into projects.ts, supply real information, then publish.
export const drafts: Project[] = [
  'AI application',
  'AI agent',
  'Full-stack web application',
  'Hackathon submission',
  'Automation tool',
  'Mobile application',
  'Creative coding',
  'Data visualization',
].map((category) => ({
  slug: category.toLowerCase().replaceAll(' ', '-'),
  category,
  group: 'Experiments',
  title: '',
  description: '',
  featured: false,
  published: false,
}))
