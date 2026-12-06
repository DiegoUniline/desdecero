import type { CuadranteFoda, FraseFoda, Habilidad, RelacionPersona } from '../datos/tipos'

/** Meta del libro p. 30: «Tu FODA tiene al menos tres frases concretas en cada cuadrante». */
export const META_FRASES = 3

/** Cuadrantes en el orden de la tabla del libro (p. 25): arriba lo que ayuda, abajo lo que estorba. Textos literales. */
export const CUADRANTES: { cuadrante: CuadranteFoda; titulo: string; ayuda: string }[] = [
  { cuadrante: 'fortaleza', titulo: 'Fortalezas', ayuda: 'habilidades, experiencia, reputación, contactos.' },
  { cuadrante: 'oportunidad', titulo: 'Oportunidades', ayuda: 'cambios en tu entorno que te favorecen.' },
  { cuadrante: 'debilidad', titulo: 'Debilidades', ayuda: 'lo que no sabes hacer o haces mal.' },
  { cuadrante: 'amenaza', titulo: 'Amenazas', ayuda: 'lo que puede frenarte y no controlas.' },
]

/** «Tres reglas para que te sirva» (p. 26), literales. */
export const REGLAS_FODA = [
  'Sé concreto. "Buena comunicación" no sirve. "Explico cosas técnicas a gente que no sabe del tema" sí sirve.',
  'Las debilidades no son defectos morales. Son tareas que alguien más hará, que aprenderás o que tendrás que pagar.',
  'Termina con una conclusión de una línea: "Mi mayor ventaja para emprender es… y lo que más me puede frenar es…".',
]

/** Las tres personas que nombra el libro (p. 25). */
export const PERSONAS: { relacion: RelacionPersona; titulo: string }[] = [
  { relacion: 'trabajo_conmigo', titulo: 'Alguien que trabajó contigo' },
  { relacion: 'familiar', titulo: 'Un familiar' },
  { relacion: 'amigo', titulo: 'Un amigo' },
]

const normal = (s: string) => s.trim().toLowerCase()

export function conteo(frases: FraseFoda[], cuadrante: CuadranteFoda) {
  const n = frases.filter((f) => f.cuadrante === cuadrante).length
  return { n, completo: n >= META_FRASES, texto: `${n} de ${META_FRASES}` }
}

export const existe = (frases: FraseFoda[], cuadrante: CuadranteFoda, texto: string) =>
  frases.some((f) => f.cuadrante === cuadrante && normal(f.frase) === normal(texto))

/** Tus habilidades más fuertes que todavía no escribiste como fortaleza (p. 25: fortalezas = habilidades…). */
export const sugerenciasFortalezas = (top: Habilidad[], frases: FraseFoda[]) =>
  top.map((h) => h.habilidad).filter((h) => !existe(frases, 'fortaleza', h))

/** p. 30: «Al menos una fortaleza vino de lo que te dijeron otros». */
export const tieneFortalezaDeOtros = (frases: FraseFoda[]) => frases.some((f) => f.cuadrante === 'fortaleza' && !!f.me_lo_dijeron_otros)
