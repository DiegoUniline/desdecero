const dineroMx = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const fechaMx = new Intl.DateTimeFormat('es-MX', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'America/Mexico_City',
})

/** $1,234.50 · vacío si no hay número válido. */
export function dinero(valor: number | null | undefined): string {
  if (valor === null || valor === undefined || !Number.isFinite(valor)) return ''
  return dineroMx.format(valor)
}

/** 05/12/2026 · acepta Date o texto ISO; vacío si no es fecha válida. */
export function fecha(valor: Date | string | null | undefined): string {
  if (!valor) return ''
  const f = typeof valor === 'string' ? new Date(valor) : valor
  if (Number.isNaN(f.getTime())) return ''
  return fechaMx.format(f)
}
