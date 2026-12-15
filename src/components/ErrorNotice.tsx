import { useState } from 'preact/hooks'
import { AlertCircle, Copy } from 'lucide-preact'
import { getErrorDescription } from '../services/errors'

export default function ErrorNotice ({ error }: { error: string }) {
  const { title, description } = getErrorDescription(error)
  const [copyStatus, setCopyStatus] = useState('')

  async function copyDetails () {
    try {
      await navigator.clipboard.writeText(error)
      setCopyStatus('Copiado')
    } catch {
      setCopyStatus('No se pudo copiar')
    }
  }

  return (
    <div class='mt-4 space-y-3 rounded-2xl border border-destructive/30 bg-card p-4'>
      <div class='flex items-start gap-3'>
        <AlertCircle class='mt-0.5 size-4 shrink-0 text-destructive' />

        <div role='alert' class='min-w-0 space-y-1'>
          <p class='break-words text-sm font-medium text-destructive'>
            {title}
          </p>

          {description && (
            <p class='break-words text-sm text-muted-foreground'>
              {description}
            </p>
          )}
        </div>
      </div>

      {title !== error && (
        <details class='rounded-xl bg-muted/50 p-3'>
          <summary class='cursor-pointer select-none text-xs text-muted-foreground'>
            Detalles técnicos
          </summary>

          <pre class='mt-3 max-h-48 select-text overflow-auto whitespace-pre-wrap break-all font-mono text-xs'>
            {error}
          </pre>

          <button
            type='button'
            onClick={copyDetails}
            class='mt-3 flex items-center gap-2 rounded-lg border px-3 py-2 text-xs hover:bg-muted'
          >
            <Copy class='size-3' />
            {copyStatus || 'Copiar detalles'}
          </button>
        </details>
      )}
    </div>
  )
}
