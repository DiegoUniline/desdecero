const patronCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const MIN_CONTRASENA = 8

export function errorCorreo(correo: string): string | undefined {
  if (!correo.trim()) return 'Escribe tu correo.'
  if (!patronCorreo.test(correo.trim())) return 'Ese correo no parece válido.'
}

export function errorContrasena(contrasena: string): string | undefined {
  if (contrasena.length < MIN_CONTRASENA) return `Usa al menos ${MIN_CONTRASENA} caracteres.`
}
