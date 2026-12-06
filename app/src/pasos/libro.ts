import type { GuiaPaso, SeccionGuia } from '../datos/tipos'

/** «p. 25» o «p. 24–25» (D-043: cada instrucción cita su página del libro). */
export function paginas(desde: number | null | undefined, hasta?: number | null): string {
  if (!desde) return ''
  return hasta && hasta !== desde ? `p. ${desde}–${hasta}` : `p. ${desde}`
}

export const deSeccion = (guia: GuiaPaso[], seccion: SeccionGuia) =>
  guia.filter((g) => g.seccion === seccion).sort((a, b) => a.orden - b.orden)

/** Páginas de los renglones `ordenes` de «Cómo se hace» (p. ej. [1, 3] → «p. 24–25»). */
export function paginasDePasos(guia: GuiaPaso[], ordenes: number[]): string {
  const ps = deSeccion(guia, 'como_se_hace').filter((g) => ordenes.includes(g.orden)).map((g) => g.pagina)
  return ps.length ? paginas(Math.min(...ps), Math.max(...ps)) : ''
}

/** «La herramienta: el FODA personal · p. 25» tal cual el libro. */
export function herramienta(guia: GuiaPaso[], orden = 1): string {
  const h = deSeccion(guia, 'herramienta').find((g) => g.orden === orden)
  return h ? `${h.texto} · ${paginas(h.pagina)}` : ''
}
