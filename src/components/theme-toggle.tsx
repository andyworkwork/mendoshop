export function ThemeToggle() {
  return (
    <button
      type="button"
      aria-label="Cambiar tema claro u oscuro"
      title="Cambiar tema claro u oscuro"
      className="caps-nav-btn caps-nav-btn--ghost-glass theme-toggle"
    >
      <span className="theme-toggle__sun" aria-hidden="true">☀️</span>
      <span className="theme-toggle__moon" aria-hidden="true">🌙</span>
    </button>
  )
}
