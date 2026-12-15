export const IS_DEV = process.env.NODE_ENV === 'development'

export const FRONTEND_URL = IS_DEV
  ? 'http://127.0.0.1:4321'
  : 'app://descargar/'