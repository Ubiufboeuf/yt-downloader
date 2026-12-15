import { useEffect, useRef, useState } from 'preact/hooks'
import { DEFAULT_DOWNLOAD_OPTIONS } from '../constants/download'
import { canDownload } from '../services/download'
import type { Media } from '../types/media'
import type { DownloadOptions } from '../types/download'
import { getErrorMessage } from '../services/errors'
import type { DownloadContext } from '../../shared/yt-dlp'

export function useDownloader () {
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
  const analysisVersionRef = useRef(0)
  const activeJobRef = useRef<string | null>(null)
  const [downloadContext, setDownloadContext] = useState<DownloadContext>()

  useEffect(() => {
    const unsubscribe = window.api?.onDownloadProgress(update => {
      if (update.jobId !== activeJobRef.current) return
      setProgress(previous => Math.max(previous ?? 0, update.percent))
      setStatus(update.message)
    })
    return () => {
      // eslint-disable-next-line @eslint-react/exhaustive-deps -- Invalida el análisis vigente al desmontar el componente
      analysisVersionRef.current++
      unsubscribe?.()
      if (activeJobRef.current) {
        void window.api?.cancelDownload(activeJobRef.current).catch(() => {})
        activeJobRef.current = null
      }
    }
  }, [])

  function clearResult () {
    analysisVersionRef.current++
    setAnalyzedUrl('')
    setAnalysisId('')
    setLoading(false)
    setMedia(null)
    setProgress(null)
    setError('')
    setStatus('')
    setDownloadContext(undefined)
  }

  function changeUrl (nextUrl: string) {
    if (activeJobRef.current) return
    clearResult()
    setUrl(nextUrl)
  }

  function reset () {
    changeUrl('')
  }

  async function analyze () {
    const target = url.trim()
    if (!target || loading || activeJobRef.current) return
    clearResult()
    const version = analysisVersionRef.current
    setLoading(true)
    try {
      if (!window.api) throw new Error('Abre la aplicación desde Electron para analizar enlaces.')
      const result = await window.api.analyze(target)
      if (version !== analysisVersionRef.current) return
      setMedia(result.media)
      setDownloadContext(result.downloadContext)
      setAnalysisId(result.id)
      setAnalyzedUrl(result.url)
      setOptions(previous => ({
        ...previous,
        scope: result.media.kind === 'mix' ? 'range' : 'all',
        pick: Math.max(1, result.media.items.findIndex(item => !!item.url) + 1),
        range: [1, Math.max(1, Math.min(10, result.media.items.length))]
      }))
    } catch (error) {
      if (version === analysisVersionRef.current) setError(getErrorMessage(error))
    } finally {
      if (version === analysisVersionRef.current) setLoading(false)
    }
  }

  function changeOptions (nextOptions: DownloadOptions) {
    if (activeJobRef.current) return
    setOptions(nextOptions)
    setProgress(null)
    setStatus('')
    setError('')
  }

  async function download () {
    if (!media || !canDownload(media, options) || activeJobRef.current) return
    if (!window.api) {
      setError('Abre la aplicación desde Electron para descargar archivos.')
      return
    }
    const jobId = crypto.randomUUID()
    activeJobRef.current = jobId
    setDownloading(true)
    setProgress(0)
    setStatus('Preparando descarga…')
    setError('')
    try {
      const result = await window.api.download({ analysisId, options, jobId })
      if (activeJobRef.current !== jobId) return
      setProgress(100)
      setStatus(`${result.files.length} archivo(s) en ${result.directory}`)
    } catch (error) {
      if (activeJobRef.current !== jobId) return
      setProgress(null)
      setStatus('')
      setError(getErrorMessage(error))
    } finally {
      if (activeJobRef.current === jobId) {
        activeJobRef.current = null
        setDownloading(false)
      }
    }
  }

  async function cancelDownload () {
    if (!activeJobRef.current || !window.api) return
    setStatus('Cancelando…')
    try {
      await window.api.cancelDownload(activeJobRef.current)
    } catch (error) {
      setError(getErrorMessage(error))
    }
  }

  return {
    url, changeUrl, analyzedUrl, media, loading, options, downloadContext, changeOptions,
    progress, downloading, status, error, analyze, reset, download, cancelDownload
  }
}
