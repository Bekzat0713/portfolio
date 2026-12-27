import sharp from 'sharp'
import { mkdirSync } from 'node:fs'

const svg = (w, h, body) =>
  Buffer.from(
    '<svg width="' +
      w +
      '" height="' +
      h +
      '" xmlns="http://www.w3.org/2000/svg">' +
      body +
      '</svg>',
  )
let seed = 126
function rand() {
  seed = (1664525 * seed + 1013904223) >>> 0
  return seed / 4294967296
}
const grain = Buffer.alloc(256 * 256)
for (let i = 0; i < grain.length; i++) grain[i] = rand() * 255
await sharp(grain, { raw: { width: 256, height: 256, channels: 1 } })
  .webp({ quality: 80 })
  .toFile('public/grain.webp')

function gradient(id, colors, attr = 'x2="0%" y2="100%"') {
  return (
    '<linearGradient id="' +
    id +
    '" ' +
    attr +
    '>' +
    colors
      .map((c, i) => '<stop offset="' + i / (colors.length - 1) + '" stop-color="' + c + '"/>')
      .join('') +
    '</linearGradient>'
  )
}
const series = (n, fn) => Array.from({ length: n }, (_, i) => fn(i / (n - 1), i)).join('')
const bg = (id) => '<rect width="100%" height="100%" fill="url(#' + id + ')"/>'
async function cover(id, body) {
  if (process.argv[2] && process.argv[2] !== id) return
  const dir = 'public/images/projects/' + id
  mkdirSync(dir, { recursive: true })
  await sharp(svg(1600, 1000, body))
    .webp({ quality: 93 })
    .toFile(dir + '/cover.webp')
}
const blue = ['#020832', '#1430ee', '#337cff', '#c2edff', '#144bff', '#0518a5', '#00052b']
const silk = (d, colors, angle) =>
  '<g transform="rotate(' +
  angle +
  ' 800 500)">' +
  gradient('silk' + (angle + 90), colors, 'x2="100%" y2="20%"') +
  series(
    260,
    (t, i) =>
      '<path d="' +
      d(t) +
      '" fill="none" stroke="url(#silk' +
      (angle + 90) +
      ')" stroke-width="' +
      (i % 5 ? 2.7 : 4) +
      '" opacity="' +
      (0.25 + 0.75 * Math.sin(t * 3.14) ** 0.6) +
      '"/>',
  ) +
  '</g>'
await cover(
  'gbn',
  gradient(
    'base',
    ['#00072e', '#001899', '#0747f5', '#020a64', '#010420'],
    'x1="0" y1="0" x2="1" y2="1"',
  ) +
    bg('base') +
    silk(
      (t) =>
        'M-400 ' +
        (320 + t * 900) +
        ' C500 ' +
        (-720 + t * 560) +
        ' 640 ' +
        (1280 - t * 300) +
        ' 2100 ' +
        (-460 + t * 640),
      blue,
      -19,
    ) +
    silk(
      (t) =>
        'M-300 ' +
        (1240 + t * 800) +
        ' C480 ' +
        (160 - t * 710) +
        ' 830 ' +
        (1180 + t * 460) +
        ' 2000 ' +
        (210 - t * 340),
      ['#04094a', '#0954ff', '#a4d9ff', '#114aff', '#001191', '#010633'],
      -27,
    ) +
    '<rect width="1600" height="1000" fill="#000945" opacity=".18"/>',
)
await cover(
  'kazyouthdiplomacy',
  gradient('ky', ['#28b5d4', '#b5f4e9', '#fff1be']) +
    bg('ky') +
    '<path d="M510 657 A290 290 0 0 1 1090 657Z" fill="#ffdc69"/>' +
    series(
      43,
      (t) =>
        '<path d="M0 ' +
        (350 - t * 425) +
        ' L800 650 L1600 ' +
        (350 - t * 425) +
        '" fill="none" stroke="#fff" opacity=".64" stroke-width="2"/>',
    ) +
    '<path d="M0 575 L225 649 360 608 735 706 1230 586 1600 661 V1000H0Z" fill="#4cbeca"/>' +
    '<path d="M0 755 L335 699 837 782 1287 651 1600 711 V1000H0Z" fill="#2096aa"/>' +
    '<path d="M0 683 L643 837 1122 798 1600 921 V1000H0Z" fill="#087184"/>',
)
await cover(
  'pair-global',
  gradient('pair', ['#151723', '#020308']) +
    bg('pair') +
    gradient(
      'metal',
      [
        '#161824',
        '#4352a7',
        '#e8efff',
        '#6d7484',
        '#141621',
        '#070927',
        '#123cff',
        '#7d94ff',
        '#11131d',
      ],
      'x2=".9" y2=".5"',
    ) +
    series(
      76,
      (t, i) =>
        '<ellipse cx="' +
        (540 + t * 560) +
        '" cy="500" rx="238" ry="535" transform="rotate(' +
        (32 + t * 47) +
        ' ' +
        (540 + t * 560) +
        ' 500)" fill="none" stroke="url(#metal)" stroke-width="' +
        (i % 5 ? 15 : 18) +
        '"/>',
    ),
)
await cover(
  'novatech',
  gradient('nova', ['#110d0a', '#4e1505']) +
    bg('nova') +
    gradient('orange', ['#ffba89', '#fc510c', '#631800', '#1b0f0c'], 'x2="1" y2=".2"') +
    series(
      40,
      (t) =>
        '<rect x="360" y="60" width="880" height="880" fill="none" stroke="url(#orange)" stroke-width="21" transform="translate(800 500) scale(' +
        (1.55 - t * 1.3) +
        ') rotate(' +
        110 * t +
        ') translate(-800 -500)"/>',
    ),
)
