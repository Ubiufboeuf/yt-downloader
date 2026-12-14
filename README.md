# Descargar

Aplicación de escritorio para descargar medios con Electron, Astro, Preact, TypeScript, Tailwind y `@yt-dlx/kit`. Conserva el diseño del prototipo, pero el análisis y las descargas se realizan desde el proceso principal de Electron, sin simulaciones en el frontend.

## Desarrollo

Requisitos: Bun, Node.js 22.16 o posterior, `yt-dlp` y `ffmpeg` disponibles en el PATH de Electron. FFmpeg es necesario para combinar streams, convertir audio y procesar subtítulos. En Arch, si todavía no los tienes:

```bash
sudo pacman -S yt-dlp ffmpeg
```

```bash
bun install
bun dev
```

`bun dev` arranca Astro y compila Electron en paralelo. Reinicia el proceso cuando cambies `electron/` o `shared/`; el HMR de Astro solo actualiza el frontend. El modo de distribución sin servidor Astro aún no está configurado (se conserva el modo de desarrollo existente).

## Código

```text
electron/
  main.ts               Ventana y ciclo de vida de Electron
  preload.ts            API IPC expuesta al renderer
  services/
    ipc.ts              Handlers, sesiones y cancelación
    analyze.ts          Análisis mediante yt-dlx
    metadata.ts         Normalización de la respuesta de yt-dlp
    download.ts         Ejecución y comprobación de los archivos
    progress.ts         Lectura de eventos de progreso
  types/                Tipos internos del backend
shared/
  ipc.ts                Canales, contratos y tipos IPC
src/
  components/           Componentes de la pantalla original
  hooks/                Estado de descarga y tema
  services/download.ts  Validación y argumentos compartidos con Electron
  constants/            Opciones y enlaces de ejemplo
  types/                Tipos de la interfaz
  styles/               Tema original
tests/                  Pruebas unitarias y fixtures
```

## Comportamiento

- Metadatos reales, títulos, duración, canal, vistas y fechas cuando el extractor los proporciona. Miniaturas reales con fondo degradado de respaldo.
- Vídeos individuales, playlists, canales de YouTube (pestaña Videos) y vista previa de hasta 25 elementos de un mix. La selección completa, por rango o individual genera argumentos de yt-dlp. No se permite descargar un mix completo ni seleccionar posiciones fuera de la vista previa.
- Vídeo con audio, vídeo sin audio, audio convertido a opus, m4a, mp3 o flac. Se conserva la política original de resoluciones: la mayor marcada actúa como límite; no se generan varias versiones.
- Subtítulos aparte o incrustados, según los idiomas seleccionados y la disponibilidad en el sitio. No se garantiza que todos los idiomas existan.
- Progreso aproximado a partir de la salida real de yt-dlp, cancelación con AbortSignal y errores visibles. El 100 % se alcanza al terminar el proceso y confirmar los archivos, no al terminar un stream intermedio.
- Salida en la carpeta de descargas del sistema, sin sobrescribir archivos existentes. El comando de la interfaz representa las opciones de descarga, no incluye las banderas internas de progreso ni la ruta de destino.
- El backend valida el origen de IPC, los enlaces y opciones. No expone ejecución arbitraria de comandos ni Node al renderer. Las descargas se ejecutan con arrays de argumentos, sin shell.

## Integración con yt-dlx y pendientes

Se mantiene `@yt-dlx/kit` 1.1.3 y el lockfile original. Para metadatos individuales se usa `YtDlpDownloader.getInfo(url, { keepItPure: true, signal })`. Para playlists y descarga se utiliza `asyncSubprocess` del mismo paquete: el adaptador de descarga disponible no expone todas las banderas necesarias. Las llamadas están aisladas en `electron/services/analyze.ts` y `download.ts` para migrarlas al adaptador cuando incorpore estas opciones.

Los comentarios TODO del backend indican cómo ampliar el soporte. En particular:

- Exponer las banderas de playlists, subtítulos, audio y progreso en la API de yt-dlx.
- Extraer una paleta real de la miniatura; actualmente se utiliza un tono estable a partir del ID.
- Resolver listas anidadas y ampliar la vista previa de mixes bajo demanda. La selección por posición se resuelve otra vez al descargar, por lo que un mix o playlist que cambie puede entregar otros elementos; conviene conservar el snapshot de URLs.
- Confirmar los subtítulos solicitados individualmente; yt-dlp puede completar el archivo principal aunque un idioma no exista.
- Cancelar el árbol completo de procesos de conversión si FFmpeg sigue vivo tras cancelar yt-dlp (el AbortSignal actual cancela el proceso gestionado por Kit).
- Empaquetado, instalación y gestión de binarios en otras plataformas.

No hay sustitución silenciosa por datos ficticios: cuando Electron no está disponible se muestra un error. Las antiguas simulaciones se conservan exclusivamente como fixtures de pruebas.

## Verificaciones

```bash
bun run test
bun run check
bun run check:electron
bun run build
bun run build:electron
```

En el entorno de edición se ejecutaron las pruebas de Node y la comprobación estricta de los módulos independientes. No se pudo acceder al registro npm para instalar Electron, Astro o Kit, ni ejecutar yt-dlp (no está instalado aquí). Por ello la integración real y el aspecto visual deben probarse localmente. La API de yt-dlx se contrastó con el código previamente compartido del adaptador de la versión 0.4.5, no con una instalación ejecutable de Kit 1.1.3.

Pruebas manuales: analizar un vídeo permitido, una playlist pequeña, un mix y un enlace de Vimeo; comprobar miniaturas; descargar un vídeo con audio, uno sin audio y un MP3; probar subtítulos, rango, cancelación, una URL inválida, error por falta de yt-dlp y un archivo existente. Revisar que el archivo aparezca en Descargas y que el estado no indique éxito si falla la descarga.
