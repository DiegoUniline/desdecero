import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ProveedorSesion } from './sesion/ProveedorSesion'
import { RutaProtegida, SoloSinSesion } from './sesion/RutaProtegida'
import { Inicio } from './paginas/Inicio'
import { Entrar } from './paginas/acceso/Entrar'
import { CrearCuenta } from './paginas/acceso/CrearCuenta'
import { RevisaCorreo } from './paginas/acceso/RevisaCorreo'
import { OlvideContrasena } from './paginas/acceso/OlvideContrasena'
import { NuevaContrasena } from './paginas/acceso/NuevaContrasena'

const Muestra = lazy(() => import('./paginas/Muestra').then((m) => ({ default: m.Muestra })))

export default function App() {
  return (
    <BrowserRouter>
      <ProveedorSesion>
        <Routes>
          <Route path="/entrar" element={<SoloSinSesion><Entrar /></SoloSinSesion>} />
          <Route path="/crear-cuenta" element={<SoloSinSesion><CrearCuenta /></SoloSinSesion>} />
          <Route path="/revisa-tu-correo" element={<SoloSinSesion><RevisaCorreo /></SoloSinSesion>} />
          <Route path="/olvide-contrasena" element={<SoloSinSesion><OlvideContrasena /></SoloSinSesion>} />
          <Route path="/nueva-contrasena" element={<NuevaContrasena />} />
          <Route path="/muestra" element={<Suspense fallback={<p className="cargando">Cargando…</p>}><Muestra /></Suspense>} />
          <Route path="/" element={<RutaProtegida><Inicio /></RutaProtegida>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ProveedorSesion>
    </BrowserRouter>
  )
}
