import { fullName, profile } from '@/content/profile'
import { contact } from '@/content/socials'
import { markPath } from '@/components/layout/Mark'

const escapeText = (s: string) => s.replace(/([,;\\])/g, '\\$1').replace(/\r?\n/g, '\\n')

export function portfolioURL() {
  const site = process.env.NEXT_PUBLIC_SITE_URL || location.origin
  const { protocol, hostname, origin } = new URL(site)
  if (
    protocol !== 'https:' ||
    /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[::1\])/.test(hostname) ||
    hostname.endsWith('.local')
  )
    return ''
  return origin + '/'
}
export function vCard(url: string) {
  return (
    [
      'BEGIN:VCARD',
      'VERSION:3.0',
      'N:' + escapeText(profile.last) + ';' + escapeText(profile.first) + ';;;',
      'FN:' + escapeText(fullName),
      'TITLE:Independent digital builder',
      'NOTE:' + escapeText('Beyond the Code · ' + profile.location),
      contact.email && 'EMAIL;TYPE=INTERNET:' + contact.email,
      ...[url, contact.linkedin, contact.github, contact.instagram]
        .filter(Boolean)
        .map((href) => 'URL:' + href),
      'END:VCARD',
    ]
      .filter(Boolean)
      .join('\r\n') + '\r\n'
  )
}
export function download(blob: Blob, filename: string) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}

export function drawPrint(
  canvas: HTMLCanvasElement,
  qr: HTMLCanvasElement,
  name: string,
  topic: string,
  url: string,
) {
  const c = canvas.getContext('2d')
  if (!c) return false
  const ink = '#090b11',
    blue = '#1749f9',
    paper = '#f5f3e9'
  const label = (text: string, x: number, y: number, max: number, size = 33) => {
    c.font = size + 'px "IBM Plex Mono",monospace'
    c.fillText(text, x, y, max)
  }
  c.fillStyle = blue
  c.fillRect(0, 0, 1200, 1500)
  c.save()
  c.beginPath()
  c.rect(0, 154, 1200, 620)
  c.clip()
  // The same conversation always produces the same curve.
  const hash = Array.from(name + topic).reduce((h, l) => (h * 31 + l.charCodeAt(0)) % 991, 0)
  const turn = 110 * Math.sin(hash / 80)
  for (let i = 0; i < 120; i++) {
    const t = i / 119
    c.beginPath()
    c.moveTo(0, 468 + t * 160)
    c.bezierCurveTo(225, 280 + t * 260 + turn, 357, 802 - t * 510, 603, 506 - t * 207)
    c.bezierCurveTo(850, 208 - t * 10, 935, 335 + t * 380 - turn, 1200, 25 + t * 425)
    c.strokeStyle = i % 4 === 0 ? '#ffffff86' : '#071f8275'
    c.lineWidth = 1.7
    c.stroke()
  }
  c.restore()
  c.fillStyle = paper
  c.save()
  c.translate(60, 45)
  c.scale(1.4, 1.4)
  c.fill(new Path2D(markPath), 'evenodd')
  c.restore()
  c.fillRect(219, 97, 18, 17)
  c.textAlign = 'right'
  label(
    new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
      .format(new Date())
      .toUpperCase(),
    1140,
    99,
    600,
  )
  c.textAlign = 'left'
  c.fillRect(60, 151, 1080, 2)
  const guest = name.trim()
  label(guest ? 'GOOD TO MEET YOU,' : 'BEYOND THE CODE', 60, 260, 1080, 40)
  const title = (guest || profile.first).toUpperCase()
  c.font = '400 440px Anton, Impact, sans-serif'
  const metrics = c.measureText(title)
  const height = Math.max(1, metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent)
  const sx = Math.min(1.35, 1070 / Math.max(1, metrics.width))
  const sy = Math.min(Math.max(0.65, sx * 1.85), 400 / height)
  c.save()
  c.translate(600, 505)
  c.scale(sx, sy)
  c.textAlign = 'center'
  c.fillText(title, 0, (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2)
  c.restore()
  c.fillStyle = ink
  c.fillRect(0, 769, 1200, 271)
  c.fillStyle = '#a8b8ff'
  label(topic.trim() ? 'WE TALKED ABOUT' : 'THINK. BUILD. CONNECT.', 60, 858, 1080)
  c.fillStyle = paper
  c.font = '560 62px Inter,sans-serif'
  c.fillText(topic.trim() || 'Business, AI & technology', 60, 957, 1080)
  c.fillRect(0, 1040, 1200, 460)
  c.fillStyle = ink
  c.font = '400 90px Anton, Impact, sans-serif'
  c.fillText(fullName.toUpperCase(), 56, 1186, 672)
  label('INDEPENDENT DIGITAL BUILDER', 60, 1263, 670, 32)
  label(profile.location, 60, 1322, 665, 32)
  c.fillRect(60, 1370, 658, 2)
  label(url ? new URL(url).hostname : contact.email || 'SCAN TO SAVE CONTACT', 60, 1446, 665, 33)
  c.imageSmoothingEnabled = false
  c.drawImage(qr, 775, 1074, 390, 390)
  return true
}
