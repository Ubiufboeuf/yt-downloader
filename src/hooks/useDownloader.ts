import { useEffect, useRef, useState } from 'preact/hooks'
import { DEFAULT_DOWNLOAD_OPTIONS } from '../constants/download'
import { analyzeDemo } from '../services/demo'
import { canDownload } from '../services/download'
import type { Media } from '../types/media'
import type { DownloadOptions } from '../types/download'

export function useDownloader() {
  const [url, setUrl] = useState('')
  const [analyzedUrl, setAnalyzedUrl] = useState('')
  const [media, setMedia] = useState<Media | null>(null)
  const [loading, setLoading] = useState(false)
  const [options, setOptions] = useState<DownloadOptions>(DEFAULT_DOWNLOAD_OPTIONS)
  const [progress, setProgress] = useState<number | null>(null)
  const analysisTimerRef = useRef<number | null>(null)
  const downloadTimerRef = useRef<number | null>(null)

  function cancelAnalysis() {
    if (analysisTimerRef.current === null) return
    window.clearTimeout(analysisTimerRef.current)
    analysisTimerRef.current = null
  }

  function cancelDownload() {
    if (downloadTimerRef.current === null) return
    window.clearInterval(downloadTimerRef.current)
    downloadTimerRef.current = null
  }

  useEffect(() => {
    return () => {
      cancelAnalysis()
      cancelDownload()
    }
  }, [])

  function clearResult() {
    cancelAnalysis()
    cancelDownload()
    setAnalyzedUrl('')
    setLoading(false)
    setMedia(null)
    setProgress(null)
  }

  function changeUrl(nextUrl: string) {
    clearResult()
    setUrl(nextUrl)
  }

  function reset() {
    changeUrl('')
  }

  function analyze() {
    const target = url.trim()
    if (!target || loading) return

    clearResult()
    setLoading(true)

    // Demo only. Replace this timer with a real metadata request when a backend exists.
    analysisTimerRef.current = window.setTimeout(() => {
      const result = analyzeDemo(target)
      analysisTimerRef.current = null
      setMedia(result)
      setAnalyzedUrl(target)
      setOptions(previous => ({
        ...previous,
        scope: result.kind === 'mix' ? 'range' : 'all',
        pick: 1,
        range: [1, Math.min(10, result.count ?? 10)]
      }))
      setLoading(false)
    }, 900)
  }

  function download() {
    if (!media || !canDownload(media, options) || downloadTimerRef.current !== null) return

    // Demo only. No files are downloaded.
    let simulatedProgress = 0
    setProgress(simulatedProgress)

    downloadTimerRef.current = window.setInterval(() => {
      simulatedProgress = Math.min(100, simulatedProgress + 2 + Math.random() * 6)
      setProgress(simulatedProgress)

      if (simulatedProgress === 100) cancelDownload()
    }, 160)
  }

  return {
    url, changeUrl, analyzedUrl, media, loading, options, setOptions,
    progress, analyze, reset, download
  }
}
