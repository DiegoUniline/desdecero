import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import type { Session } from '@supabase/supabase-js'
import { ContextoSesion, type EstadoSesion } from './contexto'
import { RutaProtegida, SoloSinSesion } from './RutaProtegida'

function MostrarDesde() {
  const desde = (useLocation().state as { desde?: string } | null)?.desde
  return <p>Entrar · desde {desde}</p>
}

function montar(estado: Partial<EstadoSesion>, ruta: string) {
  const valor: EstadoSesion = { cargando: false, sesion: null, nombre: null, recuperando: false, salir: async () => {}, ...estado }
  return render(
    <ContextoSesion.Provider value={valor}>
      <MemoryRouter initialEntries={[ruta]}>
        <Routes>
          <Route path="/entrar" element={<SoloSinSesion><MostrarDesde /></SoloSinSesion>} />
          <Route path="/" element={<p>Inicio</p>} />
          <Route path="/proyecto/:id" element={<RutaProtegida><p>Proyecto privado</p></RutaProtegida>} />
        </Routes>
      </MemoryRouter>
    </ContextoSesion.Provider>,
  )
}

const sesionFalsa = { user: { id: 'u1' } } as unknown as Session

describe('protección de rutas', () => {
  it('sin sesión manda a Entrar recordando a dónde iba', () => {
    montar({}, '/proyecto/42?paso=3')
    expect(screen.getByText('Entrar · desde /proyecto/42?paso=3')).toBeInTheDocument()
    expect(screen.queryByText('Proyecto privado')).not.toBeInTheDocument()
  })
  it('con sesión muestra la ruta privada', () => {
    montar({ sesion: sesionFalsa }, '/proyecto/42')
    expect(screen.getByText('Proyecto privado')).toBeInTheDocument()
  })
  it('mientras carga no muestra nada privado', () => {
    montar({ cargando: true }, '/proyecto/42')
    expect(screen.getByRole('status')).toHaveTextContent('Cargando')
  })
  it('con sesión, Entrar redirige al inicio', () => {
    montar({ sesion: sesionFalsa }, '/entrar')
    expect(screen.getByText('Inicio')).toBeInTheDocument()
  })
})
