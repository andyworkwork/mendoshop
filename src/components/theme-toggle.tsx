'use client'

import { useEffect, useState } from 'react'

const STORAGE_KEY = 'mendoshop-color-mode'

export function ThemeToggle() {
  const [light, setLight] = useState(false)

  useEffect(() => {
    setLight(document.documentElement.dataset.theme === 'light')
  }, [])

  function toggleTheme() {
    const nextLight = document.documentElement.dataset.theme !== 'light'
    document.documentElement.dataset.theme = nextLight ? 'light' : 'dark'
    localStorage.setItem(STORAGE_KEY, nextLight ? 'light' : 'dark')
    setLight(nextLight)
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={light ? 'Activar modo oscuro' : 'Activar modo claro'}
      aria-pressed={light}
      className="caps-nav-btn caps-nav-btn--ghost-glass theme-toggle"
    >
      <span aria-hidden="true">{light ? '🌙' : '☀️'}</span>
    </button>
  )
}
