// An open, handwritten B connecting the two endpoints.
const curve = (t: number) =>
  `M0 ${227 - 48 * t} C170 ${234 - 45 * t} 183 ${87 + 100 * t} 316 ${63 + 78 * t} C${534 - 40 * t} ${5 + 67 * t} ${397 + 70 * t} ${159 + t * 3} 285 ${165 - 14 * t} C${381 + 44 * t} ${145 - 64 * t} 507 ${149 - 30 * t} 370 ${248 - 21 * t} C${230 - 60 * t} ${337 - 35 * t} ${110 + t * 64} ${315 - 52 * t} ${256 + 71 * t} ${137 - 54 * t} C${420 + 38 * t} ${-36 + t * 77} 140 ${259 - 88 * t} 332 ${268 - 52 * t} C491 ${279 - 64 * t} 486 ${124 - 90 * t} 700 ${119 - 68 * t}`
export function Trace({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden
      className={'trace ' + className}
      viewBox="0 0 700 350"
      fill="none"
      preserveAspectRatio="none"
    >
      {Array.from({ length: 38 }, (_, i) => (
        <path
          key={i}
          d={curve(i / 37)}
          stroke="currentColor"
          opacity={i % 4 === 0 ? 0.92 : 0.56}
          strokeWidth={i % 4 === 0 ? 1.55 : 0.9}
        />
      ))}
    </svg>
  )
}
