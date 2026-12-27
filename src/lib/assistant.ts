import 'server-only'
import { profile } from '@/content/profile'
import { projects } from '@/content/projects'
import { events } from '@/content/events'
import { education } from '@/content/education'
import { toolkit } from '@/content/toolkit'

export function publicKnowledge() {
  return { bio: profile.bio, projects, events, education, toolkit }
}
export type PublicKnowledge = ReturnType<typeof publicKnowledge>
export type AnswerProvider = (question: string, context: PublicKnowledge) => Promise<string>

// Connect a server-side provider before enabling the feature.
export function getAnswerProvider(): AnswerProvider | undefined {
  return undefined
}
