export interface Media {
  src: string
  alt: string
}
export type Group = 'Independent' | 'Academic' | 'Creative' | 'Experiments' | 'Client work'
export interface Project {
  slug: string
  title: string
  shortTitle?: string
  category: string
  group: Group
  description: string
  status?: string
  year?: string
  role?: string
  technologies?: string[]
  coverImage?: string
  coverLoop?: string
  logo?: string
  screenshots?: Media[]
  mobileScreenshots?: Media[]
  gallery?: Media[]
  video?: string
  captions?: string
  demoUrl?: string
  liveUrl?: string
  liveLabel?: string
  repositoryUrl?: string
  overview?: string
  problem?: string
  concept?: string
  solution?: string
  implementation?: string
  architecture?: string
  process?: string
  features?: string[]
  challenges?: string[]
  lessons?: string[]
  roadmap?: string[]
  featured: boolean
  published: boolean
}
export interface Entry {
  slug: string
  title: string
  subtitle: string
  date: string
  location: string
  category: string
  description: string
  cover?: Media
  photographs?: Media[]
  reflections?: string
  takeaways?: string[]
  related?: string[]
  organizer?: string
  url?: string
  published: boolean
}
export interface Experience {
  type: 'Work' | 'Internship' | 'Volunteering' | 'Leadership' | 'Certification'
  title: string
  organization: string
  period?: string
  published: boolean
}
export interface Experiment {
  name: string
  description: string
  technology: string[]
  date?: string
  status: string
  image?: Media
  demo?: 'type-echo'
  url?: string
  repositoryUrl?: string
  lessons?: string[]
}

export interface ChapterStoryContent {
  stats: { value: string; label: string }[]
  heading: string
  problems: { title: string; problem: string; fix: string }[]
  href: string
  linkLabel: string
}
export interface JourneyChapter {
  title: string
  body: string
  story?: ChapterStoryContent
}
