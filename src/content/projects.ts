import 'server-only'
import type { Project } from '@/types/portfolio'

const entries: Project[] = [
  {
    slug: 'kazyouthdiplomacy',
    title: 'KazYouthDiplomacy',
    category: 'Student career platform',
    group: 'Independent',
    year: '2025–2026',
    description:
      'A career platform for students that reached 2,200+ users and 200+ active subscriptions within its first months.',
    role: 'Founder and product developer. I led the product and its development.',
    overview:
      'The platform brings internships, opportunities and learning resources together in one place. More than 20 users found internships with its help.',
    features: [
      'Accounts, internship listings, subscriptions and admin analytics',
      'An AI assistant that searches the platform’s internships, opportunities and resources to give career guidance',
      'A network of 400 ambassadors organized into four streams and 20 teams',
    ],
    implementation:
      'The assistant uses the OpenAI API with function calling. The model requests data from the platform, the server runs the search and returns the results, and the model answers using them.',
    challenges: [
      'Safari on iPhone kept crashing on the internship pages. The first fix removed blur, fixed glow layers and endless animations on small screens, but it was not enough. The second fix turned off card animations and transforms on iOS and removed the service worker logic that reloaded open pages after an update.',
      'The hosting server has a temporary disk, so uploaded images and podcasts would be lost after a restart. I stored them in PostgreSQL instead. Audio inside the API response was too heavy, so it moved to a separate endpoint with HTTP range requests. The page loads without it, and the listener can skip through the recording.',
    ],
    technologies: ['Node.js', 'Express', 'PostgreSQL', 'JavaScript', 'OpenAI API'],
    liveUrl: 'https://kazyouthdiplomacy.com',
    coverImage: '/images/projects/kazyouthdiplomacy/main.webp',
    coverLoop: '/videos/kazyouthdiplomacy/preview.webm',
    featured: true,
    published: true,
  },
  {
    slug: 'virtual-eyewear-try-on',
    title: 'Virtual Eyewear Try-On',
    shortTitle: 'Try-On',
    category: 'Computer vision web app',
    group: 'Independent',
    year: '2026',
    description:
      'A browser app that uses a webcam to track the face in real time and fit glasses to it.',
    role: 'Design and development',
    features: [
      '2D mode places a frame using eye and nose-bridge landmarks',
      '3D mode renders a frame that turns with the head',
      'Camera frames are processed on the device and are never uploaded',
    ],
    implementation:
      'MediaPipe detects face landmarks on each animation frame. The app converts them into position, scale and rotation, then draws the glasses on a canvas or renders them with Three.js. The 3D code loads only when that mode is used.',
    technologies: ['React', 'TypeScript', 'Three.js', 'MediaPipe', 'Zustand'],
    challenges: [
      'The far temple arm is not yet hidden behind the head when the face turns. A depth-only head mesh is the planned fix.',
    ],
    repositoryUrl: 'https://github.com/Bekzat0713/virtual-eyewear-try-on',
    coverImage: '/images/projects/virtual-eyewear-try-on/main.webp',
    featured: false,
    published: true,
  },
  {
    slug: 'kaspisteklo',
    title: 'KaspiSteklo',
    category: 'Glass manufacturer website',
    group: 'Client work',
    year: '2026',
    status: 'Client project',
    description:
      'A website for a glass manufacturer in Kazakhstan, with a product catalog and an interactive configurator for custom orders.',
    role: 'Website design and development',
    features: [
      'A live drawing that updates with the selected glass dimensions and thickness',
      'A scroll-driven 3D glass model with adjustable thickness',
      'Quote requests that carry the product specifications into WhatsApp',
    ],
    technologies: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Three.js', 'GSAP', 'Zustand'],
    liveUrl: 'https://kaspisteklo.vercel.app',
    repositoryUrl: 'https://github.com/Bekzat0713/kaspisteklo',
    coverImage: '/images/projects/kaspisteklo/main.webp',
    coverLoop: '/videos/kaspisteklo/preview.webm',
    featured: true,
    published: true,
  },
  {
    slug: 'furne-kl',
    title: 'furne.kl',
    category: 'Furniture showroom website',
    group: 'Client work',
    year: '2026',
    status: 'Client project',
    description:
      'A digital showroom for furne.kl that lets visitors browse furniture collections and explore how pieces look in a room.',
    role: 'Website design and development',
    features: [
      'Furniture collections and interactive 3D previews',
      'A scroll-driven room styling experience',
    ],
    technologies: ['React', 'Three.js', 'GSAP', 'Framer Motion'],
    liveUrl: 'https://furne-kl.onrender.com',
    repositoryUrl: 'https://github.com/Bekzat0713/furne.kl',
    coverImage: '/images/projects/furne-kl/main.webp',
    coverLoop: '/videos/furne-kl/preview.webm',
    featured: true,
    published: true,
  },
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
    technologies: ['Next.js', 'TypeScript', 'Express', 'PostgreSQL'],
    demoUrl: 'https://m2m-tan.vercel.app',
    coverImage: '/images/projects/gbn/main.webp',
    coverLoop: '/videos/gbn/preview.webm',
    video: '/videos/gbn/GBN_Product_Demo_V3.mp4',
    featured: true,
    published: true,
  },
  {
    slug: 'primeglass',
    title: 'PrimeGlass',
    category: 'B2B manufacturing website',
    group: 'Client work',
    year: '2026',
    status: 'Client project',
    description:
      'A multi-page website for Prime Glass Technologies, showcasing architectural glass for façades, partitions and commercial interiors.',
    role: 'Website design and development',
    features: ['Service pages and a project gallery', 'Quote request forms for B2B enquiries'],
    technologies: ['Node.js', 'Express', 'HTML', 'CSS', 'JavaScript'],
    liveUrl: 'https://primeglass.kz',
    coverImage: '/images/projects/primeglass/main.webp',
    featured: false,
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
    coverImage: '/images/projects/novatech/main.webp',
    demoUrl: 'https://sdmapplication.vercel.app/',
    featured: false,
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
    coverImage: '/images/projects/pair-global/main.webp',
    featured: false,
    published: true,
  },
]
export const projects = entries.filter((p) => p.published)
