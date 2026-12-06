import { useCuaderno } from '../cuaderno/contexto'
import { useFilas } from '../datos/useFilas'
import type { Perfil } from '../datos/tipos'
import { dinero } from '../lib/formato'
import { ControlGuardado, Tarjeta } from '../ui'
import { PlantillaPaso } from './PlantillaPaso'
import { usePaso } from './usePaso'

type CampoTexto = keyof Pick<Perfil, 'habilidades_tecnicas' | 'habilidades_personales' | 'para_que_me_buscan' | 'pasion' | 'fortalezas' | 'debilidades' | 'oportunidades' | 'amenazas' | 'conclusion'>

/** Paso 1 · Tú, el emprendedor (perfil del alumno, D-018). */
export function Paso1() {
  const { usuarioId } = useCuaderno()
  const paso = usePaso(1, null)
  const perfiles = useFilas<Perfil>('perfiles_emprendedor', { usuario_id: usuarioId })
  const perfil = perfiles.filas[0]

  if (!perfil) return <PlantillaPaso paso={paso}>{perfiles.cargando ? <p className="cargando">Cargando…</p> : null}</PlantillaPaso>

  const guardar = (campo: keyof Perfil) => async (v: unknown) => {
    await paso.alEditar()
    await perfiles.actualizar(perfil.id, { [campo]: v } as Partial<Perfil>)
  }
  const area = (campo: CampoTexto, etiqueta: string, ayuda?: string) => (
    <ControlGuardado tipo="area" etiqueta={etiqueta} ayuda={ayuda} valor={perfil[campo]} alGuardar={guardar(campo)} />
  )

  return (
    <PlantillaPaso paso={paso}>
      <Tarjeta titulo="Inventario y pasión">
        <div className="rejilla-2">
          {area('habilidades_tecnicas', 'Habilidades técnicas', 'Lo que sabes hacer: oficios, herramientas, conocimientos.')}
          {area('habilidades_personales', 'Habilidades personales', 'Cómo eres trabajando: paciencia, trato, orden…')}
          {area('para_que_me_buscan', '¿Para qué me buscan? (pregunta a 3 personas)', 'Lo que siempre te piden los demás.')}
          {area('pasion', 'Lo que me apasiona y 3 evidencias', 'En qué se te va el tiempo sin darte cuenta.')}
        </div>
      </Tarjeta>

      <Tarjeta titulo="FODA personal">
        <p className="seccion__desc">Al menos tres frases concretas en cada cuadrante.</p>
        <div className="rejilla-2">
          {area('fortalezas', 'Fortalezas')}
          {area('debilidades', 'Debilidades')}
          {area('oportunidades', 'Oportunidades')}
          {area('amenazas', 'Amenazas')}
        </div>
      </Tarjeta>

      <Tarjeta titulo="Tus recursos">
        <div className="rejilla-4">
          <ControlGuardado tipo="entero" etiqueta="Horas por semana" valor={perfil.horas_semana} min={0} max={168} alGuardar={guardar('horas_semana')} />
          <ControlGuardado
            tipo="dinero"
            etiqueta="Dinero que puedo arriesgar"
            valor={perfil.dinero_arriesgable}
            min={0}
            max={999999999999}
            ayuda={perfil.dinero_arriesgable !== null ? dinero(perfil.dinero_arriesgable) : 'En pesos'}
            alGuardar={guardar('dinero_arriesgable')}
          />
          <ControlGuardado
            tipo="dinero"
            etiqueta="Gasto mínimo mensual"
            valor={perfil.gasto_minimo_mensual}
            min={0}
            max={999999999999}
            ayuda={perfil.gasto_minimo_mensual !== null ? dinero(perfil.gasto_minimo_mensual) : 'Lo mínimo para vivir al mes'}
            alGuardar={guardar('gasto_minimo_mensual')}
          />
          <div className="campo">
            <span className="campo__etiqueta">Meses de pista</span>
            <output className="campo__control campo__control--calculado" aria-live="polite">
              {perfil.meses_pista !== null ? `${Number(perfil.meses_pista).toLocaleString('es-MX')} meses` : '—'}
            </output>
            <span className="campo__ayuda">Lo calcula la app: dinero ÷ gasto mensual.</span>
          </div>
        </div>
      </Tarjeta>

      <Tarjeta titulo="Conclusión en una línea">
        <ControlGuardado tipo="texto" etiqueta="Mi mayor ventaja y lo que me puede frenar" valor={perfil.conclusion} alGuardar={guardar('conclusion')} />
      </Tarjeta>
    </PlantillaPaso>
  )
}
