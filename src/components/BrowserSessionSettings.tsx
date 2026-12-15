import { useRef, useState } from 'preact/hooks'
import { Settings } from 'lucide-preact'
import { BROWSERS } from '../../shared/browser-session'
import { BROWSER_LABELS } from '../constants/browser-session'
import type { Browser, BrowserSession } from '../../shared/browser-session'

export default function BrowserSessionSettings () {
  const dialogRef = useRef<HTMLDialogElement>(null)

  const [session, setSession] = useState<BrowserSession>({ mode: 'none' })
  const [defaultBrowser, setDefaultBrowser] = useState<Browser | null>(null)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function open () {
    setError('')
    setLoading(true)
    dialogRef.current?.showModal()

    try {
      const [savedSession, browser] = await Promise.all([
        window.api!.getBrowserSession(),
        window.api!.getDefaultBrowser()
      ])

      setSession(savedSession)
      setDefaultBrowser(browser)
    } catch {
      setError('No se pudo cargar la configuración.')
    } finally {
      setLoading(false)
    }
  }

  function changeMode (mode: BrowserSession['mode']) {
    if (mode === 'custom') {
      setSession({
        mode: 'custom',
        browser: defaultBrowser ?? 'brave'
      })
    } else {
      setSession({ mode })
    }
  }

  async function save () {
    setError('')
    setSaving(true)

    try {
      const savedSession = await window.api!.saveBrowserSession(session)

      setSession(savedSession)
      dialogRef.current?.close()
    } catch {
      setError('No se pudo guardar la configuración.')
    } finally {
      setSaving(false)
    }
  }

  const busy = loading || saving
  const invalidDefault = session.mode === 'default' && !defaultBrowser

  return (
    <>
      <button
        type='button'
        aria-label='Configuración de sesión'
        title='Configuración de sesión'
        onClick={open}
        class='grid size-9 place-items-center rounded-full border bg-card backdrop-blur-xl transition hover:scale-105'
      >
        <Settings class='size-4' />
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby='session-title'
        onCancel={event => {
          if (busy) event.preventDefault()
        }}
        class='m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl border bg-popover p-6 text-foreground shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm'
      >
        <h2 id='session-title' class='text-lg font-semibold'>
          Sesión del navegador
        </h2>

        <p class='mt-2 text-sm text-muted-foreground'>
          Utiliza tu sesión iniciada para acceder a contenido que requiere autenticación.
        </p>

        {loading ? (
          <p class='py-8 text-sm text-muted-foreground'>
            Cargando configuración...
          </p>
        ) : (
          <fieldset disabled={saving} class='mt-5 space-y-4'>
            <label class='flex flex-col gap-2 text-sm'>
              Autenticación

              <select
                value={session.mode}
                onChange={event => {
                  const mode = event.currentTarget.value

                  if (mode === 'none' || mode === 'default' || mode === 'custom') {
                    changeMode(mode)
                  }
                }}
                class='w-full rounded-xl border bg-background p-3'
              >
                <option value='none'>Sin autenticación</option>

                <option value='default'>
                  Navegador predeterminado
                </option>

                <option value='custom'>
                  Seleccionar navegador
                </option>
              </select>
            </label>

            {session.mode === 'default' && (
              <p class='text-sm text-muted-foreground'>
                {defaultBrowser
                  ? `Navegador detectado: ${BROWSER_LABELS[defaultBrowser]}`
                  : 'No se pudo identificar un navegador compatible.'}
              </p>
            )}

            {session.mode === 'custom' && (
              <>
                <label class='flex flex-col gap-2 text-sm'>
                  Navegador

                  <select
                    value={session.browser}
                    onChange={event => {
                      const browser = BROWSERS.find(
                        browser => browser === event.currentTarget.value
                      )

                      if (browser) {
                        setSession({ mode: 'custom', browser })
                      }
                    }}
                    class='w-full rounded-xl border bg-background p-3'
                  >
                    {BROWSERS.map(browser => (
                      <option key={browser} value={browser}>
                        {BROWSER_LABELS[browser]}
                      </option>
                    ))}
                  </select>
                </label>

                <label class='flex flex-col gap-2 text-sm'>
                  Perfil (opcional)

                  <input
                    value={session.profile ?? ''}
                    placeholder='Predeterminado'
                    maxLength={100}
                    onInput={event => {
                      setSession({
                        ...session,
                        profile: event.currentTarget.value || undefined
                      })
                    }}
                    class='w-full rounded-xl border bg-background p-3'
                  />
                </label>
              </>
            )}
          </fieldset>
        )}

        <p class='mt-4 text-xs text-muted-foreground'>
          Solo se guardan tus preferencias, no las cookies.
        </p>

        {error && (
          <p role='alert' class='mt-3 text-sm text-destructive'>
            {error}
          </p>
        )}

        <div class='mt-6 flex justify-end gap-2'>
          <button
            type='button'
            disabled={busy}
            onClick={() => dialogRef.current?.close()}
            class='rounded-full border px-4 py-2 text-sm enabled:hover:bg-accent disabled:opacity-40'
          >
            Cancelar
          </button>

          <button
            type='button'
            disabled={busy || invalidDefault}
            onClick={save}
            class='rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground enabled:hover:brightness-110 disabled:opacity-40'
          >
            {saving ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </dialog>
    </>
  )
}
