'use client'
import { useEffect, useRef, useState } from 'react'
import { QRCodeCanvas } from 'qrcode.react'
import { ArrowUpRight, ContactRound, Download, ArrowLeft, MoveRight, Share2 } from 'lucide-react'
import { contact } from '@/content/socials'
import { profile, fullName } from '@/content/profile'
import { Mark } from '../layout/Mark'
import { download, drawPrint, portfolioURL, vCard } from './card'

export default function MeetingCard({ print }: { print: boolean }) {
  const [editing, edit] = useState(print)
  const [name, setName] = useState('')
  const [topic, setTopic] = useState('')
  const [file, setFile] = useState<File>()
  const [canShare, setCanShare] = useState(false)
  const [error, setError] = useState('')
  const qr = useRef<HTMLCanvasElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const url = portfolioURL()
  const card = vCard(url)
  useEffect(() => {
    if (!editing) return
    setFile(undefined)
    setError('')
    let valid = true
    async function update() {
      await Promise.allSettled(
        ['440px Anton', '560 62px Inter', '33px "IBM Plex Mono"'].map((spec) =>
          document.fonts.load(spec),
        ),
      )
      if (!valid || !qr.current || !canvas.current) return
      if (!drawPrint(canvas.current, qr.current, name, topic, url))
        setError('This browser cannot draw a poster.')
      else
        canvas.current.toBlob((blob) => {
          if (!valid) return
          if (!blob) {
            setError('Could not export the poster in this browser.')
            return
          }
          const png = new File([blob], 'Beyond-the-Code-Bekzat.png', { type: 'image/png' })
          setFile(png)
          setCanShare(Boolean(navigator.canShare?.({ files: [png] })))
        })
    }
    update()
    return () => {
      valid = false
    }
  }, [editing, name, topic, url])
  async function share() {
    if (!file) return
    try {
      await navigator.share({ files: [file], title: 'Beyond the Code · ' + fullName })
    } catch (e) {
      if (!(e instanceof DOMException && e.name === 'AbortError'))
        setError('Could not share. Save the PNG to send it manually.')
    }
  }
  return (
    <div className={editing ? 'editing' : 'scanning'}>
      <div className="card-face" hidden={editing}>
        <div className="between">
          <Mark />
          <span className="label">Beyond the code</span>
        </div>
        <h2>{fullName}</h2>
        <div className="card-role">
          Independent digital builder
          <br />
          {profile.shortLocation}
        </div>
        <QRCodeCanvas
          ref={qr}
          value={url || card}
          level="M"
          marginSize={4}
          size={780}
          style={{ width: 'min(30svh,244px)', height: 'auto' }}
          title={url ? 'Open portfolio' : 'Save contact'}
        />
        <p className="label">{url ? 'Scan for my portfolio' : 'Scan to save contact'}</p>
      </div>
      {!editing ? (
        <div className="pass-actions">
          <button
            className="save-card"
            onClick={() =>
              download(
                new Blob([card], { type: 'text/vcard;charset=utf-8' }),
                'Bekzat-Muftakhiden.vcf',
              )
            }
          >
            <ContactRound size={20} /> Save contact
          </button>
          {contact.email && (
            <a href={'mailto:' + contact.email}>
              {contact.email}
              <ArrowUpRight size={16} />
            </a>
          )}
          <button onClick={() => edit(true)}>
            Make a meeting poster <MoveRight size={19} />
          </button>
        </div>
      ) : (
        <>
          <div className="editor-head">
            <button onClick={() => edit(false)}>
              <ArrowLeft size={18} /> Contact card
            </button>
          </div>
          <canvas
            ref={canvas}
            width={1200}
            height={1500}
            className="print-preview"
            aria-label="Meeting poster preview"
          />
          <div className="print-form">
            <h2>
              Remember this conversation<b>.</b>
            </h2>
            <label>
              Your name
              <input
                maxLength={18}
                autoComplete="off"
                placeholder="First name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label>
              What did we talk about?
              <input
                maxLength={48}
                autoComplete="off"
                placeholder="A topic, a project, an idea…"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              />
            </label>
            <p>Created on this device. Closing the card clears your text.</p>
            {error && <p role="alert">{error}</p>}
            <button
              className="save-card"
              disabled={!file}
              onClick={() => file && download(file, file.name)}
            >
              <Download size={19} />
              Save poster as PNG
            </button>
            {canShare && (
              <button className="share-print" disabled={!file} onClick={share}>
                <Share2 size={18} />
                Share poster
              </button>
            )}
          </div>
        </>
      )}
    </div>
  )
}
