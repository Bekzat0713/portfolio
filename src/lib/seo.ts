import type { Metadata } from 'next'
export const domain =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ||
  (process.env.VERCEL_URL ? 'https://' + process.env.VERCEL_URL : undefined)
export function metadata(title: string, description: string, path: string): Metadata {
  return {
    title,
    description,
    alternates: domain ? { canonical: domain + path } : undefined,
    openGraph: {
      title,
      description,
      type: 'website',
      url: domain ? domain + path : undefined,
      images: [
        {
          url: '/preview.png',
          width: 1200,
          height: 630,
          alt: 'Bekzat Muftakhiden · Beyond the Code',
        },
      ],
    },
    twitter: { card: 'summary_large_image', title, description, images: ['/preview.png'] },
  }
}
