# Descargar

Aplicación de escritorio para descargar vídeo, audio y subtítulos mediante yt-dlp y FFmpeg. Desarrollada con Electron, Astro, Preact, TypeScript, Tailwind y `@yt-dlx/kit`.

Versión en desarrollo: **0.1.0**. La primera distribución está prevista para Arch Linux mediante AUR; todavía no se ha publicado.

## Requisitos

- Bun para instalar dependencias, desarrollar y compilar.
- Node.js 22.16 o posterior (también utilizado como runtime JavaScript de yt-dlp).
- yt-dlp y FFmpeg en el PATH; soporte EJS de yt-dlp para YouTube.
- `xdg-utils` en Linux para detectar el navegador predeterminado.

En Arch Linux, instalar las herramientas multimedia y de integración del sistema:

```bash
sudo pacman -S yt-dlp ffmpeg nodejs xdg-utils
```

Electron y las dependencias de JavaScript se instalan con Bun para desarrollar. El paquete de distribución deberá declarar sus dependencias de ejecución, incluida la compatibilidad del módulo nativo `sharp`.

## Desarrollo

```bash
bun install
bun dev
```

Astro sirve el frontend local y Electron se compila y arranca con `DESCARGAR_DEV=1`. El HMR actualiza el frontend; reiniciar el proceso cuando cambien `electron/` o `shared/`.

## Producción local

```bash
bun run build
bun start
```

La compilación genera `dist/` (frontend estático) y `dist-electron/` (proceso principal y preload). La aplicación carga `app://descargar/` sin servidor HTTP y no depende de fuentes remotas para mostrar la interfaz. El arranque local de producción no equivale a una instalación empaquetada.

## Funcionalidad

- Análisis de vídeos individuales, playlists, canales de YouTube y vista previa de mixes (hasta 25 elementos).
- Selección completa, por rango o individual, conservando las URLs analizadas. Los elementos conocidos como no disponibles se excluyen de la selección y las URLs repetidas se deduplican.
- Recuperación automática de enlaces de YouTube con vídeo y playlist que devuelven un vídeo individual o fallan: un único reintento sin el parámetro `v`. No se reintentan mixes ni análisis cancelados.
- Descarga de vídeo con o sin audio, audio en opus, m4a, mp3 o flac y subtítulos separados o incrustados según disponibilidad.
- Las resoluciones seleccionadas actúan como límite máximo (de 360p a 2160p en las opciones actuales); no generan varias versiones del mismo vídeo.
- Autenticación opcional mediante el navegador predeterminado o selección manual de navegador y perfil. yt-dlp lee las cookies; la aplicación guarda la configuración, no una copia de las cookies.
- Miniaturas y paletas reales cuando están disponibles, temas visuales y fuentes locales.
- Descarga en la carpeta del sistema, sin sobrescribir archivos. Progreso aproximado, cancelación y comprobación de archivos antes de indicar éxito.
- Comando equivalente copiable con las opciones, sesión, URLs, destino y plantilla de nombres. En POSIX, el comando usa `"$HOME"` para rutas dentro del directorio personal; el proceso interno conserva la ruta absoluta. No muestra las banderas internas de seguimiento de progreso.
- Mensajes de error en español y detalles técnicos desplegables y copiables.

## Código

```text
electron/
  main.ts                 Ventana y ciclo de vida de Electron
  preload.ts              API IPC aislada
  services/
    ipc.ts                Handlers, sesiones y cancelación
    analyze.ts            Análisis mediante yt-dlx
    playlist-fallback.ts  Recuperación de enlaces de playlists
    metadata.ts           Normalización de metadatos
    download.ts           Descarga y comprobación de archivos
    progress.ts           Lectura de eventos de progreso
    browser-session.ts    Configuración de autenticación
    thumbnail-colors.ts   Extracción de colores de miniaturas
    palette.ts            Cálculo de paletas
    protocol.ts           Protocolo local de producción
shared/                   Contratos IPC y configuración compartida
src/
  components/             Interfaz
  hooks/                  Estado de descarga y tema
  services/download.ts    Validación y argumentos de descarga
  constants/              Opciones y enlaces de ejemplo
  types/                  Tipos de la interfaz
  styles/                 Tema visual
tests/                    Pruebas unitarias y fixtures
```

El backend utiliza `@yt-dlx/kit` 1.2.0 (con `@yt-dlx/yt` 0.5.0). Para análisis individuales sin sesión usa `YtDlpDownloader.getInfo`; las colecciones, análisis autenticados y descargas utilizan `asyncSubprocess` hasta que el adaptador cubra todas las opciones necesarias. Las operaciones pasan arrays de argumentos sin shell, ignoran configuraciones externas de yt-dlp y gestionan cancelación del árbol de procesos. IPC valida el origen y la sesión; el renderer no tiene acceso directo a Node.

## Verificaciones

```bash
bunx eslint .
bun run check
bun run check:electron
bun run test
bun run build
bun start
```

Pruebas manuales: analizar vídeo, playlist, enlace recuperable, mix y Vimeo; descargar vídeo con y sin audio, audio, subtítulos y varios elementos; comprobar sesión, progreso, cancelación, errores y archivos existentes. Verificar que el resultado aparece en Descargas y que no se informa de éxito ante fallos.

## Limitaciones y distribución

- Los mixes muestran un máximo de 25 elementos; las colecciones muy grandes pueden alcanzar el límite de argumentos del sistema.
- Los subtítulos solicitados pueden no estar disponibles; falta confirmar cada pista y mejorar los errores parciales y el progreso de múltiples archivos.
- El selector manual de navegador no comprueba instalaciones; la detección automática usa Linux. Algunos sitios o contenidos requieren autenticación. El enlace de ejemplo de Vimeo requiere revisión.
- Las resoluciones inferiores, personalizadas y realmente disponibles son mejoras pendientes, no requisitos automáticos de la primera publicación.
- Falta preparar y validar el paquete AUR, elegir la licencia y completar la identidad e integración de escritorio. No hay instrucciones de instalación desde AUR hasta que exista el paquete.
