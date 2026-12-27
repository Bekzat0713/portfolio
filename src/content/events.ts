import type { Entry } from '@/types/portfolio'
const entries: Entry[] = [
  {
    slug: 'codex-meetup-2026',
    title: 'Codex Community Meetup',
    subtitle: 'Build Smarter Fintech with AI',
    date: '18 December 2026',
    location: 'Deriv HQ, Cyberjaya, Malaysia',
    category: 'AI development / Community meetup',
    description:
      'I joined the developer community in Cyberjaya for a meetup about AI-assisted software development. The session focused on fintech applications and how coding agents fit into engineering workflows.',
    published: true,
  },
]
export const events = entries.filter((e) => e.published)
