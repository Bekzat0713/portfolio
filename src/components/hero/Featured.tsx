'use client'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Cover, type Preview } from '@/components/projects/Cover'
import { profile } from '@/content/profile'
import { ease } from '@/config/motion'

const number = (i: number) => String(i).padStart(2, '0')
export function Featured({ items }: { items: Preview[] }) {
  const [[index, direction], setSlide] = useState([0, 1])
  const swipe = useRef([0, 0])
  const moved = useRef(false)
  const reduced = useReducedMotion()
  const project = items[index]
  const step = (dir: number) => setSlide(([i]) => [(i + items.length + dir) % items.length, dir])
  const duration = reduced ? 0 : 0.36
  if (!project) return null
  return (
    <aside
      className="featured"
      aria-label="Featured work"
      aria-roledescription="carousel"
      onKeyDown={(e) => {
        if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
          e.preventDefault()
          step(e.key === 'ArrowRight' ? 1 : -1)
        }
      }}
    >
      <div className="between label">
        Featured work{' '}
        <span className="counter">
          {number(index + 1)} <i>/</i> {number(items.length)}
        </span>
      </div>
      <a
        className="project-link"
        href={'/work/' + project.slug}
        onTouchStart={(e) => {
          moved.current = false
          swipe.current = [e.touches[0].clientX, e.touches[0].clientY]
        }}
        onTouchEnd={(e) => {
          const dx = e.changedTouches[0].clientX - swipe.current[0]
          if (
            Math.abs(dx) > Math.max(35, Math.abs(e.changedTouches[0].clientY - swipe.current[1]))
          ) {
            moved.current = true
            step(dx > 0 ? -1 : 1)
          }
        }}
        onClick={(e) => {
          if (moved.current && e.detail) {
            e.preventDefault()
            moved.current = false
          }
        }}
        onPointerMove={(e) => {
          if (reduced || e.pointerType !== 'mouse') return
          const cover = e.currentTarget.querySelector('.featured-media')!
          const r = cover.getBoundingClientRect()
          e.currentTarget.style.setProperty(
            '--rx',
            ((e.clientY - r.top) / r.height - 0.5) * -7 + 'deg',
          )
          e.currentTarget.style.setProperty(
            '--ry',
            ((e.clientX - r.left) / r.width - 0.5) * 9 + 'deg',
          )
        }}
        onPointerLeave={(e) => {
          e.currentTarget.style.removeProperty('--rx')
          e.currentTarget.style.removeProperty('--ry')
        }}
      >
        <div className="featured-media">
          <AnimatePresence initial={false}>
            <motion.div
              key={project.slug}
              initial={{ opacity: 0, x: direction * 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration, ease }}
            >
              <Cover project={project} priority />
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="between project-title" aria-live="polite">
          <span key={project.slug}>{project.title}</span>
          <ArrowUpRight size={20} />
        </div>
      </a>
      {items.length > 1 && (
        <div className="arrows flex gap-3">
          <button type="button" aria-label="Previous project" onClick={() => step(-1)}>
            <ArrowLeft />
          </button>
          <button type="button" aria-label="Next project" onClick={() => step(1)}>
            <ArrowRight />
          </button>
        </div>
      )}
      <div className="exploring">
        <div className="label">
          <b className="dot" />
          Currently exploring
        </div>
        {profile.exploring}
      </div>
    </aside>
  )
}
