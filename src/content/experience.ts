import type { Experience, JourneyChapter } from '@/types/portfolio'
export const experiences: Experience[] = [
  {
    type: 'Work',
    title: 'Founder & Product Developer',
    organization: 'KazYouthDiplomacy',
    period: 'Dec 2025 – Sep 2026',
    published: true,
  },
  {
    type: 'Work',
    title: 'Freelance Web Developer',
    organization: 'Prime Glass, Kaspi Steklo and other clients',
    period: 'Apr 2026 – Dec 2026',
    published: true,
  },
]

export const journey: JourneyChapter[] = [
  {
    title: 'Kazakhstan',
    body: 'I grew up in Kazakhstan, curious about entrepreneurship and the opportunities people could find beyond their own borders.',
  },
  {
    title: 'Malaysia',
    body: 'In September 2025 I started a degree in Software Engineering at Asia Pacific University in Kuala Lumpur.',
  },
  {
    title: 'First product',
    body: 'In December 2025 I began building KazYouthDiplomacy, a platform where students find internships. I led the product and its development.',
    story: {
      stats: [
        { value: '2,200+', label: 'users' },
        { value: '200+', label: 'active subscriptions' },
        { value: '20+', label: 'found internships' },
      ],
      heading: 'Two problems I had to solve',
      problems: [
        {
          title: 'The site kept crashing on iPhones',
          problem:
            'Safari crashed on the internship pages. Blur, glow layers and endless animations were too heavy for it. My first fix was not enough, so I came back to it in July.',
          fix: 'I removed those effects on phones, turned off card animations on iOS and stopped the app from reloading itself after an update.',
        },
        {
          title: 'Uploads could not survive a deploy',
          problem:
            'The hosting server clears its disk when it restarts, so uploaded images and podcasts would be lost.',
          fix: 'I moved the files into the database. Pages with podcasts then had too much data to load, so I gave audio its own endpoint that sends it in parts.',
        },
      ],
      href: '/work/kazyouthdiplomacy',
      linkLabel: 'Read the case study',
    },
  },
  {
    title: 'Clients and what’s next',
    body: 'In 2026 I started building websites for clients and began developing Global Business Network. Next, I want to learn from an experienced engineering team.',
  },
]
