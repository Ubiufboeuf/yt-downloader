# Descargar

SPA de demostración migrada desde el prototipo de Lovable a Astro, Preact, TypeScript y Tailwind CSS 4. La interfaz mantiene los colores OKLCH, los cuatro fondos, las animaciones, los controles, las miniaturas generadas y las tipografías originales.

## Desarrollo

Con Node.js 22.16 o posterior:

```bash
bun install
bun run dev
```

También se puede utilizar npm:

```bash
npm install
npm run dev
```

## Verificaciones

```bash
bun run check
bun run build
bun run test
```

Los tests utilizan el ejecutor de pruebas de Node y no dependen de librerías adicionales. `bun run test` ejecuta Node para correrlos.

## Estructura

```text
src/
  pages/          Entrada de Astro
  layouts/        Documento HTML, fuentes y estilos globales
  components/     Componentes Preact de la pantalla y controles reutilizables
  hooks/          Estado de la pantalla, temporizadores y tema
  constants/      Opciones, valores iniciales y datos de ejemplo
  types/          Tipos de dominio y propiedades de componentes
  services/       Análisis simulado, validaciones y comando de ejemplo
  styles/         Tema, animaciones y configuración de Tailwind
tests/           Pruebas de los servicios
```

`App.tsx` compone la pantalla. `useDownloader.ts` gestiona el estado del análisis y la descarga; `useTheme.ts` conserva el tema y el fondo. `MediaSelection`, `FormatOptions` y `SubtitleOptions` implementan los controles de descarga. No se usa un router cliente, Zustand ni una librería de clases condicionales porque la pantalla no los necesita.

## Alcance

El análisis de enlaces y la descarga siguen siendo simulaciones, como en el código original. No se ejecuta yt-dlp ni se consulta una API real. El comando equivalente es una vista previa para una shell POSIX, no un comando ejecutado por la aplicación. Seleccionar varias resoluciones conserva la política del prototipo: el comando usa la mayor como límite, no realiza una descarga por cada resolución. La integración de Electron y paquetes multimedia reales queda fuera de esta migración.

Se eliminaron los componentes de catálogo shadcn/Radix que no se importaban desde la aplicación, junto con el router, el servidor, la infraestructura de errores de Lovable y el lockfile anterior. Se conservaron los componentes efectivamente usados en la pantalla y se dividieron las secciones que estaban incrustadas en el archivo de ruta.

## Correcciones respecto al prototipo

- Limpiar o modificar el enlace cancela los temporizadores pendientes y evita mostrar resultados de una URL anterior.
- Cambiar a solo audio desactiva la opción incompatible de subtítulos incrustados.
- Se validan rangos enteros y la selección de mixes.
- El comando de ejemplo usa códigos de idioma explícitos, parámetros de calidad de audio y un selector sin audio adecuado, además de proteger las comillas del enlace.
- Se valida la preferencia de fondo guardada y se conserva el tema incluso si el almacenamiento está bloqueado.
- Se agregaron estados accesibles a controles y soporte de movimiento reducido.

## Estado de verificación

12 pruebas de servicios superadas con Node.js 22.16 y comprobación TypeScript estricta de los servicios sin errores. Se verificó también la sintaxis de los archivos TS/TSX. No se pudo instalar las dependencias ni ejecutar `astro check`, `astro build` o una prueba visual en este entorno porque el registro npm no era accesible. El lockfile se generará durante la primera instalación. Las fuentes originales se cargan desde Google Fonts (requieren conexión para usar las fuentes exactas).

Pruebas manuales sugeridas: tema claro/oscuro y los cuatro fondos, persistencia al recargar, ejemplos de vídeo/playlist/mix/Vimeo, edición del enlace mientras analiza, rangos inválidos, opciones de resolución y audio, subtítulos, comando y progreso de descarga.
