import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { useSesion } from '../sesion/contexto'
import { Boton, Tarjeta, Toast } from '../ui'
import './inicio.css'

/** Pantalla temporal tras entrar (Mis proyectos llega en OT-07). */
export function Inicio() {
  const { nombre, salir } = useSesion()
  const avisoInicial = (useLocation().state as { aviso?: string } | null)?.aviso ?? null
  const [aviso, setAviso] = useState<string | null>(avisoInicial)

  return (
    <main className="inicio">
      <header className="inicio__barra">
        <span className="inicio__marca">Desde <span>Cero</span></span>
        <Boton onClick={salir}>
          <LogOut size={16} aria-hidden /> Salir
        </Boton>
      </header>
      <Tarjeta>
        <h1 className="inicio__hola">Hola, {nombre ?? '…'}</h1>
        <p className="inicio__texto">Tu cuenta está lista. Muy pronto aquí verás tus proyectos y los 12 pasos del método.</p>
      </Tarjeta>
      {aviso && <Toast mensaje={aviso} alCerrar={() => setAviso(null)} />}
    </main>
  )
}
