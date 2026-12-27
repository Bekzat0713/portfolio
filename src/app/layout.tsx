import type { Metadata } from 'next'
import { Footer } from '@/components/contact/Footer'
import { Nav } from '@/components/layout/Nav'
import { domain, metadata as seo } from '@/lib/seo'
import { profile } from '@/content/profile'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(domain || 'http://localhost:3000'),
  ...seo(
    'Bekzat Muftakhiden — Beyond the Code',
    'Independent digital builder from Kazakhstan, based in Kuala Lumpur. Explore my projects, creative experiments and field notes.',
    '/',
  ),
}

const introScript = `try {
  if (location.pathname==='/' && !location.hash && !new URLSearchParams(location.search).has('capture') &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches && !sessionStorage.getItem('bm-intro')) {
    sessionStorage.setItem('bm-intro','1')
    document.documentElement.classList.add('intro-on','animate-in')
    setTimeout(()=>document.documentElement.classList.remove('intro-on','animate-in'),4000)
  }
} catch {}`

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
        <link rel="preload" as="image" href={profile.portrait} />
      </head>
      <body id="top">
        <a href="#content" className="skip">
          Skip to content
        </a>
        <Nav />
        <main id="content" tabIndex={-1}>
          {children}
        </main>
        <Footer />
      </body>
    </html>
  )
}
