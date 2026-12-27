'use client'
import { useEffect } from 'react'

export function Reveal() {
  useEffect(() => {
    if (
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      location.search.includes('capture=1')
    )
      return
    const active = new Set<Animation>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const el = entry.target
          const isPrint = el.matches('.work-link,.notes>a')
          const frames = isPrint
            ? [
                { clipPath: 'polygon(0 0,100% 0,100% 0,0 16%)', translate: '0 34px' },
                { clipPath: 'polygon(0 0,100% 0,100% 100%,0 100%)', translate: '0 0' },
              ]
            : [
                { opacity: 0.25, translate: '0 34px', clipPath: 'inset(0 0 50% 0)' },
                { opacity: 1, translate: '0 0', clipPath: 'inset(0 0 0 0)' },
              ]
          const anim = el.animate(frames, {
            duration: isPrint ? 970 : 730,
            easing: 'cubic-bezier(.16,1,.3,1)',
          })
          active.add(anim)
          anim.onfinish = () => active.delete(anim)
          observer.unobserve(el)
        }
      },
      { rootMargin: '0px 0px 4% 0px' },
    )
    document
      .querySelectorAll('.section h2,.bio,.work-link,.notes>a')
      .forEach((el) => observer.observe(el))
    const tracked = Array.from(
      document.querySelectorAll<HTMLElement>('.about,.lab,.contact,.works'),
    )
    let frame = 0
    function update() {
      frame = 0
      for (const el of tracked) {
        const r = el.getBoundingClientRect()
        if (r.bottom >= 0 && r.top < innerHeight)
          el.style.setProperty('--scroll', String((innerHeight - r.top) / (innerHeight + r.height)))
      }
    }
    function scroll() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    scroll()
    window.addEventListener('scroll', scroll, { passive: true })
    return () => {
      observer.disconnect()
      active.forEach((a) => a.cancel())
      window.removeEventListener('scroll', scroll)
      cancelAnimationFrame(frame)
    }
  }, [])
  return null
}
