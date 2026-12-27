import 'server-only'
import { existsSync } from 'node:fs'
import path from 'node:path'
import type { Media } from '@/types/portfolio'

export function asset(src?: string) {
  if (!src?.startsWith('/') || src.includes('..')) return
  if (existsSync(path.join(process.cwd(), 'public', src))) return src
}
export function available(items?: Media[]) {
  return items?.filter((item) => asset(item.src)) ?? []
}
