export function ThemeToggle() {
  return (
    <button type="button" aria-label="Cambiar tema claro u oscuro" title="Cambiar tema" className="theme-toggle app-nav__link">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="h-5 w-5 shrink-0">
        <g className="theme-toggle__sun"><circle cx="12" cy="12" r="4" /><path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4m0-12.8L17 7M7 17l-1.4 1.4" /></g>
        <path className="theme-toggle__moon" d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
      </svg>
      <span className="app-nav__label">Cambiar tema</span>
    </button>
  )
}
