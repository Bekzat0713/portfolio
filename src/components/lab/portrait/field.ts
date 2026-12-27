export type Sample = {
  face?: { x: number; y: number; width: number; height: number; iris: number; top: number }
  mask?: { width: number; height: number; pixels: Uint8Array }
}
export const clamp = (x: number) => Math.max(0, Math.min(1, x))
const w = 320,
  h = 400
export function surface(width: number, height: number, frequent = false) {
  const canvas = Object.assign(document.createElement('canvas'), { width, height })
  const ctx = canvas.getContext('2d', { willReadFrequently: frequent })
  if (!ctx) throw Error('Canvas unavailable')
  return ctx
}
export type Frame = { light: Uint8Array; x: number; y: number }
export const fieldSize = [w, h] as const

// Keep the framing and exposure stable between updates to the live segmentation.
export function sampler() {
  const ctx = surface(w, h, true)
  const gray = new Float32Array(w * h)
  const integral = new Float32Array((w + 1) * (h + 1))
  const histogram = new Uint32Array(256)
  let low = 0,
    high = 255
  return (image: HTMLCanvasElement | HTMLVideoElement, sample: Sample, live = false): Frame => {
    const width = image instanceof HTMLVideoElement ? image.videoWidth : image.width
    const height = image instanceof HTMLVideoElement ? image.videoHeight : image.height
    const { face, mask } = sample
    const fit = Math.min(width, height * 0.8)
    const crop =
      face && !live
        ? Math.min(fit, Math.max(face.width * width * 1.8, face.height * height * 1.21))
        : fit
    const left =
      face && !live
        ? Math.min(width - crop, Math.max(0, face.x * width - crop * 0.5))
        : (width - crop) / 2
    const top =
      face && !live
        ? Math.min(height - crop * 1.25, Math.max(0, face.y * height - crop * 0.6))
        : (height - crop * 1.25) / 2
    ctx.drawImage(image, left, top, crop, crop * 1.25, 0, 0, w, h)
    const rgb = ctx.getImageData(0, 0, w, h).data
    const cx = face ? (face.x * width - left) / crop : 0.5
    const cy = face ? ((face.y * height - top) / crop) * 0.8 : 0.46
    const fw = face ? (face.width * width) / crop : 0.64
    const fh = face ? ((face.height * height) / crop) * 0.8 : 0.6
    histogram.fill(0)
    let count = 0
    for (let y = 0, i = 0; y < h; y++) {
      let sum = 0
      for (let x = 0; x < w; x++, i++) {
        const j = i * 4,
          value = (gray[i] = rgb[j] * 0.26 + rgb[j + 1] * 0.61 + rgb[j + 2] * 0.13)
        sum += value
        integral[(y + 1) * (w + 1) + x + 1] = integral[y * (w + 1) + x + 1] + sum
        if (((x / w - cx) / fw) ** 2 + ((y / h - cy) / fh) ** 2 < 0.19) {
          histogram[value | 0]++
          count++
        }
      }
    }
    function percentile(p: number) {
      let total = 0
      for (let k = 0; k < 256; k++) if ((total += histogram[k]) > p * count) return k
      return 255
    }
    const adapt = live ? 0.22 : 1
    low += (percentile(0.024) - low) * adapt
    high += (percentile(0.976) - high) * adapt
    const range = Math.max(26, high - low)
    const light = new Uint8Array(w * h)
    const radius = 13
    for (let y = 0, i = 0; y < h; y++) {
      const y0 = Math.max(0, y - radius),
        y1 = Math.min(h, y + radius)
      const a = y0 * (w + 1),
        b = y1 * (w + 1)
      const my = mask ? Math.floor(((top + (y * crop) / w) / height) * mask.height) * mask.width : 0
      for (let x = 0; x < w; x++, i++) {
        const x0 = Math.max(0, x - radius),
          x1 = Math.min(w, x + radius)
        const mean =
          (integral[b + x1] - integral[a + x1] - integral[b + x0] + integral[a + x0]) /
          ((y1 - y0) * (x1 - x0))
        const local = (gray[i] - mean) / range
        const tone = clamp(((gray[i] - low) / range) * 0.88 + 0.035 + local * 1.13)
        const u = x / w,
          v = y / h
        const center = clamp((1.22 - ((u - 0.5) * 1.83) ** 2 - ((v - 0.47) * 1.48) ** 2) * 2.6)
        const matte = mask
          ? mask.pixels[my + Math.floor(((left + (x * crop) / w) / width) * mask.width)] / 255
          : center
        const focus = clamp((0.29 - ((u - cx) / fw) ** 2 - ((v - cy) / fh) ** 2) * 12)
        const edge = clamp(Math.min(u, 1 - u, v, 1 - v) * 14)
        light[i] =
          255 * edge * center * (0.06 + 0.94 * Math.max(matte, focus)) * (0.185 + 0.815 * tone)
      }
    }
    return {
      light,
      x: face ? clamp((face.iris * width - left) / crop) : 0.5,
      y: face ? clamp(((face.top * height - top) / crop) * 0.8) : 0.5,
    }
  }
}
