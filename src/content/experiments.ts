import type { Experiment } from '@/types/portfolio'

export const experiments: Experiment[] = [
  {
    name: 'Type Echo',
    description:
      'Turn a word into a moving poster. Pick a palette, bend the letters and freeze a frame to take with you.',
    technology: ['Canvas 2D', 'TypeScript', 'Anton'],
    status: 'Kinetic typography',
    demo: 'type-echo',
    lessons: [
      'Drawing the letters once and moving narrow slices of the result lets the type bend like a sheet of paper. The gaps between rows move with it.',
    ],
  },
]
