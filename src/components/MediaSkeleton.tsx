export default function MediaSkeleton () {
  return (
    <div class='mt-6 space-y-3 rounded-3xl border bg-card p-5 backdrop-blur-xl' role='status' aria-label='Analizando enlace'>
      <div class='flex gap-4'>
        <div class='aspect-video w-48 rounded-2xl bg-muted animate-shimmer' />
        <div class='flex-1 space-y-3 py-2'>
          <div class='h-5 w-3/4 rounded bg-muted animate-shimmer' />
          <div class='h-4 w-1/2 rounded bg-muted animate-shimmer' />
        </div>
      </div>
    </div>
  )
}
