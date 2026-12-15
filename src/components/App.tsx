import { useDownloader } from '../hooks/useDownloader'
import { useTheme } from '../hooks/useTheme'
import Backdrop from './Backdrop'
import ThemeControls from './ThemeControls'
import LinkForm from './LinkForm'
import ExampleLinks from './ExampleLinks'
import MediaSkeleton from './MediaSkeleton'
import MediaCard from './MediaCard'
import DownloadPanel from './DownloadPanel'
import ErrorNotice from './ErrorNotice'

export default function App () {
  const downloader = useDownloader()
  const { media, loading } = downloader
  const { dark, setDark, shape, setShape } = useTheme(media?.hue)
  const layout = media ? 'pb-24 pt-20' : 'flex min-h-full flex-col justify-center pb-24'

  return (
    <div class='relative isolate h-dvh overflow-x-hidden overflow-y-auto'>
      <Backdrop shape={shape} />
      <ThemeControls
        dark={dark}
        shape={shape}
        onThemeToggle={() => setDark(!dark)}
        onShapeChange={setShape}
      />
      <main class={`mx-auto w-full max-w-3xl px-4 transition-all duration-700 ${layout}`}>
        <LinkForm
          url={downloader.url}
          loading={loading}
          disabled={downloader.downloading}
          onUrlChange={downloader.changeUrl}
          onAnalyze={downloader.analyze}
          onReset={downloader.reset}
        />
        {!media && !loading && <ExampleLinks onSelect={downloader.changeUrl} />}
        {loading && <MediaSkeleton />}
        {downloader.error && (
          <ErrorNotice key={downloader.error} error={downloader.error} />
        )}
        {media && (
          <div class='mt-6 space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500'>
            <MediaCard media={media} />
            <DownloadPanel
              media={media}
              url={downloader.analyzedUrl}
              options={downloader.options}
              progress={downloader.progress}
              downloading={downloader.downloading}
              status={downloader.status}
              downloadContext={downloader.downloadContext}
              onCancel={downloader.cancelDownload}
              onChange={downloader.changeOptions}
              onDownload={downloader.download}
            />
          </div>
        )}
      </main>
    </div>
  )
}
