import type { Habilidad } from '../datos/tipos'
import { cajasLlenas, fraseValor, habilidadesParaElegir } from './paso6'

const texto = (pv: Parameters<typeof fraseValor>[0]) => fraseValor(pv).map((t) => t.texto).join('')

describe('paso 6 · propuesta de valor (plantilla p. 64)', () => {
  it('sin nada escrito muestra la plantilla del libro tal cual', () => {
    expect(texto(undefined)).toBe(
      'Para [tu usuario] que [su dolor principal], [tu solución] es [qué es] que [el beneficio principal]. A diferencia de [la alternativa principal], nosotros [tu diferencia más importante].',
    )
    expect(cajasLlenas(undefined)).toBe(0)
  })

  it('arma la frase del caso de Carlos (p. 65) y marca qué partes escribió el alumno', () => {
    const pv = {
      para_quien: 'dueños de fondas, restaurantes y carnicerías',
      su_dolor: 'pierden mercancía cuando falla su refrigeración',
      nombre_solucion: 'Frío Seguro',
      que_es: 'una póliza mensual',
      beneficio: 'evita las fallas antes de que pasen',
      alternativa: 'el técnico que llamas cuando ya se descompuso',
      diferencia: 'venimos cada mes y, si algo falla, llegamos en menos de cuatro horas',
    }
    expect(texto(pv)).toBe(
      'Para dueños de fondas, restaurantes y carnicerías que pierden mercancía cuando falla su refrigeración, Frío Seguro es una póliza mensual que evita las fallas antes de que pasen. A diferencia de el técnico que llamas cuando ya se descompuso, nosotros venimos cada mes y, si algo falla, llegamos en menos de cuatro horas.',
    )
    expect(fraseValor(pv).filter((t) => t.lleno)).toHaveLength(7)
    expect(cajasLlenas(pv)).toBe(7)
  })

  it('un espacio en blanco cuenta como vacío', () => {
    expect(texto({ para_quien: '   ' })).toContain('[tu usuario]')
  })

  it('las 3 habilidades más fuertes van primero, sin repetirse', () => {
    const h = (id: string) => ({ id, habilidad: id }) as Habilidad
    const r = habilidadesParaElegir([h('a'), h('b'), h('c'), h('d')], [h('c'), h('a')])
    expect(r.map((x) => x.id)).toEqual(['c', 'a', 'b', 'd'])
  })
})
