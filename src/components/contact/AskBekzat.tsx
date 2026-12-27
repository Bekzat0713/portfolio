import { features } from '@/config/features'
import { getAnswerProvider, publicKnowledge } from '@/lib/assistant'
import type { ReactNode } from 'react'

export function AskBekzat({
  render,
}: {
  render?: (ask: (question: string) => Promise<string>) => ReactNode
}) {
  if (!features.askBekzat || !render || !getAnswerProvider()) return null
  async function ask(question: string) {
    'use server'
    const provider = getAnswerProvider()
    if (!features.askBekzat || !provider) throw Error('Assistant disabled')
    return provider(question, publicKnowledge())
  }
  return render(ask)
}
