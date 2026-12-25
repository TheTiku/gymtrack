import { readableOn, textOn } from './color'

export type ThemePreference = 'dark' | 'light' | 'system'

const systemLight = () => window.matchMedia('(prefers-color-scheme: light)')
/** Superficie más exigente de cada tema para calcular el contraste del acento. */
const REFERENCE = { dark: '#202024', light: '#e3e3df' }
const BACKGROUND = { dark: '#0a0a0b', light: '#f4f4f2' }

/** Aplica tema y acento, y los guarda para el arranque (ver index.html). */
export function applyTheme(preference: ThemePreference, accent: string) {
  const theme = preference === 'system' ? (systemLight().matches ? 'light' : 'dark') : preference
  const vars = {
    '--accent': accent,
    '--on-accent': textOn(accent),
    '--accent-ink': readableOn(accent, REFERENCE[theme]),
    '--accent-bar': readableOn(accent, REFERENCE[theme], 3),
  }
  const root = document.documentElement
  root.dataset.theme = theme
  for (const [name, value] of Object.entries(vars)) root.style.setProperty(name, value)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BACKGROUND[theme])
  localStorage.setItem('gymtrack-theme', JSON.stringify({ theme, vars }))
}

export function onSystemThemeChange(fn: () => void) {
  const query = systemLight()
  query.addEventListener('change', fn)
  return () => query.removeEventListener('change', fn)
}
