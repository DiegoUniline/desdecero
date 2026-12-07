import { useSearchParams } from 'react-router-dom'

/** Pestaña activa guardada en la dirección (?parte=…): al recargar o compartir vuelves a la misma. */
export function usePestanaEnUrl(ids: string[]) {
  const [params, setParams] = useSearchParams()
  const pedida = params.get('parte')
  const activa = pedida && ids.includes(pedida) ? pedida : ids[0]
  const cambiar = (id: string) =>
    setParams((p) => {
      const n = new URLSearchParams(p)
      if (id === ids[0]) n.delete('parte')
      else n.set('parte', id)
      return n
    })
  return [activa, cambiar] as const
}
