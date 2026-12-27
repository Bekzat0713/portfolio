import { height, stripWidth, width } from './poster'
import { strip } from './strip'

type Sample = { x: number; phase: number; wave: number }

// Keep the measuring guides out of the exported canvas.
export function Guides({ x, phase, wave }: Sample) {
  const center = (left: number) => height / 2 + strip(left / width, phase, wave).shift
  const points = Array.from({ length: 101 }, (_, i) => {
    const left = (i * width) / 100
    return [left, center(left)].join(',')
  })
  return (
    <svg className="strip-guides" viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <path
        d={`M0 750H${width} M${x} 110V1390`}
        stroke="white"
        strokeDasharray="12 10"
        strokeWidth="4"
      />
      <polyline points={points.join(' ')} fill="none" stroke="#cdff42" strokeWidth="7" />
      <circle cx={x} cy={center(x)} r="21" stroke="#101216" strokeWidth="8" fill="#cdff42" />
    </svg>
  )
}

type InspectorProps = Sample & {
  source: string
  select: (x: number) => void
  seek: (phase: number) => void
}

export function Inspector({ x, phase, wave, source, select, seek }: InspectorProps) {
  const { shift, stretch } = strip(x / width, phase, wave)
  const degrees = Math.round((phase * 180) / Math.PI)
  return (
    <div className="inspector">
      <p>
        Canvas cuts the type into {width / stripWidth} vertical strips. Follow the dot to see how
        one {stripWidth} px strip moves as the wave passes.
      </p>
      <label htmlFor="strip-x" className="between">
        <span className="label">Strip position</span>
        <output>{x} px</output>
      </label>
      <input
        id="strip-x"
        type="range"
        min={0}
        max={width - stripWidth}
        step={stripWidth}
        value={x}
        onChange={(e) => select(e.target.valueAsNumber)}
      />
      <label htmlFor="phase" className="between">
        <span className="label">Wave phase</span>
        <output>{degrees}°</output>
      </label>
      <input
        id="phase"
        type="range"
        min={0}
        max={360}
        value={degrees}
        onChange={(e) => seek((e.target.valueAsNumber * Math.PI) / 180)}
      />
      <dl className="strip-values">
        <div>
          <dt className="label">Vertical shift</dt>
          <dd>{shift.toFixed(1)} px</dd>
        </div>
        <div>
          <dt className="label">Stretch</dt>
          <dd>{stretch.toFixed(3)}×</dd>
        </div>
      </dl>
      <details>
        <summary>View TypeScript</summary>
        <pre>
          <code>{source}</code>
        </pre>
      </details>
    </div>
  )
}
