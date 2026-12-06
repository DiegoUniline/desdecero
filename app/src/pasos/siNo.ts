/** Opciones Sí/No y conversión para columnas booleanas. */
export const SI_NO = [
  { valor: 'si', texto: 'Sí' },
  { valor: 'no', texto: 'No' },
]
export const aSiNo = (v: boolean | null) => (v === null ? null : v ? 'si' : 'no')
export const deSiNo = (v: unknown) => (v === 'si' ? true : v === 'no' ? false : null)
