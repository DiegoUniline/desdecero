const CLAVE = 'desdecero.ultimoProyecto'

/** Recuerda en este navegador el último proyecto abierto (solo para volver a él). */
export function recordarProyecto(id: string) {
  window.localStorage.setItem(CLAVE, id)
}

export function leerUltimoProyecto(): string | null {
  return window.localStorage.getItem(CLAVE)
}
