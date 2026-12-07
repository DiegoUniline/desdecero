import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useCuaderno } from '../cuaderno/contexto'
import { recordarProyecto } from '../cuaderno/ultimoProyecto'
import { Aviso } from '../ui'
import { Paso2 } from './Paso2'
import { Paso3 } from './Paso3'
import { Paso4 } from './Paso4'
import { Paso5 } from './Paso5'
import { Paso6 } from './Paso6'
import { Paso7 } from './Paso7'
import { Paso8 } from './Paso8'

/** /proyecto/:pid/paso/:n → la pantalla del paso para ese proyecto. */
export function PasoProyecto() {
  const { pid = '', n = '2' } = useParams()
  const { proyectos, cargando } = useCuaderno()
  const proyecto = proyectos.find((p) => p.id === pid)
  const numero = Number(n)

  useEffect(() => {
    if (proyecto?.activo) recordarProyecto(proyecto.id)
  }, [proyecto])

  if (cargando) return <p className="cargando" role="status">Cargando…</p>
  if (!proyecto || !proyecto.activo)
    return (
      <Aviso tono="error">
        Este proyecto no existe o está archivado. <Link to="/">Ir a Mis proyectos</Link>
      </Aviso>
    )
  const props = { proyecto }
  switch (numero) {
    case 2:
      return <Paso2 {...props} />
    case 3:
      return <Paso3 {...props} />
    case 4:
      return <Paso4 {...props} />
    case 5:
      return <Paso5 {...props} />
    case 6:
      return <Paso6 {...props} />
    case 7:
      return <Paso7 {...props} />
    case 8:
      return <Paso8 {...props} />
    default:
      return <Aviso tono="info">El paso {n} llega en la siguiente parte del cuaderno. Por ahora puedes trabajar los pasos 1 a 8.</Aviso>
  }
}
