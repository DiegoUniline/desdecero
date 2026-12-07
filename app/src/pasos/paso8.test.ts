import type { Ofrecimiento, Prueba } from '../datos/tipos'
import { marcador } from './paso7'
import { bitacora, decisionSugerida, limiteDe, puedeAbrirVuelta } from './paso8'

const prueba = (c: Partial<Prueba> = {}): Prueba =>
  ({ id: 'p1', activo: true, created_at: '', proyecto_id: 'x', numero: 1, tipo: 'preventa', pieza_cambiada: null, que_cambie: null, por_que: null, precio_prueba: 3900, forma_pago: null, meta_que_mide: 'anticipos', meta_cuanto: 5, meta_fecha: '2026-12-21', meta_escrita_el: null, resultado_texto: null, decision: null, ...c }) as Prueba
const pagos = (n: number, prueba_id = 'p1') => Array.from({ length: n }, (_, i) => ({ id: `${prueba_id}-${i}`, prueba_id, nombre: 'X', fecha: '2026-12-10', resultado: 'pago_aparto', monto: null, objecion: null, que_dijo: null, siguiente_contacto: null, activo: true, created_at: '' }) as Ofrecimiento)

describe('paso 8 · decisión sugerida (p. 83)', () => {
  it('meta alcanzada → seguir', () => {
    expect(decisionSugerida(marcador(prueba(), pagos(5), '2026-12-15'), 1, 3)).toBe('seguir')
  })
  it('Fernanda: 3 de 5 al pasar la fecha → cambiar de rumbo', () => {
    expect(decisionSugerida(marcador(prueba(), pagos(3), '2026-12-22'), 1, 3)).toBe('cambiar_rumbo')
  })
  it('en el límite de vueltas y sin compromisos → detenerte; antes del límite, cambiar de rumbo', () => {
    const m = marcador(prueba({ numero: 3 }), [], '2026-12-22')
    expect(decisionSugerida(m, 3, 3)).toBe('detenerte')
    expect(decisionSugerida(m, 2, 3)).toBe('cambiar_rumbo')
  })
  it('antes de la fecha de la meta o sin meta no sugiere nada', () => {
    expect(decisionSugerida(marcador(prueba(), pagos(1), '2026-12-15'), 1, 3)).toBeNull()
    expect(decisionSugerida(marcador(prueba({ meta_fecha: null }), [], '2026-12-15'), 1, 3)).toBeNull()
  })
  it('límite sugerido 3; vuelta nueva solo tras decidir y no detenerse', () => {
    expect(limiteDe(null)).toBe(3)
    expect(limiteDe(5)).toBe(5)
    expect(puedeAbrirVuelta(prueba())).toBe(false)
    expect(puedeAbrirVuelta(prueba({ decision: 'detenerte' }))).toBe(false)
    expect(puedeAbrirVuelta(prueba({ decision: 'cambiar_rumbo' }))).toBe(true)
  })
})

describe('paso 8 · bitácora de vueltas (p. 84)', () => {
  it('en orden, con «Producto mínimo original» en la 1 y el resultado calculado por vuelta', () => {
    const v2 = prueba({ id: 'p2', numero: 2, pieza_cambiada: 'precio_forma_pago', que_cambie: 'Tres pagos de 1,400', por_que: 'No tenían para pagarlo todo', meta_cuanto: 5, meta_que_mide: 'clientas' })
    const filas = bitacora([v2, prueba({ decision: 'cambiar_rumbo' })], [...pagos(3, 'p1'), ...pagos(6, 'p2')], '2026-12-22')
    expect(filas.map((f) => f.queCambie)).toEqual(['Producto mínimo original', 'El precio o la forma de pago: Tres pagos de 1,400'])
    expect(filas.map((f) => `${f.m.enPlazo}/${f.m.estado}`)).toEqual(['3/no_alcanzada', '6/alcanzada'])
    expect(filas[1].meta).toBe('5 · clientas')
  })
})
