'use client'
import { useEffect, useRef } from 'react'
import { Mark } from '@/components/layout/Mark'
import { profile } from '@/content/profile'
import { springValue } from 'motion'
import { motionSettings } from '@/config/motion'

export function Intro() {
  const ref = useRef<HTMLDivElement>(null)
  function skip() {
    const root = document.documentElement
    root.classList.remove('intro-on', 'animate-in')
    document.querySelector('main')?.focus({ preventScroll: true })
  }
  useEffect(() => {
    const root = document.documentElement
    const el = ref.current!.parentElement!
    const capture = location.search.includes('capture=1')
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    const onKey = (e: KeyboardEvent) => {
      if (root.classList.contains('intro-on') && (e.key === 'Escape' || e.key === 'Tab')) skip()
    }
    const timer = setTimeout(() => root.classList.remove('intro-on'), motionSettings.introMs)
    const finish = setTimeout(
      () => root.classList.remove('animate-in'),
      motionSettings.introMs + 1800,
    )
    const x = springValue<number>(0, motionSettings.spring),
      y = springValue<number>(0, motionSettings.spring)
    const stopX = x.on('change', (v) => el.style.setProperty('--x', String(v)))
    const stopY = y.on('change', (v) => el.style.setProperty('--y', String(v)))
    const surname = el.querySelector<HTMLElement>('h1 span:last-child')
    function move(e: PointerEvent) {
      if (e.pointerType !== 'mouse' || capture || reduce.matches) return
      if (surname) {
        const rect = surname.getBoundingClientRect()
        surname.style.setProperty('--ink-x', e.clientX - rect.left + 'px')
        surname.style.setProperty('--ink-y', e.clientY - rect.top + 'px')
      }
      x.set((e.clientX / innerWidth) * 2 - 1)
      y.set((e.clientY / innerHeight) * 2 - 1)
    }
    function reset() {
      surname?.style.removeProperty('--ink-x')
      x.set(0)
      y.set(0)
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', reset)
    document.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(timer)
      clearTimeout(finish)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', reset)
      stopX()
      stopY()
      x.destroy()
      y.destroy()
      document.removeEventListener('keydown', onKey)
    }
  }, [])
  return (
    <div className="intro" ref={ref}>
      <div className="intro-print" aria-hidden>
        <div className="between intro-meta">
          <Mark />
          <span className="label">Beyond the code</span>
        </div>
        <div className="stamp">
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i}>{profile.first}</span>
          ))}
        </div>
        <div className="label intro-motto">Think. Build. Connect.</div>
      </div>
      <button onClick={skip} className="label">
        Skip intro ↗
      </button>
    </div>
  )
}
