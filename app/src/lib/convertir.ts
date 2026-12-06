export type TipoControl = 'texto' | 'area' | 'entero' | 'dinero' | 'opciones' | 'casilla' | 'fecha'
export type ValorControl = string | number | boolean | null

/** Convierte lo escrito en el valor que se guarda en la BD (vacío = null). */
export function convertir(tipo: TipoControl, texto: string): ValorControl {
  if (tipo === 'entero') {
    const t = texto.trim()
    if (!t) return null
    const n = Number.parseInt(t, 10)
    return Number.isNaN(n) ? null : n
  }
  if (tipo === 'dinero') {
    const t = texto.replace(/[$,\s]/g, '')
    if (!t) return null
    const n = Number(t)
    return Number.isFinite(n) ? Math.round(n * 100) / 100 : null
  }
  if (tipo === 'opciones' || tipo === 'fecha') return texto || null
  return texto.trim() ? texto : null
}

