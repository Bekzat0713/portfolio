import type { Media } from '@/types/portfolio'
import { available } from '@/lib/assets'

export function Gallery({ items, mobile = false }: { items?: Media[]; mobile?: boolean }) {
  const images = available(items)
  if (!images.length) return null
  return (
    <div className={mobile ? 'gallery mobile-gallery' : 'gallery'}>
      {images.map(({ src, alt }) => (
        <figure key={src}>
          <img src={src} loading="lazy" alt={alt} />
        </figure>
      ))}
    </div>
  )
}

export function TextRow({ label, children }: { label: string; children?: string | string[] }) {
  if (!children?.length) return null
  return (
    <div className="text-row grid12">
      <h2 className="label">{label}</h2>
      {Array.isArray(children) ? (
        <ul>
          {children.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : (
        <p>{children}</p>
      )}
    </div>
  )
}
