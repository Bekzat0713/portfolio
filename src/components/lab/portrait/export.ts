import { surface, type Frame } from './field'
import { renderer } from './gl'

export async function save(frame: Frame) {
  const ctx = surface(1600, 2000)
  const layer = Object.assign(document.createElement('canvas'), { width: 1600, height: 2000 })
  const engine = renderer(layer)
  try {
    engine.set(frame)
    engine.draw()
    ctx.drawImage(layer, 0, 0)
  } finally {
    engine.dispose()
  }
  const shade = ctx.createLinearGradient(0, 1750, 0, 2000)
  shade.addColorStop(0, 'transparent')
  shade.addColorStop(1, '#07090f')
  ctx.fillStyle = shade
  ctx.fillRect(0, 1750, 1600, 250)
  ctx.fillStyle = '#f3f2ee'
  ctx.font = '850 55px Inter,sans-serif'
  ctx.fillText('BM.', 64, 1932)
  ctx.font = '30px "IBM Plex Mono"'
  ctx.textAlign = 'right'
  ctx.fillText("Made of Bekzat's code", 1536, 1932)
  const blob = await new Promise<Blob | null>((resolve) => ctx.canvas.toBlob(resolve, 'image/png'))
  if (!blob) return
  const file = new File([blob], 'BM-Code-Portrait.png', { type: 'image/png' })
  const share = { files: [file] }
  if (matchMedia('(max-width: 760px), (pointer: coarse)').matches && navigator.canShare?.(share)) {
    try {
      await navigator.share(share)
      return
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
    }
  }
  const link = document.createElement('a')
  link.download = file.name
  link.href = URL.createObjectURL(file)
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 10000)
}
