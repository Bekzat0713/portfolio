import { Mark } from '../layout/Mark'
const titles = ['KZ', 'MY', 'KYD', 'GBN', '</>', '→']
export function ChapterPrint({ index, mini = false }: { index: number; mini?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={mini ? 'chapter-art chapter-mini' : 'chapter-art'}
      data-page={index % 6}
      key={index}
    >
      {!mini && (
        <div className="between">
          <Mark />
          <span className="label">Chapter / {String(index + 1).padStart(2, '0')}</span>
        </div>
      )}
      <div className="chapter-type">
        {(!mini && titles[index]) || String(index + 1).padStart(2, '0')}
      </div>
      <svg viewBox="0 0 600 320" preserveAspectRatio="none">
        {Array.from({ length: mini ? 16 : 60 }, (_, i) => {
          const t = i / (mini ? 15 : 59)
          const a = Number((Math.sin(index * 2 + t * 2) * 105).toFixed(3))
          return (
            <path
              key={i}
              d={`M-10 ${280 - 175 * t} C 145 ${140 + a} 180 ${420 - 190 * t} 312 ${182 - 41 * t} S 488 ${64 - a} 620 ${135 + 125 * t}`}
              stroke="currentColor"
              strokeWidth={mini ? 5 : i % 6 === 0 ? 2.2 : 1}
              fill="none"
            />
          )
        })}
      </svg>
    </div>
  )
}
