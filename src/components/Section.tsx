import type { SectionProps } from '../types/components'

export default function Section ({ label, children, aside }: SectionProps) {
  return (
    <section class='space-y-3'>
      <div class='flex items-center justify-between gap-3'>
        <h3 class='text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground'>{label}</h3>
        {aside}
      </div>
      {children}
    </section>
  )
}
