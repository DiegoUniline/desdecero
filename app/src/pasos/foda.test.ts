import type { FraseFoda, Habilidad } from '../datos/tipos'
import { CUADRANTES, PERSONAS, conteo, existe, sugerenciasFortalezas, tieneFortalezaDeOtros } from './foda'

const base = { activo: true, created_at: '2026-12-06T00:00:00Z', usuario_id: 'u' }
const frase = (cuadrante: FraseFoda['cuadrante'], texto: string, otros = false): FraseFoda => ({ ...base, id: texto, cuadrante, frase: texto, me_lo_dijeron_otros: otros })
const hab = (habilidad: string, nivel: number): Habilidad => ({ ...base, id: habilidad, tipo: 'tecnica', habilidad, nivel, me_lo_dijeron_otros: null })

describe('FODA personal por frases (OT-16)', () => {
  it('cuatro cuadrantes con el texto del libro (p. 25) y la meta de tres frases (p. 30)', () => {
    expect(CUADRANTES.map((c) => c.cuadrante)).toEqual(['fortaleza', 'oportunidad', 'debilidad', 'amenaza'])
    expect(CUADRANTES[0].ayuda).toBe('habilidades, experiencia, reputación, contactos.')
    expect(CUADRANTES[3].ayuda).toBe('lo que puede frenarte y no controlas.')
  })

  it('cuenta frases por cuadrante y dice si ya llegó a tres', () => {
    const frases = [frase('fortaleza', 'a'), frase('fortaleza', 'b'), frase('fortaleza', 'c'), frase('amenaza', 'd')]
    expect(conteo(frases, 'fortaleza')).toEqual({ n: 3, completo: true, texto: '3 de 3' })
    expect(conteo(frases, 'amenaza')).toEqual({ n: 1, completo: false, texto: '1 de 3' })
    expect(conteo(frases, 'debilidad').texto).toBe('0 de 3')
    expect(conteo([...frases, frase('fortaleza', 'e')], 'fortaleza').texto).toBe('4 de 3')
  })

  it('reconoce la frase repetida sin importar mayúsculas ni espacios', () => {
    expect(existe([frase('fortaleza', 'Explico bien')], 'fortaleza', '  explico BIEN ')).toBe(true)
    expect(existe([frase('debilidad', 'Explico bien')], 'fortaleza', 'Explico bien')).toBe(false)
  })

  it('sugiere como fortalezas las habilidades más fuertes que aún no están', () => {
    const top = [hab('Diseño de uñas', 5), hab('Ventas', 4), hab('Manejo de agenda', 3)]
    expect(sugerenciasFortalezas(top, [frase('fortaleza', 'ventas')])).toEqual(['Diseño de uñas', 'Manejo de agenda'])
  })

  it('sabe si al menos una fortaleza vino de lo que dijeron otros (p. 30)', () => {
    expect(tieneFortalezaDeOtros([frase('fortaleza', 'a'), frase('amenaza', 'b', true)])).toBe(false)
    expect(tieneFortalezaDeOtros([frase('fortaleza', 'a', true)])).toBe(true)
  })

  it('las tres personas son las que nombra el libro (p. 25)', () => {
    expect(PERSONAS.map((p) => p.titulo)).toEqual(['Alguien que trabajó contigo', 'Un familiar', 'Un amigo'])
  })
})
