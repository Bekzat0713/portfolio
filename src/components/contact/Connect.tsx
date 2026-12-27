'use client'
import { useRef, useState } from 'react'
import { ArrowUpRight, QrCode, X } from 'lucide-react'
import dynamic from 'next/dynamic'
import { fullName } from '@/content/profile'
const Card = dynamic(() => import('./MeetingCard'), {
  ssr: false,
  loading: () => <p role="status">Preparing card…</p>,
})

export function Connect({ print = false }: { print?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [active, setActive] = useState(false)
  return (
    <>
      <button
        type="button"
        className={print ? 'print-open' : 'connect'}
        aria-haspopup="dialog"
        onClick={() => {
          setActive(true)
          dialog.current?.showModal()
        }}
      >
        {print ? (
          <>
            Make a meeting poster <ArrowUpRight size={21} />
          </>
        ) : (
          <>
            Let’s connect <QrCode size={19} />
          </>
        )}
      </button>
      <dialog
        className="meeting"
        ref={dialog}
        onClose={() => setActive(false)}
        aria-label={fullName + ' · Contact and poster'}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close()
        }}
      >
        <div className="meeting-inner">
          <button
            className="close-card"
            type="button"
            aria-label="Close card"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
          {active && <Card print={print} />}
        </div>
      </dialog>
    </>
  )
}
