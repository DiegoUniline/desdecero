import type { Proyecto } from '../datos/tipos'
import { ControlGuardado } from '../ui'
import { ACCIONES, INTRO_ACCIONES, type CampoAccion } from './acciones'

interface Props {
  proyecto: Proyecto
  alGuardar: (campo: CampoAccion) => (v: unknown) => Promise<void>
}

/** Una sola matriz por proyecto, la misma en el paso 5 y en el paso 6 (D-056). Un panel por parámetro. */
export function CuatroAcciones({ proyecto, alGuardar }: Props) {
  return (
    <>
      <p className="seccion__desc">
        {INTRO_ACCIONES} <span className="guia__pag">p. 64</span>
      </p>
      <div className="rejilla-2">
        {ACCIONES.map((a) => (
          <div key={a.campo} className="lista-contada">
            <ControlGuardado tipo="area" etiqueta={a.parametro} ayuda={a.pregunta} valor={proyecto[a.campo]} alGuardar={alGuardar(a.campo)} />
          </div>
        ))}
      </div>
    </>
  )
}
