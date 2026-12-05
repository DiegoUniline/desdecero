/** Traduce errores de Supabase Auth a mensajes humanos en español con qué hacer. */
interface ErrorConCodigo {
  code?: string
  status?: number
  message?: string
  name?: string
}

const porCodigo: Record<string, string> = {
  invalid_credentials: 'Correo o contraseña incorrectos.',
  email_not_confirmed: 'Confirma tu correo: abre el enlace que te enviamos. ¿No llegó? Pide otro.',
  user_already_exists: 'Ya existe una cuenta con este correo. Entra o recupera tu contraseña.',
  email_exists: 'Ya existe una cuenta con este correo. Entra o recupera tu contraseña.',
  weak_password: 'La contraseña es muy débil. Usa al menos 8 caracteres, mezclando letras y números.',
  same_password: 'La nueva contraseña debe ser distinta de la anterior.',
  over_email_send_rate_limit: 'Se enviaron demasiados correos. Espera unos minutos y vuelve a intentar.',
  over_request_rate_limit: 'Demasiados intentos. Espera un momento y vuelve a intentar.',
  email_address_invalid: 'Ese correo no es válido. Revisa que esté bien escrito.',
  email_address_not_authorized: 'Por ahora no podemos enviar correos a esa dirección. Avisa al administrador.',
  signup_disabled: 'El registro está cerrado por ahora.',
  validation_failed: 'Revisa los datos: falta algo o no tiene el formato correcto.',
  otp_expired: 'El enlace ya venció o ya se usó. Pide uno nuevo.',
  flow_state_expired: 'El enlace ya venció. Pide uno nuevo.',
  session_not_found: 'Tu sesión terminó. Vuelve a entrar.',
}

export const SIN_CONEXION = 'No hay conexión. Revisa tu internet y vuelve a intentar.'

export function mensajeDeError(error: unknown): string {
  if (!error) return ''
  const e = error as ErrorConCodigo
  if (e.code && porCodigo[e.code]) return porCodigo[e.code]
  if (e.name === 'AuthRetryableFetchError' || e.message === 'Failed to fetch' || e.status === 0) return SIN_CONEXION
  if (e.status === 429) return porCodigo.over_request_rate_limit
  return 'Algo salió mal. Vuelve a intentar en un momento.'
}
