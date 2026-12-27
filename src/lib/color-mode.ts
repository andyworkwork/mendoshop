/** Tema claro de 7 a 20 h y oscuro el resto, según el reloj de quien visita. */
const DAY_STARTS_AT = 7
const NIGHT_STARTS_AT = 20

/**
 * Corre en línea antes del primer pintado, para que de noche no haya un destello blanco.
 * Si alguien cambia el tema a mano, se respeta hasta el próximo cambio de horario.
 * No consulta la hora en forma periódica: deja un único temporizador para el próximo cambio.
 */
export const COLOR_MODE_SCRIPT = `(() => {
  const KEY = 'mendoshop-color-mode-manual'
  const root = document.documentElement
  let manual = null
  let timer

  const nextChange = () => {
    const date = new Date()
    const hour = date.getHours()
    date.setHours(hour < ${DAY_STARTS_AT} ? ${DAY_STARTS_AT} : hour < ${NIGHT_STARTS_AT} ? ${NIGHT_STARTS_AT} : ${24 + DAY_STARTS_AT}, 0, 0, 0)
    return date.getTime()
  }

  const apply = () => {
    try {
      manual = JSON.parse(localStorage.getItem(KEY)) || manual
    } catch {}
    const hour = new Date().getHours()
    const automatic = hour >= ${DAY_STARTS_AT} && hour < ${NIGHT_STARTS_AT} ? 'light' : 'dark'
    const theme = manual && manual.until > Date.now() ? manual.theme : automatic
    root.dataset.theme = theme === 'dark' ? 'dark' : 'light'
    clearTimeout(timer)
    timer = setTimeout(apply, nextChange() - Date.now() + 500)
  }

  apply()

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) apply()
  })

  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element) || !event.target.closest('.theme-toggle')) return
    manual = { theme: root.dataset.theme === 'dark' ? 'light' : 'dark', until: nextChange() }
    try {
      localStorage.setItem(KEY, JSON.stringify(manual))
    } catch {}
    apply()
  })
})()`
