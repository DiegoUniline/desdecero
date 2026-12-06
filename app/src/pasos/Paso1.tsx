import { useCuaderno } from '../cuaderno/contexto'
import { useFilas } from '../datos/useFilas'
import type { Perfil } from '../datos/tipos'
import { dinero } from '../lib/formato'
import { ControlGuardado, Tarjeta } from '../ui'
import { PlantillaPaso } from './PlantillaPaso'
import { Habilidades } from './Habilidades'
import { useHabilidades } from './habilidades'
import { herramienta, paginasDePasos } from './libro'
import { usePaso } from './usePaso'

type CampoTexto = keyof Pick<Perfil, 'para_que_me_buscan' | 'pasion' | 'fortalezas' | 'debilidades' | 'oportunidades' | 'amenazas' | 'conclusion'>

/** Paso 1 · Tú, el emprendedor (perfil del alumno, D-018). */
export function Paso1() {
  const { usuarioId } = useCuaderno()
  const paso = usePaso(1, null)
  const perfiles = useFilas<Perfil>('perfiles_emprendedor', { usuario_id: usuarioId })
  const perfil = perfiles.filas[0]
  const habilidades = useHabilidades()
  const g = paso.guia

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
      <Habilidades
        datos={habilidades}
        usuarioId={usuarioId}
        alEditar={paso.alEditar}
        pagina={paginasDePasos(g, [1, 2])}
        mesesPista={perfil.meses_pista !== null ? Number(perfil.meses_pista) : null}
      />

      <Tarjeta titulo={<>Lo que dicen de ti y tu pasión <span className="tarjeta__pag">{paginasDePasos(g, [2, 3])}</span></>}>
        <div className="rejilla-2">
          {area('para_que_me_buscan', '¿Para qué me buscarías si tuvieras un problema?', 'Pregunta a alguien que trabajó contigo, a un familiar y a un amigo.')}
          {area('pasion', 'Tu pasión con evidencia', 'Escribe en qué gastas tu tiempo libre, de qué podrías hablar una hora sin cansarte y qué harías aunque no te pagaran.')}
        </div>
      </Tarjeta>

      <Tarjeta titulo={herramienta(g) || 'FODA personal'}>
        <p className="seccion__desc">Al menos tres frases concretas en cada cuadrante.</p>
        <div className="rejilla-2">
          {area('fortalezas', 'Fortalezas', 'Habilidades, experiencia, reputación, contactos.')}
          {area('oportunidades', 'Oportunidades', 'Cambios en tu entorno que te favorecen.')}
          {area('debilidades', 'Debilidades', 'Lo que no sabes hacer o haces mal.')}
          {area('amenazas', 'Amenazas', 'Lo que puede frenarte y no controlas.')}
        </div>
      </Tarjeta>

      <Tarjeta titulo={<>Tus recursos y tu pista de aterrizaje <span className="tarjeta__pag">{paginasDePasos(g, [5, 6])}</span></>}>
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
            <span className="campo__ayuda">Divide el dinero que puedes arriesgar entre tu gasto mensual mínimo (lo calcula la app).</span>
          </div>
        </div>
      </Tarjeta>

      <Tarjeta titulo={<>Tu conclusión de una línea <span className="tarjeta__pag">p. 26</span></>}>
        <ControlGuardado
          tipo="texto"
          etiqueta="Mi mayor ventaja y lo que me puede frenar"
          placeholder="Mi mayor ventaja para emprender es… y lo que más me puede frenar es…"
          valor={perfil.conclusion}
          alGuardar={guardar('conclusion')}
        />
      </Tarjeta>
    </PlantillaPaso>
  )
}
