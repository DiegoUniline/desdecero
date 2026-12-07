import { useCuaderno } from '../cuaderno/contexto'
import { useFilas } from '../datos/useFilas'
import type { EvidenciaPasion, FraseFoda, Perfil, RespuestaPersona } from '../datos/tipos'
import { dinero } from '../lib/formato'
import { ControlGuardado, Pestanas, Tarjeta, usePestanaEnUrl, type Pestana } from '../ui'
import { PlantillaPaso } from './PlantillaPaso'
import { Foda } from './Foda'
import { Habilidades } from './Habilidades'
import { ListaContada } from './ListaContada'
import { TresPersonas } from './TresPersonas'
import { useHabilidades } from './habilidades'
import { CUADRANTES, PERSONAS, conteo } from './foda'
import { herramienta, paginasDePasos } from './libro'
import { usePaso } from './usePaso'

const PARTES = ['habilidades', 'personas', 'pasion', 'foda', 'pista', 'conclusion']

/** Paso 1 · Tú, el emprendedor (perfil del alumno, D-018). Una parte por pestaña, en el orden del libro (D-063). */
export function Paso1() {
  const [parte, irA] = usePestanaEnUrl(PARTES)
  const { usuarioId } = useCuaderno()
  const paso = usePaso(1, null)
  const perfiles = useFilas<Perfil>('perfiles_emprendedor', { usuario_id: usuarioId })
  const perfil = perfiles.filas[0]
  const habilidades = useHabilidades()
  const frases = useFilas<FraseFoda>('foda_personal', { usuario_id: usuarioId })
  const respuestas = useFilas<RespuestaPersona>('respuestas_personas', { usuario_id: usuarioId })
  const evidencias = useFilas<EvidenciaPasion>('evidencias_pasion', { usuario_id: usuarioId })
  const g = paso.guia

  if (!perfil) return <PlantillaPaso paso={paso}>{perfiles.cargando ? <p className="cargando">Cargando…</p> : null}</PlantillaPaso>

  const guardar = (campo: keyof Perfil) => async (v: unknown) => {
    await paso.alEditar()
    await perfiles.actualizar(perfil.id, { [campo]: v } as Partial<Perfil>)
  }

  const hs = habilidades.filas
  const calificadas = hs.filter((h) => h.nivel !== null).length
  const respondieron = PERSONAS.filter((x) => respuestas.filas.some((r) => r.relacion === x.relacion)).length
  const cuadrantesListos = CUADRANTES.filter((c) => conteo(frases.filas, c.cuadrante).completo).length
  const pistaLlena = [perfil.horas_semana, perfil.dinero_arriesgable, perfil.gasto_minimo_mensual].filter((v) => v !== null).length
  const pestanas: Pestana[] = [
    { id: 'habilidades', etiqueta: 'Habilidades', avance: hs.length ? `${calificadas} de ${hs.length} calificadas` : 'Sin empezar', completa: hs.length > 0 && calificadas === hs.length },
    { id: 'personas', etiqueta: 'Tres personas', avance: `${respondieron} de 3`, completa: respondieron === 3 },
    { id: 'pasion', etiqueta: 'Tu pasión', avance: `${evidencias.filas.length} de 3`, completa: evidencias.filas.length >= 3 },
    { id: 'foda', etiqueta: 'FODA', avance: `${cuadrantesListos} de 4`, completa: cuadrantesListos === 4 },
    { id: 'pista', etiqueta: 'Tu pista', avance: `${pistaLlena} de 3`, completa: pistaLlena === 3 },
    { id: 'conclusion', etiqueta: 'Conclusión', avance: perfil.conclusion ? 'Escrita' : 'Sin escribir', completa: !!perfil.conclusion },
  ]

  return (
    <PlantillaPaso paso={paso} conCierre={parte === 'conclusion'}>
      <Pestanas pestanas={pestanas} activa={parte} alCambiar={irA} etiqueta="Partes del paso 1">
      {parte === 'habilidades' && (
      <Habilidades
        datos={habilidades}
        usuarioId={usuarioId}
        alEditar={paso.alEditar}
        pagina={paginasDePasos(g, [1, 2])}
        mesesPista={perfil.meses_pista !== null ? Number(perfil.meses_pista) : null}
      />
      )}

      {parte === 'personas' && (
      <TresPersonas
        respuestas={respuestas}
        frases={frases}
        usuarioId={usuarioId}
        alEditar={paso.alEditar}
        textoAnterior={perfil.para_que_me_buscan}
        pagina={paginasDePasos(g, [2])}
      />
      )}

      {parte === 'pasion' && (
      <Tarjeta titulo={<>Tu pasión con evidencia <span className="tarjeta__pag">{paginasDePasos(g, [3])}</span></>}>
        <ListaContada
          titulo="Tres evidencias de tu pasión"
          ayuda='No escribas "me apasiona ayudar". Escribe en qué gastas tu tiempo libre, de qué podrías hablar una hora sin cansarte y qué harías aunque no te pagaran.'
          meta={3}
          elementos={evidencias.filas.map((e) => ({ id: e.id, texto: e.evidencia }))}
          etiquetaNueva="Nueva evidencia de tu pasión"
          alAgregar={async (evidencia) => {
            await paso.alEditar()
            await evidencias.agregar({ usuario_id: usuarioId, evidencia })
          }}
          alArchivar={(id) => evidencias.archivar(id)}
        />
      </Tarjeta>
      )}

      {parte === 'foda' && (
      <Foda frases={frases} usuarioId={usuarioId} alEditar={paso.alEditar} top={habilidades.top} titulo={herramienta(g) || 'La herramienta: el FODA personal'} />
      )}

      {parte === 'pista' && (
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
      )}

      {parte === 'conclusion' && (
      <Tarjeta titulo={<>Tu conclusión de una línea <span className="tarjeta__pag">p. 26</span></>}>
        <ControlGuardado
          tipo="texto"
          etiqueta="Mi mayor ventaja y lo que me puede frenar"
          placeholder="Mi mayor ventaja para emprender es… y lo que más me puede frenar es…"
          valor={perfil.conclusion}
          alGuardar={guardar('conclusion')}
        />
      </Tarjeta>
      )}
      </Pestanas>
    </PlantillaPaso>
  )
}
