import { Suspense } from 'react'
import { NavLink, Outlet, useNavigate, useParams } from 'react-router-dom'
import { FolderKanban, LogOut, Lightbulb } from 'lucide-react'
import { useSesion } from '../sesion/contexto'
import { useGuardado } from '../datos/guardado'
import { estadoDe, NOMBRE_ETAPA, PASOS_DISPONIBLES } from '../lib/progreso'
import { Aviso, IndicadorGuardado, PuntoPaso } from '../ui'
import { useCuaderno } from './contexto'
import { leerUltimoProyecto, recordarProyecto } from './ultimoProyecto'
import './marco.css'

export function MarcoApp() {
  const { nombre, salir } = useSesion()
  const { estado, error } = useGuardado()
  const { pasos, proyectos, avances } = useCuaderno()
  const navegar = useNavigate()
  const { pid } = useParams()
  const activos = proyectos.filter((p) => p.activo)
  const ultimo = leerUltimoProyecto()
  const proyectoId = pid ?? (activos.some((p) => p.id === ultimo) ? ultimo : activos[0]?.id) ?? null

  const etapas = ['C', 'E', 'R', 'O', 'GO'] as const
  const clase = ({ isActive }: { isActive: boolean }) => (isActive ? 'menu__item menu__item--activo' : 'menu__item')

  return (
    <div className="marco">
      <aside className="menu" aria-label="Menú del cuaderno">
        <p className="menu__marca">
          Desde <span>Cero</span>
        </p>
        <nav className="menu__nav">
          <NavLink to="/" end className={clase}>
            <FolderKanban size={16} aria-hidden /> Mis proyectos
          </NavLink>
          <NavLink to="/tres-si" className={clase}>
            <Lightbulb size={16} aria-hidden /> Tres Sí (mis ideas)
          </NavLink>

          {activos.length > 0 && (
            <label className="menu__proyecto">
              <span>Proyecto</span>
              <select
                value={proyectoId ?? ''}
                onChange={(e) => {
                  recordarProyecto(e.target.value)
                  navegar(`/proyecto/${e.target.value}/paso/2`)
                }}
              >
                {activos.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre}
                  </option>
                ))}
              </select>
            </label>
          )}

          {etapas.map((etapa) => {
            const deEtapa = pasos.filter((p) => p.etapa === etapa)
            if (!deEtapa.length) return null
            return (
              <div key={etapa} className="menu__etapa">
                <p className="menu__etapa-titulo">
                  {etapa} · {NOMBRE_ETAPA[etapa]}
                </p>
                {deEtapa.map((paso) => {
                  const disponible = PASOS_DISPONIBLES.includes(paso.numero)
                  const destino = paso.numero === 1 ? '/paso-1' : proyectoId ? `/proyecto/${proyectoId}/paso/${paso.numero}` : null
                  const texto = `${paso.numero} · ${paso.titulo}`
                  if (!disponible || !destino)
                    return (
                      <span key={paso.id} className="menu__item menu__item--inactivo" title={disponible ? 'Crea un proyecto para abrir este paso' : 'Próximamente'}>
                        <PuntoPaso estado="sin_iniciar" /> {texto}
                      </span>
                    )
                  return (
                    <NavLink key={paso.id} to={destino} className={clase}>
                      <PuntoPaso estado={estadoDe(avances, pasos, paso.numero, proyectoId)} /> {texto}
                    </NavLink>
                  )
                })}
              </div>
            )
          })}
          <p className="menu__nota">Pasos 8 a 12: próximamente.</p>
        </nav>
        <div className="menu__pie">
          <span className="menu__nombre">{nombre ?? ''}</span>
          <button type="button" className="menu__salir" onClick={salir}>
            <LogOut size={16} aria-hidden /> Salir
          </button>
        </div>
      </aside>
      <div className="marco__contenido">
        <div className="marco__estado">{estado && <IndicadorGuardado estado={estado} />}</div>
        {estado === 'error' && error && <Aviso tono="error">{error}</Aviso>}
        <Suspense fallback={<p className="cargando" role="status">Cargando…</p>}>
          <Outlet />
        </Suspense>
      </div>
    </div>
  )
}
