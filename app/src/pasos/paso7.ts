import type { Objecion, Ofrecimiento, Prueba, ResultadoOfrecimiento, TipoProducto } from '../datos/tipos'

/** Los cinco tipos de producto mínimo, con su «qué es» y «sirve para» (libro p. 71). */
export const TIPOS_PRODUCTO: { valor: TipoProducto; nombre: string; quees: string; sirve: string }[] = [
  { valor: 'preventa', nombre: 'Preventa', quees: 'Ofreces la solución y cobras (o pides anticipo) antes de producirla', sirve: 'Comprobar si pagan, antes de invertir' },
  { valor: 'servicio_manual', nombre: 'Servicio manual', quees: 'Haces a mano, para pocos clientes, lo que después automatizarás', sirve: 'Aprender qué necesita el cliente en realidad' },
  { valor: 'piloto', nombre: 'Piloto', quees: 'Das el servicio completo a pocos clientes, por tiempo limitado', sirve: 'Probar operación, resultados y precio' },
  { valor: 'pagina_interes', nombre: 'Página de interés', quees: 'Una página o publicación que explica la oferta y mide cuántos piden informes o apartan', sirve: 'Medir interés a escala, con poco costo' },
  { valor: 'prototipo', nombre: 'Prototipo', quees: 'Una versión física o digital sencilla que el usuario puede tocar', sirve: 'Productos que hay que fabricar' },
]

export const RESULTADOS: { valor: ResultadoOfrecimiento; texto: string }[] = [
  { valor: 'pago_aparto', texto: 'Pagó o apartó' },
  { valor: 'lo_pensara', texto: 'Lo pensará' },
  { valor: 'no', texto: 'No' },
]

/** Las cinco objeciones de la p. 76, con «Cómo responder» del libro. «Otra» no viene en el libro: es para lo demás. */
export const OBJECIONES: { valor: Objecion; texto: string; responder?: string }[] = [
  { valor: 'caro', texto: '«Está caro.»', responder: 'Compáralo con el costo de su problema: "La última vez perdiste 3,000 pesos de carne. El plan cuesta 1,450 al mes y evita que te vuelva a pasar." Si de verdad no le alcanza, ofrece una versión más pequeña o pagos, no un descuento.' },
  { valor: 'lo_pensare', texto: '«Lo voy a pensar.»', responder: '"Claro. Para ayudarte a decidir, ¿qué es lo que te falta saber?" Si no hay duda, acuerda una fecha: "¿Te parece si te escribo el jueves?"' },
  { valor: 'ya_tengo', texto: '«Ya tengo a alguien.»', responder: 'No critiques a su proveedor. Pregunta: "¿Qué es lo que más te gustaría que mejorara?" y muestra la diferencia del paso 5.' },
  { valor: 'ahorita_no', texto: '«Ahorita no.»', responder: '"¿Cuándo sería un mejor momento?" Anótalo y regresa en esa fecha. Si el problema le cuesta dinero cada semana, recuérdaselo con respeto.' },
  { valor: 'y_si_no_funciona', texto: '«¿Y si no funciona?»', responder: 'Reduce su riesgo: una prueba corta, una garantía clara o resultados de otros clientes. "Si en el primer mes no ves la bitácora lista, no me pagas el segundo."' },
  { valor: 'otra', texto: 'Otra' },
]

/** Hoy en México como AAAA-MM-DD (las fechas de la BD son de calendario, sin hora). */
export function hoyMx(ahora = new Date()): string {
  return ahora.toLocaleDateString('sv-SE', { timeZone: 'America/Mexico_City' })
}

/** Días de calendario de «desde» a «hasta» (negativo si ya pasó). */
export function diasEntre(desde: string, hasta: string): number {
  return Math.round((Date.parse(`${hasta}T00:00:00Z`) - Date.parse(`${desde}T00:00:00Z`)) / 86_400_000)
}

/** La meta tiene sus tres partes: qué mides, cuánto y fecha (p. 71). */
export const metaCompleta = (p: Prueba | undefined) => !!p?.meta_que_mide?.trim() && !!p.meta_cuanto && !!p.meta_fecha

/** Para registrar a quién se lo ofreciste hacen falta la meta y el precio (regla R.4-2 de la BD). */
export const puedeOfrecer = (p: Prueba | undefined) => metaCompleta(p) && !!p?.precio_prueba

export type EstadoMeta = 'sin_meta' | 'en_curso' | 'alcanzada' | 'no_alcanzada'

export interface Marcador {
  ofrecidos: number
  compromisos: number
  /** Compromisos con fecha hasta la fecha de la meta (o sin fecha): los que cuentan para la meta. */
  enPlazo: number
  cobrado: number
  loPensara: number
  dijeronNo: number
  meta: number | null
  /** Días que faltan para la fecha de la meta (negativo si ya pasó); null sin fecha. */
  dias: number | null
  estado: EstadoMeta
}

/** Marcador de la prueba contra su meta (p. 72, «Compara el resultado con tu meta»). Se calcula, no se escribe. */
export function marcador(p: Prueba | undefined, ofs: Ofrecimiento[], hoy: string): Marcador {
  const compromisos = ofs.filter((o) => o.resultado === 'pago_aparto')
  const enPlazo = compromisos.filter((o) => !o.fecha || !p?.meta_fecha || o.fecha <= p.meta_fecha).length
  const base = {
    ofrecidos: ofs.length,
    compromisos: compromisos.length,
    enPlazo,
    cobrado: compromisos.reduce((s, o) => s + (o.monto ?? 0), 0),
    loPensara: ofs.filter((o) => o.resultado === 'lo_pensara').length,
    dijeronNo: ofs.filter((o) => o.resultado === 'no').length,
  }
  if (!metaCompleta(p)) return { ...base, meta: p?.meta_cuanto ?? null, dias: null, estado: 'sin_meta' }
  const meta = p!.meta_cuanto!
  const dias = diasEntre(hoy, p!.meta_fecha!)
  const estado: EstadoMeta = enPlazo >= meta ? 'alcanzada' : dias < 0 ? 'no_alcanzada' : 'en_curso'
  return { ...base, meta, dias, estado }
}

/** «Próximos contactos»: quien lo pensará o dijo que no y tiene fecha de siguiente contacto, la más cercana primero (p. 77). */
export function proximosContactos(ofs: Ofrecimiento[]): Ofrecimiento[] {
  return ofs
    .filter((o) => o.resultado !== 'pago_aparto' && !!o.siguiente_contacto)
    .sort((a, b) => a.siguiente_contacto!.localeCompare(b.siguiente_contacto!))
}

/** Objeciones que se repiten tres veces o más (p. 76: «es una pista para la reingeniería»). «Otra» no cuenta: pueden ser cosas distintas. */
export function objecionesRepetidas(ofs: Ofrecimiento[]): { objecion: Objecion; veces: number }[] {
  const cuenta = new Map<Objecion, number>()
  for (const o of ofs) if (o.objecion && o.objecion !== 'otra') cuenta.set(o.objecion, (cuenta.get(o.objecion) ?? 0) + 1)
  return [...cuenta].filter(([, n]) => n >= 3).map(([objecion, veces]) => ({ objecion, veces })).sort((a, b) => b.veces - a.veces)
}
