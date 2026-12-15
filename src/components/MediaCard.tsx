/* eslint-disable @eslint-react/no-array-index-key */
import { Calendar, Clock, Eye, Sparkles, User } from 'lucide-preact'
import type { MediaCardProps } from '../types/components'
import Thumb from './Thumb'

export default function MediaCard ({ media }: MediaCardProps) {
  const isVideo = media.kind === 'video'
  const isMix = media.kind === 'mix'
  let kindLabel = 'Playlist'
  let durationLabel = `${media.count} vídeos`

  if (isVideo) {
    kindLabel = 'Vídeo'
    durationLabel = media.duration
  } else if (isMix) {
    kindLabel = 'Mix automático'
    durationLabel = `${media.items.length} disponibles`
  }

  return (
    <article class='overflow-hidden rounded-3xl border bg-card backdrop-blur-xl'>
      <div class='grid gap-5 p-4 sm:grid-cols-[240px_minmax(0,1fr)] sm:p-5'>
        <Thumb thumbnail={media.thumbnail} hue={media.hue} class='aspect-video rounded-2xl'>
          <span class='absolute bottom-2 right-2 rounded-md bg-foreground/80 px-1.5 py-0.5 font-mono text-[11px] text-background'>
            {durationLabel}
          </span>
        </Thumb>
        <div class='min-w-0 space-y-3'>
          <div class='flex flex-wrap items-center gap-2 text-xs font-semibold'>
            <span class='rounded-full bg-accent px-2.5 py-0.5 text-accent-foreground'>{media.site}</span>
            <span class='rounded-full bg-muted px-2.5 py-0.5 text-muted-foreground'>{kindLabel}</span>
          </div>
          <h2 class='text-xl font-bold leading-snug tracking-tight text-balance'>{media.title}</h2>
          <div class='flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground'>
            <span class='inline-flex items-center gap-1.5'>
              <User class='size-3.5' />
              {media.channel}
            </span>
            {isVideo && (
              <>
                <span class='inline-flex items-center gap-1.5'>
                  <Eye class='size-3.5' />
                  {media.views}
                </span>
                <span class='inline-flex items-center gap-1.5'>
                  <Clock class='size-3.5' />
                  {media.duration}
                </span>
              </>
            )}
            <span class='inline-flex items-center gap-1.5'>
              <Calendar class='size-3.5' />
              {media.date}
            </span>
          </div>
          <div class='flex items-center gap-2 pt-1'>
            <Sparkles class='size-3.5 text-muted-foreground' />
            {media.palette.map((hue, index) => (
              <span
                key={index}
                title={`oklch(0.6 0.16 ${hue})`}
                class={`rounded-full ring-2 ring-background ${index === 0 ? 'size-6' : 'size-4'}`}
                style={{ background: `oklch(0.62 0.16 ${hue})` }}
              />
            ))}
            <span class='font-mono text-xs text-muted-foreground'>tono {media.hue}°</span>
          </div>
        </div>
      </div>
    </article>
  )
}
