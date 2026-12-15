import { ArrowRight, Link2, Loader2, X } from 'lucide-preact'
import type { LinkFormProps } from '../types/components'

export default function LinkForm ({ url, loading, disabled, onUrlChange, onAnalyze, onReset }: LinkFormProps) {
  return (
    <form
      onSubmit={event => {
        event.preventDefault()
        onAnalyze()
      }}
      class='group relative flex items-center gap-2 rounded-3xl border bg-card p-2 shadow-[0_20px_60px_-25px_var(--blob-1)] backdrop-blur-xl focus-within:ring-4 focus-within:ring-ring/30'
    >
      <Link2 class='ml-3 size-5 shrink-0 text-muted-foreground' />
      <input
        value={url}
        disabled={disabled}
        onKeyDown={event => event.key.toLowerCase() === 'enter' && onUrlChange(event.currentTarget.value)}
        placeholder='Pega un enlace de vídeo, playlist o canal…'
        aria-label='Enlace'
        class='min-w-0 flex-1 bg-transparent py-3 text-base outline-hidden placeholder:text-muted-foreground/70'
        autoFocus
      />
      {url && (
        <button
          type='button'
          onClick={onReset}
          disabled={disabled}
          aria-label='Limpiar'
          class='grid size-8 place-items-center rounded-full text-muted-foreground hover:bg-muted'
        >
          <X class='size-4' />
        </button>
      )}
      <button
        type='submit'
        aria-label='Analizar'
        disabled={!url.trim() || loading || disabled}
        class='inline-flex h-11 items-center gap-2 rounded-2xl bg-primary px-5 text-sm font-bold text-primary-foreground transition hover:brightness-110 disabled:opacity-50'
      >
        {loading ? <Loader2 class='size-4 animate-spin' /> : <ArrowRight class='size-4' />}
        <span class='hidden sm:inline'>Analizar</span>
      </button>
    </form>
  )
}
