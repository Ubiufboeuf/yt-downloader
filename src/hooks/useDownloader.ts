import { useEffect, useRef, useState } from 'preact/hooks'
import { DEFAULT_DOWNLOAD_OPTIONS } from '../constants/download'
import { canDownload } from '../services/download'
import type { Media } from '../types/media'
import type { DownloadOptions } from '../types/download'

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message.replace(/^Error invoking remote method '[^']+': Error: /, '')
  return 'Ocurrió un error inesperado.'
}

export function useDownloader() {
  const [url, setUrl] = useState('')
  const [analyzedUrl, setAnalyzedUrl] = useState('')
  const [analysisId, setAnalysisId] = useState('')
  const [media, setMedia] = useState<Media | null>(null)
  const [loading, setLoading] = useState(false)
  const [options, setOptions] = useState<DownloadOptions>(DEFAULT_DOWNLOAD_OPTIONS)
  const [progress, setProgress] = useState<number | null>(null)
  const [downloading, setDownloading] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const analysisVersion = useRef(0)
  const activeJob = useRef<string | null>(null)

  useEffect(() => {
    const unsubscribe = window.api?.onDownloadProgress(update => {
      if (update.jobId !== activeJob.current) return
      setProgress(previous => Math.max(previous ?? 0, update.percent))
      setStatus(update.message)
    })
    return () => {
      analysisVersion.current++
      unsubscribe?.()
      if (activeJob.current) {
        void window.api?.cancelDownload(activeJob.current).catch(() => {})
        activeJob.current = null
      }
    }
  }, [])

  function clearResult() {
    analysisVersion.current++
    setAnalyzedUrl('')
    setAnalysisId('')
    setLoading(false)
    setMedia(null)
    setProgress(null)
    setError('')
    setStatus('')
  }

  function changeUrl(nextUrl: string) {
    if (activeJob.current) return
    clearResult()
    setUrl(nextUrl)
  }

  function reset() {
    changeUrl('')
  }

  async function analyze() {
    const target = url.trim()
    if (!target || loading || activeJob.current) return
    clearResult()
    const version = analysisVersion.current
    setLoading(true)
    try {
      if (!window.api) throw new Error('Abre la aplicación desde Electron para analizar enlaces.')
      const result = await window.api.analyze(target)
      if (version !== analysisVersion.current) return
      setMedia(result.media)
      setAnalysisId(result.id)
      setAnalyzedUrl(result.url)
      setOptions(previous => ({
        ...previous,
        scope: result.media.kind === 'mix' ? 'range' : 'all',
        pick: 1,
        range: [1, Math.max(1, Math.min(10, result.media.items.length))]
      }))
    } catch (error) {
      if (version === analysisVersion.current) setError(getErrorMessage(error))
    } finally {
      if (version === analysisVersion.current) setLoading(false)
    }
  }

  function changeOptions(nextOptions: DownloadOptions) {
    if (activeJob.current) return
    setOptions(nextOptions)
    setProgress(null)
    setStatus('')
    setError('')
  }

  async function download() {
    if (!media || !canDownload(media, options) || activeJob.current) return
    if (!window.api) {
      setError('Abre la aplicación desde Electron para descargar archivos.')
      return
    }
    const jobId = crypto.randomUUID()
    activeJob.current = jobId
    setDownloading(true)
    setProgress(0)
    setStatus('Preparando descarga…')
    setError('')
    try {
      const result = await window.api.download({ analysisId, options, jobId })
      if (activeJob.current !== jobId) return
      setProgress(100)
      setStatus(`${result.files.length} archivo(s) en ${result.directory}`)
    } catch (error) {
      if (activeJob.current !== jobId) return
      setProgress(null)
      setStatus('')
      setError(getErrorMessage(error))
    } finally {
      if (activeJob.current === jobId) {
        activeJob.current = null
        setDownloading(false)
      }
    }
  }

  async function cancelDownload() {
    if (!activeJob.current || !window.api) return
    setStatus('Cancelando…')
    try {
      await window.api.cancelDownload(activeJob.current)
    } catch (error) {
      setError(getErrorMessage(error))
    }
  }

  return {
    url, changeUrl, analyzedUrl, media, loading, options, changeOptions,
    progress, downloading, status, error, analyze, reset, download, cancelDownload
  }
}
