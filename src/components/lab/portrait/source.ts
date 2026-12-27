// Verbatim excerpts. Only this curated selection is shipped to the browser.
export const sources = [
  {
    project: 'Virtual Eyewear Try-On',
    path: 'src/lib/glassesGeometry.ts',
    href: '/work/virtual-eyewear-try-on',
    lines: [
      '  const lx = left.x * canvasWidth;',
      '  const ly = left.y * canvasHeight;',
      '  const rx = right.x * canvasWidth;',
      '  const ry = right.y * canvasHeight;',
      '',
      '  const dx = rx - lx;',
      '  const dy = ry - ly;',
      '  const eyeDistance = Math.hypot(dx, dy);',
      '  const angle = Math.atan2(dy, dx);',
    ],
  },
  {
    project: 'Global Business Network',
    path: 'src/components/NetworkGlobe.tsx',
    href: '/work/gbn',
    lines: [
      'export default function NetworkGlobe() {',
      '  const { language } = useLanguage();',
      "  const [activeCity, setActiveCity] = useState<CityKey>('almaty');",
      '  const copy = cityCopy[language];',
      '  const active = copy[activeCity];',
    ],
  },
  {
    project: 'Beyond the Code',
    path: 'src/components/lab/strip.ts',
    href: '/#lab',
    lines: [
      'export function strip(u: number, phase: number, wave: number) {',
      '  const angle = phase + u * 5.9',
      '  const bend = wave / 100',
      '  const shift = bend * (Math.sin(angle) * 156 + Math.cos(angle * 2 + 0.3) * 34)',
      '  const stretch = 1 + bend * 0.2 * Math.cos(angle)',
      '  return { shift, stretch }',
      '}',
    ],
  },
]
