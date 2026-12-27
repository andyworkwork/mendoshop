export const OFFLINE_MESSAGE = 'No pudimos conectarnos. Revisá tu conexión a internet y probá de nuevo.'

const BY_CODE: Record<string, string> = {
  invalid_credentials: 'El usuario o la contraseña no coinciden.',
  email_not_confirmed: 'Todavía no confirmaste tu correo. Buscá el enlace que te enviamos.',
  user_already_exists: 'Ese email ya tiene cuenta. Entrá o recuperá tu contraseña.',
  email_exists: 'Ese email ya tiene cuenta. Entrá o recuperá tu contraseña.',
  email_address_invalid: 'Ingresá un correo válido.',
  weak_password: 'La contraseña es muy débil. Usá al menos 6 caracteres y combiná letras y números.',
  same_password: 'La contraseña nueva tiene que ser distinta de la actual.',
  over_email_send_rate_limit: 'Ya enviamos varios correos. Esperá unos minutos y probá de nuevo.',
  over_request_rate_limit: 'Hubo demasiados intentos. Esperá unos minutos y probá de nuevo.',
  signup_disabled: 'El registro está pausado en este momento.',
  user_banned: 'Esta cuenta está suspendida. Escribinos por WhatsApp.',
  session_expired: 'Tu sesión venció. Volvé a entrar.',
  session_not_found: 'Tu sesión venció. Volvé a entrar.',
  PGRST301: 'Tu sesión venció. Volvé a entrar.',
  '42501': 'No tenés permiso para hacer este cambio. Volvé a entrar y probá de nuevo.',
}

const NETWORK = /failed to fetch|networkerror|load failed|fetch failed|network request failed/i

/** Traduce un error técnico a un mensaje entendible; el detalle queda en la consola. */
export function friendlyError(error: unknown, fallback: string): string {
  console.error(error)
  const e = (error && typeof error === 'object' ? error : {}) as { code?: unknown; message?: unknown }
  if (typeof e.message === 'string' && NETWORK.test(e.message)) return OFFLINE_MESSAGE
  return (typeof e.code === 'string' && BY_CODE[e.code]) || fallback
}
