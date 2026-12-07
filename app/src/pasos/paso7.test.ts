import type { Ofrecimiento, Prueba } from '../datos/tipos'
import { diasEntre, hoyMx, marcador, metaCompleta, objecionesRepetidas, proximosContactos, puedeOfrecer } from './paso7'

const prueba = (c: Partial<Prueba> = {}): Prueba =>
  ({ id: 'p', activo: true, created_at: '', proyecto_id: 'x', numero: 1, tipo: 'preventa', pieza_cambiada: null, que_cambie: null, por_que: null, precio_prueba: 3900, forma_pago: null, meta_que_mide: 'Anticipos pagados', meta_cuanto: 5, meta_fecha: '2026-12-21', meta_escrita_el: null, resultado_texto: null, decision: null, ...c }) as Prueba
let n = 0
const of = (c: Partial<Ofrecimiento>): Ofrecimiento =>
  ({ id: `o${++n}`, activo: true, created_at: '', prueba_id: 'p', nombre: 'Maru', fecha: '2026-12-08', resultado: 'no', monto: null, objecion: null, que_dijo: null, siguiente_contacto: null, ...c }) as Ofrecimiento

describe('paso 7 · marcador contra la meta (p. 72)', () => {
  it('sin meta completa no hay comparación', () => {
    expect(metaCompleta(prueba({ meta_fecha: null }))).toBe(false)
    expect(puedeOfrecer(prueba({ precio_prueba: null }))).toBe(false)
    expect(puedeOfrecer(prueba())).toBe(true)
    expect(marcador(prueba({ meta_que_mide: ' ' }), [], '2026-12-07').estado).toBe('sin_meta')
  })

  it('Fernanda: 3 anticipos de 5 en dos semanas → no alcanzó al pasar la fecha', () => {
    const ofs = [of({ resultado: 'pago_aparto', monto: 1950 }), of({ resultado: 'pago_aparto', monto: 1950 }), of({ resultado: 'pago_aparto', monto: 1950 }), of({ resultado: 'lo_pensara' }), of({ resultado: 'no' })]
    const enCurso = marcador(prueba(), ofs, '2026-12-12')
    expect(enCurso).toMatchObject({ ofrecidos: 5, compromisos: 3, enPlazo: 3, cobrado: 5850, loPensara: 1, dijeronNo: 1, meta: 5, dias: 9, estado: 'en_curso' })
    expect(marcador(prueba(), ofs, '2026-12-22')).toMatchObject({ dias: -1, estado: 'no_alcanzada' })
  })

  it('alcanza la meta en cuanto llega al número, aunque falten días; lo de después de la fecha no cuenta', () => {
    const cinco = Array.from({ length: 5 }, () => of({ resultado: 'pago_aparto' }))
    expect(marcador(prueba(), cinco, '2026-12-10').estado).toBe('alcanzada')
    const tarde = [...cinco.slice(0, 4), of({ resultado: 'pago_aparto', fecha: '2026-12-30' })]
    expect(marcador(prueba(), tarde, '2027-01-02')).toMatchObject({ compromisos: 5, enPlazo: 4, estado: 'no_alcanzada' })
  })

  it('días de calendario y hoy en México', () => {
    expect(diasEntre('2026-12-07', '2026-12-21')).toBe(14)
    expect(hoyMx(new Date('2026-12-08T03:00:00Z'))).toBe('2026-12-07')
  })
})

describe('paso 7 · seguimiento (pp. 76–77)', () => {
  it('próximos contactos: solo quien no pagó y tiene fecha, la más cercana primero', () => {
    const ofs = [of({ nombre: 'A', resultado: 'no', siguiente_contacto: '2026-12-20' }), of({ nombre: 'B', resultado: 'lo_pensara', siguiente_contacto: '2026-12-10' }), of({ nombre: 'C', resultado: 'pago_aparto', siguiente_contacto: '2026-12-09' }), of({ nombre: 'D', resultado: 'no' })]
    expect(proximosContactos(ofs).map((o) => o.nombre)).toEqual(['B', 'A'])
  })

  it('la misma objeción tres veces es una pista; «otra» no cuenta', () => {
    const ofs = [...Array.from({ length: 3 }, () => of({ objecion: 'caro' })), ...Array.from({ length: 4 }, () => of({ objecion: 'otra' })), of({ objecion: 'ahorita_no' }), of({ objecion: 'ahorita_no' })]
    expect(objecionesRepetidas(ofs)).toEqual([{ objecion: 'caro', veces: 3 }])
  })
})
