import { sources } from './source'
import { surface } from './field'
export const greeting = '// Nice to meet you. — Bekzat'
export const reading = sources[0].lines.map((line, i) => (i === 4 ? greeting : line.trim()))
const alphabet = Array.from(new Set(sources.flatMap((s) => s.lines).join('') + greeting)).join('')
const lines = sources.flatMap((s) => s.lines).filter(Boolean)
export const step = 1.57
const size = 96
export function atlas() {
  const ctx = surface(size * 10, size * 10)
  ctx.fillStyle = ctx.strokeStyle = 'white'
  ctx.textAlign = 'center'
  ctx.font = '76px "IBM Plex Mono"'
  ctx.lineWidth = 2.6
  ctx.lineJoin = 'round'
  for (let i = 0; i < alphabet.length; i++) {
    const x = ((i % 10) + 0.5) * size,
      y = (Math.floor(i / 10) + 0.5) * size + 24
    ctx.strokeText(alphabet[i], x, y)
    ctx.fillText(alphabet[i], x, y)
  }
  return ctx.canvas
}

// The focal block occupies the same cells at both scales. Neighbouring
// excerpts fill the margins and fall away as the line spacing opens up.
export function compose(cols: number, x: number, y: number) {
  const rows = Math.ceil((cols * 1.25) / step)
  const center = Math.max(21, Math.min(cols - 21, Math.floor(x * cols))),
    horizon = Math.max(4, Math.min(rows - 5, Math.floor((y * cols * 1.25) / step)))
  const data: number[] = []
  for (let row = 0; row < rows; row++) {
    const index = row - horizon + 4
    const focus = reading[index]
    const line = focus ?? lines[row % lines.length]
    let start = focus ? center - Math.floor(line.length / 2) : -((row * 17) % line.length)
    let n = 0
    while (start > 0) start -= lines[(row + lines.length * 10 - ++n) % lines.length].length + 1
    for (let col = start, k = -n; col < cols; k++) {
      const part = k === 0 ? line : lines[(row + lines.length * 10 + k) % lines.length]
      for (let i = 0; i < part.length; i++, col++) {
        if (col < 0 || col >= cols || part[i] === ' ') continue
        const main = focus && k === 0
        const kind = main ? (index === 4 ? 3 : i < 5 ? 2 : 1) : 0
        data.push(
          col + 0.5,
          (row + 0.5) * step,
          alphabet.indexOf(part[i]),
          kind,
          i + 0.5 - (index === 4 ? part.length / 2 : 19.5),
          index - 4,
        )
      }
      col++
    }
  }
  return new Float32Array(data)
}

export function flat(ctx: CanvasRenderingContext2D, light: Uint8Array, x: number, y: number) {
  const width = ctx.canvas.width,
    cols = 232,
    unit = width / cols
  const data = compose(cols, x, y)
  ctx.fillStyle = '#07090f'
  ctx.fillRect(0, 0, width, ctx.canvas.height)
  ctx.font = unit * 1.72 + 'px "IBM Plex Mono"'
  ctx.textAlign = 'center'
  ctx.lineWidth = unit * 0.14
  for (let i = 0; i < data.length; i += 6) {
    const px = data[i] / cols,
      py = data[i + 1] / cols
    const l = light[Math.floor(py * 320) * 320 + Math.floor(px * 320)] / 255
    if (!l) continue
    const blue = Math.min(1, l * 2.55),
      white = Math.max(0, (l - 0.38) / 0.58)
    const char = alphabet[data[i + 2]]
    ctx.fillStyle = ctx.strokeStyle =
      'rgb(' +
      (8 + 42 * blue + 204 * white) +
      ',' +
      (9 + 83 * blue + 159 * white) +
      ',' +
      (15 + 240 * blue) +
      ')'
    ctx.globalAlpha = Math.min(1, l * 3)
    ctx.fillText(char, px * width, py * width + unit * 0.52)
    if (l > 0.32) ctx.strokeText(char, px * width, py * width + unit * 0.52)
  }
  ctx.globalAlpha = 1
}
