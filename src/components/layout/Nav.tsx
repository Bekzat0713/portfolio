'use client'
import { useEffect, useRef, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { Mark } from './Mark'
import { Connect } from '@/components/contact/Connect'
import { navigation } from '@/config/navigation'

export function Brand() {
  return (
    <a className="brand" aria-label="BM. Bekzat Muftakhiden home" href="/#top">
      <Mark />
    </a>
  )
}
export function Nav() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const [scrolled, setScrolled] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const sections = navigation
      .map((n) => document.getElementById(n.toLowerCase()))
      .filter((el) => !!el)
    function update() {
      setScrolled(scrollY > 35)
      setActive(
        sections.find((el) => {
          const rect = el.getBoundingClientRect()
          return rect.top <= innerHeight * 0.32 && rect.bottom > innerHeight * 0.32
        })?.id ?? '',
      )
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  return (
    <header
      className={(scrolled ? 'fixed-bg ' : '') + (open ? 'is-open' : '')}
      onKeyDown={(e) => {
        if (open && e.key === 'Escape') {
          setOpen(false)
          toggle.current?.focus()
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('a, .connect')) setOpen(false)
      }}
    >
      <div className="shell between">
        <Brand />
        <button
          className="nav-toggle"
          ref={toggle}
          aria-controls="navigation"
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav aria-label="Primary" id="navigation">
          {navigation.map((n) => (
            <a
              href={'/#' + n.toLowerCase()}
              key={n}
              aria-current={active === n.toLowerCase() ? 'location' : undefined}
            >
              {n}
            </a>
          ))}
        </nav>
        <Connect />
      </div>
    </header>
  )
}
