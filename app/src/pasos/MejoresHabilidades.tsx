import { Link } from 'react-router-dom'
import { Sparkles } from 'lucide-react'
import { textoMejores, useHabilidades } from './habilidades'

/** Tus 3 mejores habilidades junto a la pregunta del libro que las usa (Tres Sí p. 12 · Paso 2 p. 34). */
export function MejoresHabilidades({ pregunta }: { pregunta: string }) {
  const { top, filas, cargando } = useHabilidades()
  if (cargando) return null
  return (
    <p className="top-habilidades">
      <Sparkles size={14} aria-hidden /> Para contestar «{pregunta}»:{' '}
      {top.length ? (
        <>
          tus 3 más fuertes son <strong>{textoMejores(top)}</strong>.
        </>
      ) : (
        <>
          {filas.length ? 'califica tus habilidades' : 'anota tus habilidades'} en el <Link to="/paso-1">Paso 1</Link> para verlas aquí.
        </>
      )}
    </p>
  )
}
