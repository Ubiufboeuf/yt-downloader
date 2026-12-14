import type { ThumbProps } from '../types/components'

export default function Thumb({ hue, class: className = '', children }: ThumbProps) {
  const highlight = (hue + 40) % 360
  const shadow = (hue + 330) % 360
  const background = [
    `radial-gradient(circle at 25% 30%, oklch(0.8 0.15 ${highlight}), transparent 55%)`,
    `radial-gradient(circle at 80% 75%, oklch(0.55 0.18 ${shadow}), transparent 60%)`,
    `linear-gradient(135deg, oklch(0.6 0.16 ${hue}), oklch(0.3 0.08 ${hue}))`
  ].join(', ')

  return (
    <div class={`relative overflow-hidden ${className}`} style={{ background }}>
      {children}
    </div>
  )
}
