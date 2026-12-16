import type { DownloadPanelProps } from '../types/components'
import { buildCommand, canDownload, getSelectedCount } from '../services/download'
import { useState } from 'preact/hooks'
import { FolderOpen } from 'lucide-preact'
import { getErrorMessage } from '../services/errors'
import MediaSelection from './MediaSelection'
import FormatOptions from './FormatOptions'
import SubtitleOptions from './SubtitleOptions'
import DownloadButton from './DownloadButton'

export default function DownloadPanel ({ media, url, options, progress, downloading, status, downloadContext, onCancel, onChange, onDownload }: DownloadPanelProps) {
  const [folderError, setFolderError] = useState('')

  async function openDownloads () {
    setFolderError('')

    try {
      if (!window.api) throw new Error('Abre la aplicación desde Electron.')

      await window.api.openDownloads()
    } catch (error) {
      setFolderError(getErrorMessage(error))
    }
  }

  return (
    <div class='space-y-7 rounded-3xl border bg-card p-5 backdrop-blur-xl sm:p-6'>
      <fieldset disabled={downloading} class='min-w-0 space-y-7 disabled:opacity-70'>
        {media.kind !== 'video' && (
          <MediaSelection media={media} options={options} onChange={onChange} />
        )}
        <FormatOptions media={media} options={options} onChange={onChange} />
        <SubtitleOptions options={options} onChange={onChange} />
      </fieldset>
      <details class='group rounded-2xl bg-muted/60 px-4 py-3 text-sm'>
        <summary class='cursor-pointer select-none font-semibold text-muted-foreground'>Comando equivalente</summary>
        <code class='mt-2 block break-all font-mono text-xs leading-relaxed'>
          {buildCommand(url, media, options, downloadContext)}
        </code>
      </details>
      <div class='space-y-3'>
        <DownloadButton
          selectedCount={getSelectedCount(media, options)}
          enabled={canDownload(media, options)}
          progress={progress}
          downloading={downloading}
          onClick={onDownload}
        />
        {status && <p role='status' class='break-words text-center text-xs text-muted-foreground'>{status}</p>}
        {downloading && (
          <button type='button' onClick={onCancel} class='w-full rounded-xl border py-2 text-sm hover:bg-muted'>
            Cancelar descarga
          </button>
        )}
        <button
          type='button'
          onClick={openDownloads}
          class='flex w-full items-center justify-center gap-2 rounded-xl border py-2 text-sm transition hover:bg-muted'
        >
          <FolderOpen class='size-4' />
          Abrir carpeta de descargas
        </button>

        {folderError && (
          <p role='alert' class='break-words text-center text-xs text-destructive'>
            {folderError}
          </p>
        )}
      </div>
    </div>
  )
}
