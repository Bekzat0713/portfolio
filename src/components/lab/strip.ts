// u runs from the left edge (0) to the right (1).
export function strip(u: number, phase: number, wave: number) {
  const angle = phase + u * 5.9
  const bend = wave / 100
  const shift = bend * (Math.sin(angle) * 156 + Math.cos(angle * 2 + 0.3) * 34)
  const stretch = 1 + bend * 0.2 * Math.cos(angle)
  return { shift, stretch }
}
