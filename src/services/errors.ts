export function getErrorMessage (error: unknown): string {
  if (!(error instanceof Error)) return 'Ocurrió un error inesperado.'

  return error.message.replace(/^Error invoking remote method '[^']+': (?:Error: )?/, '')
}

export function getErrorDescription (details: string) {
  if (/the web client only works when logged-in/i.test(details)) {
    return {
      title: 'Este contenido requiere iniciar sesión.',
      description: 'Selecciona un navegador con una sesión iniciada e inténtalo de nuevo.'
    }
  }

  if (/the playlist does not exist/i.test(details)) {
    return {
      title: 'No se pudo acceder a la playlist.',
      description: 'Comprueba el enlace y si tienes permiso para verla.'
    }
  }

  if (/SubprocessError|Stderr:|^ERROR:|\b(?:TypeError|ReferenceError|SyntaxError):/im.test(details)) {
    return {
      title: 'No se pudo completar la operación.',
      description: 'Consulta los detalles técnicos para obtener más información.'
    }
  }

  return {
    title: details,
    description: ''
  }
}
