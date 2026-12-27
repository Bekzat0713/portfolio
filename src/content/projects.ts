import 'server-only'
import type { Project } from '@/types/portfolio'

const entries: Project[] = [
  {
    slug: 'gbn',
    title: 'Global Business Network',
    shortTitle: 'GBN',
    category: 'Independent digital product',
    group: 'Independent',
    status: 'In development',
    description:
      'An international B2B platform for finding potential partners and exploring business opportunities across borders.',
    role: 'Product concept, strategy, user experience and AI-assisted platform development',
    problem:
      'When a business looks beyond its home market, it can be hard to know where to start looking for a partner. A company name alone says little about what two teams could do together.',
    concept:
      'I’m exploring how to bring discovery and introductions closer together. The design question is what someone needs to know about a business before deciding to start a conversation.',
    process:
      'I work on both the product direction and the platform, using AI-assisted development to explore the path from an initial idea to a working interaction.',
    coverImage: '/images/projects/gbn/cover.webp',
    video: '/videos/gbn/GBN_Product_Demo_V3.mp4',
    featured: true,
    published: true,
  },
  {
    slug: 'kazyouthdiplomacy',
    title: 'KazYouthDiplomacy',
    category: 'Independent digital initiative',
    group: 'Independent',
    status: 'Previous project',
    description:
      'An early initiative to connect young people interested in diplomacy, international relations and global opportunities.',
    overview:
      'My interest in international relations gave me a starting point for thinking about digital communities. I wanted to explore how young people who shared that interest could find each other.',
    concept:
      'The idea was to give a broad topic a clear audience. It was one of my first steps toward thinking about a website as a meeting place.',
    coverImage: '/images/projects/kazyouthdiplomacy/cover.webp',
    featured: true,
    published: true,
  },
  {
    slug: 'pair-global',
    title: 'PAIR Global',
    category: 'Creative technology and digital media',
    group: 'Creative',
    description:
      'A digital media initiative exploring business, technology and entrepreneurship through visual storytelling.',
    overview:
      'PAIR Global is where I explore the creative side of building a digital identity. I’m interested in how a business or technology story changes when it moves from an editorial layout to a moving image.',
    concept:
      'A still image has to establish a reading order at a glance. Motion gives me a second way to direct attention, by choosing when each detail appears.',
    features: [
      'Creative direction and digital branding',
      'Editorial design and content development',
      'Motion design and product visualization',
    ],
    liveUrl: 'https://www.instagram.com/pair.global/',
    liveLabel: 'View Instagram',
    coverImage: '/images/projects/pair-global/cover.webp',
    featured: true,
    published: true,
  },
  {
    slug: 'novatech-nexus',
    title: 'NovaTech Nexus',
    category: 'Academic team project',
    group: 'Academic',
    status: 'Prototype',
    description:
      'A collaborative academic prototype for managing projects, communication and business operations in one web application.',
    problem:
      'Tasks, decisions and changes often live in different places. How could a team keep that information connected as a project evolves?',
    concept:
      'Our team explored a shared workspace for project management and day-to-day operations. The prototype represents our collective academic work.',
    coverImage: '/images/projects/novatech/cover.webp',
    demoUrl: 'https://sdmapplication.vercel.app/',
    featured: true,
    published: true,
  },
  {
    slug: 'kaspisteklo',
    title: 'KaspiSteklo',
    category: 'Glass manufacturer website',
    group: 'Client work',
    status: 'Sold',
    description:
      'A website for a glass manufacturer in Kazakhstan, with a product catalog and an interactive configurator for custom orders.',
    role: 'Website design and development',
    features: [
      'A live drawing that updates with the selected glass dimensions and thickness',
      'Quote requests that carry the product specifications into WhatsApp',
    ],
    coverImage: '/images/projects/kaspisteklo/cover.webp',
    featured: false,
    published: true,
  },
  {
    slug: 'primeglass',
    title: 'PrimeGlass',
    category: 'B2B manufacturing website',
    group: 'Client work',
    status: 'Sold',
    description:
      'A corporate landing page for Prime Glass Technologies, showcasing architectural glass for façades, partitions and commercial interiors.',
    role: 'Website design and development',
    features: ['Product and manufacturing overview', 'Contact section for B2B enquiries'],
    coverImage: '/images/projects/primeglass/cover.webp',
    featured: false,
    published: true,
  },
  {
    slug: 'furne-kl',
    title: 'furne.kl',
    category: 'Furniture showroom website',
    group: 'Client work',
    status: 'Sold',
    description:
      'A digital showroom for furne.kl that lets visitors browse furniture collections and explore how pieces look in a room.',
    role: 'Website design and development',
    features: [
      'Furniture collections and interactive 3D previews',
      'A scroll-driven room styling experience',
    ],
    coverImage: '/images/projects/furne-kl/cover.webp',
    featured: false,
    published: true,
  },
]
export const projects = entries.filter((p) => p.published)
