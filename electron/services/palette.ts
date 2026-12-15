function linear (value: number): number {
  const channel = value / 255

  return channel <= 0.04045
    ? channel / 12.92
    : ((channel + 0.055) / 1.055) ** 2.4
}

function getColor (red: number, green: number, blue: number) {
  const r = linear(red)
  const g = linear(green)
  const b = linear(blue)

  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)

  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const v = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s

  const hue = (Math.atan2(v, a) * 180 / Math.PI + 360) % 360

  return { hue, chroma: Math.hypot(a, v) }
}

export function getPalette (pixels: ArrayLike<number>): number[] {
  const buckets = Array.from({ length: 36 }, () => 0)

  for (let i = 0; i + 3 < pixels.length; i += 4) {
    if (pixels[i + 3] !== 255) continue

    const { hue, chroma } = getColor(pixels[i], pixels[i + 1], pixels[i + 2])

    if (chroma < 0.04) continue

    buckets[Math.round(hue / 10) % 36] += chroma
  }

  const ranked = buckets.map((weight, index) => ({ hue: index * 10, weight }))
    .filter(color => color.weight > 0)
    .sort((a, b) => b.weight - a.weight)

  const palette: number[] = []

  for (const { hue } of ranked) {
    const distinct = palette.every(color => {
      const distance = Math.abs(color - hue)

      return Math.min(distance, 360 - distance) >= 30
    })

    if (distinct) palette.push(hue)
    if (palette.length === 4) break
  }

  return palette
}
