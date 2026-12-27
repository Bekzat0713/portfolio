'use client'
import { Copy } from 'lucide-react'
import { useState } from 'react'

export function CopyEmail({ email }: { email: string }) {
  const [label, setLabel] = useState('Copy email')
  return (
    <button
      aria-live="polite"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(email)
          setLabel('Email copied')
        } catch {
          setLabel('Select the address to copy it manually')
        }
      }}
    >
      <Copy size={18} />
      {label}
    </button>
  )
}
