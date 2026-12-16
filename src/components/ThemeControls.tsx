import { Moon, Sun } from 'lucide-preact'
import { SHAPES } from '../constants/theme'
import type { ThemeControlsProps } from '../types/components'
import BrowserSessionSettings from './BrowserSessionSettings'

export default function ThemeControls ({ dark, shape, onThemeToggle, onShapeChange }: ThemeControlsProps) {
  return (
    <div class='z-10 flex shrink-0 items-center justify-end gap-2 px-4 pt-4'>
      <div class='hidden items-center gap-0.5 rounded-full border bg-card p-1 backdrop-blur-xl sm:flex'>
        {SHAPES.map(option => {
          const color = shape === option
            ? 'bg-foreground text-background'
            : 'text-muted-foreground hover:text-foreground'

          return (
            <button
              key={option}
              type='button'
              aria-pressed={shape === option}
              onClick={() => onShapeChange(option)}
              class={`rounded-full px-3 py-1 text-xs font-semibold transition ${color}`}
            >
              {option}
            </button>
          )
        })}
      </div>
      <button
        type='button'
        onClick={onThemeToggle}
        aria-label={dark ? 'Tema claro' : 'Tema oscuro'}
        class='grid size-9 place-items-center rounded-full border bg-card backdrop-blur-xl transition hover:scale-105'
      >
        {dark ? <Sun class='size-4' /> : <Moon class='size-4' />}
      </button>

      <BrowserSessionSettings />
    </div>
  )
}
