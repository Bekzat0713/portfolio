import { strip } from './strip'

export const palettes = [
  { title: 'Cobalt', paper: '#164bff', ink: '#08143c', accent: '#fffef4' },
  { title: 'Bone', paper: '#efece3', ink: '#161617', accent: '#164bff' },
  { title: 'Lime', paper: '#cdff42', ink: '#101708', accent: '#2558ff' },
  { title: 'Midnight', paper: '#0c0d10', ink: '#315cff', accent: '#f3f2ee' },
]
export const width = 1200,
  height = 1500
export const stripWidth = 2
export type Style = { text: string; palette: number; wave: number }

// Cache the typesetting. Only the positions of the strips change each frame.
export function typeset(style: Pick<Style, 'text' | 'palette'>) {
  const buffer = document.createElement('canvas')
  buffer.width = width
  buffer.height = height + 500
  const layer = buffer.getContext('2d')
  if (!layer) return
  const word = style.text.trim().toUpperCase() || 'BEYOND'
  const { ink, accent } = palettes[style.palette]
  layer.font = '220px Anton, Impact, sans-serif'
  layer.textAlign = 'center'
  const metrics = layer.measureText(word)
  const scaleX = (width - 100) / Math.max(1, metrics.width)
  const scaleY =
    172 / Math.max(1, metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent)
  for (let row = -5; row <= 5; row++) {
    layer.save()
    layer.translate(width / 2, buffer.height / 2 + row * 195)
    layer.scale(scaleX, scaleY)
    layer.fillStyle = row === 0 ? accent : ink
    layer.strokeStyle = ink
    layer.lineWidth = 3
    const baseline = (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2
    if (Math.abs(row) % 2 === 0) layer.fillText(word, 0, baseline)
    else layer.strokeText(word, 0, baseline)
    layer.restore()
  }
  return buffer
}

export function paint(
  ctx: CanvasRenderingContext2D,
  buffer: HTMLCanvasElement,
  style: Style,
  phase: number,
) {
  const { paper, ink } = palettes[style.palette]
  ctx.fillStyle = paper
  ctx.fillRect(0, 0, width, height)
  ctx.save()
  ctx.beginPath()
  ctx.rect(0, 110, width, height - 220)
  ctx.clip()
  for (let x = 0; x < width; x += stripWidth) {
    const { shift, stretch } = strip(x / width, phase, style.wave)
    const h = buffer.height * stretch
    ctx.drawImage(
      buffer,
      x,
      0,
      stripWidth,
      buffer.height,
      x,
      (height - h) / 2 + shift,
      stripWidth,
      h,
    )
  }
  ctx.restore()
  ctx.fillStyle = ink
  ctx.fillRect(50, 86, 1100, 3)
  ctx.fillRect(50, 1411, 1100, 3)
  ctx.font = 'bold 40px Inter,sans-serif'
  ctx.fillText('BM.', 50, 67)
  ctx.font = '27px "IBM Plex Mono",monospace'
  ctx.textAlign = 'right'
  ctx.fillText('TYPE ECHO   /   01', 1150, 65)
  ctx.fillText('THE LAB', 1150, 1466)
  ctx.textAlign = 'left'
  ctx.fillText('BEYOND THE CODE', 50, 1466)
}
