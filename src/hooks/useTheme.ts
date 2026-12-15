/* eslint-disable @eslint-react/set-state-in-effect */
import { useEffect, useState } from 'preact/hooks'
import { DEFAULT_HUE, SHAPES } from '../constants/theme'
import type { Shape } from '../types/theme'

export function useTheme (hue = DEFAULT_HUE) {
  const [dark, setDark] = useState(false)
  const [shape, setShape] = useState<Shape>('Orbes')
  const [ready, setReady] = useState(false)

  useEffect(() => {
    setDark(document.documentElement.classList.contains('dark'))

    try {
      const savedShape = localStorage.getItem('shape')
      const validShape = SHAPES.find(option => option === savedShape)
      if (validShape) setShape(validShape)
    } catch {
      // Theme selection remains available when storage is blocked.
    }

    setReady(true)
  }, [])

  useEffect(() => {
    if (!ready) return

    document.documentElement.classList.toggle('dark', dark)

    try {
      localStorage.setItem('theme', dark ? 'dark' : 'light')
      localStorage.setItem('shape', shape)
    } catch {
      // The current theme still works without persistence.
    }
  }, [dark, shape, ready])

  useEffect(() => {
    document.documentElement.style.setProperty('--dom-h', String(hue))
  }, [hue])

  return { dark, setDark, shape, setShape }
}
