import { surface, type Sample } from './field'

// Decode in browser orientation, then bound the working image before inference.
export async function photo(input: File | 'profile') {
  const img = new Image()
  const url =
    input === 'profile' ? '/images/profile/portrait-original.jpeg' : URL.createObjectURL(input)
  try {
    img.src = url
    await img.decode()
    const scale = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight))
    const ctx = surface(
      Math.max(1, Math.round(img.naturalWidth * scale)),
      Math.max(1, Math.round(img.naturalHeight * scale)),
    )
    ctx.drawImage(img, 0, 0, ctx.canvas.width, ctx.canvas.height)
    return ctx.canvas
  } finally {
    img.removeAttribute('src')
    if (input !== 'profile') URL.revokeObjectURL(url)
  }
}

// One outstanding bitmap at most. Drop intermediate mirror samples instead
// of queuing stale frames while the worker starts or on a slow device.
export function vision() {
  let worker: Worker | undefined
  let active: Promise<Sample | undefined> | undefined
  let resolve: ((data?: Sample) => void) | undefined
  let timer = 0,
    closed = false
  function end() {
    closed = true
    worker?.terminate()
    worker = undefined
    resolve?.()
  }
  async function analyse(canvas: HTMLCanvasElement) {
    if (active) await active
    if (closed || !window.Worker || !window.createImageBitmap) return
    try {
      worker ??= new Worker(new URL('./vision.worker.ts', import.meta.url))
      const scale = Math.min(1, 720 / Math.max(canvas.width, canvas.height))
      const bitmap = await createImageBitmap(canvas, {
        resizeWidth: Math.max(1, Math.round(canvas.width * scale)),
        resizeHeight: Math.max(1, Math.round(canvas.height * scale)),
      })
      if (closed) {
        bitmap.close()
        return
      }
      active = new Promise<Sample | undefined>((done) => {
        resolve = done
        timer = window.setTimeout(end, 15000)
        worker!.onerror = end
        worker!.onmessage = ({ data }) => (data ? done(data) : end())
        worker!.postMessage(bitmap, [bitmap])
      })
      return await active
    } catch {
      end()
    } finally {
      clearTimeout(timer)
      active = undefined
      resolve = undefined
    }
  }
  return { analyse, end }
}
