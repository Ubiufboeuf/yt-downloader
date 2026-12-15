import type { BackdropProps } from '../types/components'

export default function Backdrop ({ shape }: BackdropProps) {
  if (shape === 'Sólido') {
    return (
      <div class='pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,var(--blob-1),transparent_70%)]' />
    )
  }

  if (shape === 'Ondas') {
    return (
      <svg class='pointer-events-none fixed inset-0 -z-10 h-full w-full' preserveAspectRatio='none' viewBox='0 0 100 100' aria-hidden='true'>
        <path d='M0 70 Q25 55 50 68 T100 60 V100 H0Z' fill='var(--blob-1)' />
        <path d='M0 80 Q30 66 60 80 T100 74 V100 H0Z' fill='var(--blob-2)' />
        <path d='M0 0 H100 V18 Q70 30 40 16 T0 22Z' fill='var(--blob-3)' />
      </svg>
    )
  }

  const aurora = shape === 'Aurora'
  const firstShape = aurora
    ? '-left-1/4 top-[-20%] h-[45vh] w-[150vw] -rotate-12 rounded-[50%]'
    : '-left-[10%] -top-[10%] h-[55vmax] w-[55vmax] rounded-full'
  const secondShape = aurora
    ? '-right-1/4 top-[15%] h-[30vh] w-[120vw] rotate-6 rounded-[50%]'
    : '-right-[15%] top-[20%] h-[45vmax] w-[45vmax] rounded-full'
  const thirdShape = aurora
    ? 'bottom-[-10%] left-0 h-[25vh] w-full rounded-[50%]'
    : 'bottom-[-20%] left-[25%] h-[40vmax] w-[40vmax] rounded-full'

  return (
    <div class='pointer-events-none fixed inset-0 -z-10 overflow-hidden' aria-hidden='true'>
      <div class={`absolute animate-drift blur-3xl bg-(--blob-1) ${firstShape}`} />
      <div class={`absolute animate-drift blur-3xl bg-(--blob-2) [animation-delay:-7s] ${secondShape}`} />
      <div class={`absolute animate-drift blur-3xl bg-(--blob-3) [animation-delay:-14s] ${thirdShape}`} />
    </div>
  )
}
