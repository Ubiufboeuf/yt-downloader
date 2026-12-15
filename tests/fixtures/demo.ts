import { DEMO_CHANNELS, DEMO_SITES, DEMO_TITLES } from './demo-constants.ts'
import type { Media, MediaKind } from '../../src/types/media.ts'

// The same URL always produces the same fictional metadata and colors.
function hashUrl (url: string): number {
  let hash = 0

  for (const character of url) {
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0
  }

  return hash
}

function getMediaKind (url: string): MediaKind {
  if (/list=RD|start_radio|\/mix/i.test(url)) return 'mix'
  if (/list=|playlist|\/sets\/|\/album\//i.test(url)) return 'playlist'
  return 'video'
}

export function analyzeDemo (url: string): Media {
  const hash = hashUrl(url)
  const kind = getMediaKind(url)

  // Reuse the original deterministic values for visual parity with the demo.
  function value (max: number, shift = 0): number {
    return (hash >>> shift) % max
  }

  const hue = value(360)
  const count = kind === 'playlist' ? 8 + value(40, 3) : null
  const itemCount = kind === 'mix' ? 25 : count ?? 0
  const title = DEMO_TITLES[value(DEMO_TITLES.length)]!
  let displayTitle = title

  if (kind === 'mix') {
    displayTitle = `Mix — ${DEMO_CHANNELS[value(DEMO_CHANNELS.length)]}`
  } else if (kind === 'playlist') {
    displayTitle = `Colección: ${title.split(' — ')[0]}`
  }

  const items = Array.from({ length: itemCount }, (_, index) => {
    const titleIndex = (value(DEMO_TITLES.length) + index) % DEMO_TITLES.length
    let itemTitle = DEMO_TITLES[titleIndex]!

    if (index >= DEMO_TITLES.length) {
      itemTitle += ` (parte ${Math.floor(index / DEMO_TITLES.length) + 1})`
    }

    const minutes = 2 + value(14, index)
    const seconds = String(value(60, index + 2)).padStart(2, '0')

    return {
      id: String(index + 1),
      url: `https://example.com/video/${index + 1}`,
      title: itemTitle,
      duration: `${minutes}:${seconds}`,
      hue: (hue + index * 23) % 360
    }
  })

  const site = DEMO_SITES.find(([pattern]) => pattern.test(url))

  return {
    kind,
    site: site?.[1] ?? 'Sitio web',
    hue,
    palette: [hue, (hue + 40) % 360, (hue + 320) % 360, (hue + 180) % 360],
    title: displayTitle,
    channel: DEMO_CHANNELS[value(DEMO_CHANNELS.length, 2)]!,
    duration: `${3 + value(50)}:${String(value(60, 4)).padStart(2, '0')}`,
    views: `${(1 + value(980)).toLocaleString('es')} mil`,
    date: `${1 + value(28)} mar 2026`,
    count,
    items
  }
}
