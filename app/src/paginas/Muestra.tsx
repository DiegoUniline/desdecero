import { useState } from 'react'
import { FolderOpen, Plus } from 'lucide-react'
import { Boton, Campo, Chip, EstadoVacio, IndicadorGuardado, PuntoPaso, Tarjeta, Toast } from '../ui'
import { dinero, fecha } from '../lib/formato'
import './muestra.css'

/** Página interna: exhibe el sistema de diseño B · Limpia (D-036). */
export function Muestra() {
  const [toast, setToast] = useState<string | null>(null)

  return (
    <main className="muestra">
      <header>
        <p className="muestra__kicker">Sistema de diseño · B · Limpia</p>
        <h1>Desde Cero</h1>
        <p className="muestra__sub">Componentes base que usarán todas las pantallas.</p>
      </header>

      <Tarjeta titulo="Botones">
        <div className="muestra__fila">
          <Boton variante="principal">
            <Plus size={16} aria-hidden /> Agregar dolor
          </Boton>
          <Boton>Ver ejemplo</Boton>
          <Boton variante="destructivo">Archivar proyecto</Boton>
          <Boton disabled>Deshabilitado</Boton>
        </div>
      </Tarjeta>

      <Tarjeta titulo="Estados">
        <div className="muestra__fila">
          <Chip tono="exito">Se paga</Chip>
          <Chip tono="aviso">Revisar</Chip>
          <Chip tono="peligro">Molestia</Chip>
          <Chip tono="info">Ejemplo del libro</Chip>
          <Chip tono="neutro">Sin iniciar</Chip>
        </div>
        <div className="muestra__fila muestra__pasos">
          <span><PuntoPaso estado="sin_iniciar" /> Sin iniciar</span>
          <span><PuntoPaso estado="en_progreso" /> En progreso</span>
          <span><PuntoPaso estado="terminado" /> Terminado</span>
        </div>
      </Tarjeta>

      <Tarjeta titulo="Formulario" etiqueta="Paso 1 · Tú, el emprendedor">
        <div className="muestra__rejilla">
          <Campo etiqueta="Dinero que puedo arriesgar" inputMode="decimal" defaultValue="30000" ayuda={`Se muestra como ${dinero(30000)}`} />
          <Campo etiqueta="Gasto mínimo mensual" inputMode="decimal" defaultValue="12000" />
          <Campo etiqueta="Meses de pista" calculado value="2.5" onChange={() => {}} ayuda="Lo calcula el sistema" />
          <Campo etiqueta="Pasión" error="Escribe al menos una cosa que harías gratis" />
        </div>
        <Campo etiqueta="Conclusión" multilinea placeholder="En una línea: mi mayor ventaja y lo que me puede frenar" />
        <div className="muestra__fila muestra__pie">
          <IndicadorGuardado estado="guardado" />
          <IndicadorGuardado estado="guardando" />
          <IndicadorGuardado estado="error" />
        </div>
      </Tarjeta>

      <Tarjeta titulo="Tabla editable">
        <div className="muestra__tabla" role="region" aria-label="Dolores" tabIndex={0}>
          <table>
            <thead>
              <tr><th>Dolor</th><th>Frec.</th><th>Int.</th><th>Puntos</th><th>Lectura</th></tr>
            </thead>
            <tbody>
              <tr><td data-label="Dolor">Las salsas del súper no saben a casera</td><td data-label="Frecuencia">4</td><td data-label="Intensidad">4</td><td data-label="Puntos" className="calc">16</td><td data-label="Lectura"><Chip tono="exito">Se paga</Chip></td></tr>
              <tr><td data-label="Dolor">Se echan a perder rápido</td><td data-label="Frecuencia">3</td><td data-label="Intensidad">3</td><td data-label="Puntos" className="calc">9</td><td data-label="Lectura"><Chip tono="aviso">Revisar</Chip></td></tr>
              <tr><td data-label="Dolor">Frascos difíciles de abrir</td><td data-label="Frecuencia">2</td><td data-label="Intensidad">2</td><td data-label="Puntos" className="calc">4</td><td data-label="Lectura"><Chip tono="peligro">Molestia</Chip></td></tr>
            </tbody>
          </table>
        </div>
      </Tarjeta>

      <Tarjeta titulo="Estado vacío y avisos">
        <EstadoVacio
          icono={FolderOpen}
          titulo="Aún no tienes proyectos"
          texto="Crea uno desde una idea de tu Paso 1."
          accion={<Boton variante="principal" onClick={() => setToast('Proyecto creado')}>Crear proyecto</Boton>}
        />
        <p className="muestra__sub">Formato: {dinero(1234.5)} · {fecha('2026-12-05T18:00:00Z')}</p>
      </Tarjeta>

      {toast && <Toast mensaje={toast} alCerrar={() => setToast(null)} />}
    </main>
  )
}
