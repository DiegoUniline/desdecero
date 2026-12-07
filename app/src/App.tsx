import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { BASE_RUTAS } from './lib/rutas'
import { ProveedorSesion } from './sesion/ProveedorSesion'
import { RutaProtegida, SoloSinSesion } from './sesion/RutaProtegida'
import { ProveedorGuardado } from './datos/ProveedorGuardado'
import { ProveedorCuaderno } from './cuaderno/ProveedorCuaderno'
import { MarcoApp } from './cuaderno/MarcoApp'
import { Entrar } from './paginas/acceso/Entrar'
import { CrearCuenta } from './paginas/acceso/CrearCuenta'
import { RevisaCorreo } from './paginas/acceso/RevisaCorreo'
import { OlvideContrasena } from './paginas/acceso/OlvideContrasena'
import { NuevaContrasena } from './paginas/acceso/NuevaContrasena'

const MisProyectos = lazy(() => import('./cuaderno/MisProyectos').then((m) => ({ default: m.MisProyectos })))
const Paso1 = lazy(() => import('./pasos/Paso1').then((m) => ({ default: m.Paso1 })))
const TresSi = lazy(() => import('./pasos/TresSi').then((m) => ({ default: m.TresSi })))
const PasoProyecto = lazy(() => import('./pasos/PasoProyecto').then((m) => ({ default: m.PasoProyecto })))
const Muestra = lazy(() => import('./paginas/Muestra').then((m) => ({ default: m.Muestra })))

export default function App() {
  return (
    <BrowserRouter basename={BASE_RUTAS}>
      <ProveedorSesion>
        <Routes>
          <Route path="/entrar" element={<SoloSinSesion><Entrar /></SoloSinSesion>} />
          <Route path="/crear-cuenta" element={<SoloSinSesion><CrearCuenta /></SoloSinSesion>} />
          <Route path="/revisa-tu-correo" element={<SoloSinSesion><RevisaCorreo /></SoloSinSesion>} />
          <Route path="/olvide-contrasena" element={<SoloSinSesion><OlvideContrasena /></SoloSinSesion>} />
          <Route path="/nueva-contrasena" element={<NuevaContrasena />} />
          <Route path="/muestra" element={<Suspense fallback={<p className="cargando">Cargando…</p>}><Muestra /></Suspense>} />
          <Route
            element={
              <RutaProtegida>
                <ProveedorGuardado>
                  <ProveedorCuaderno>
                    <MarcoApp />
                  </ProveedorCuaderno>
                </ProveedorGuardado>
              </RutaProtegida>
            }
          >
            <Route path="/" element={<MisProyectos />} />
            <Route path="/paso-1" element={<Paso1 />} />
            <Route path="/tres-si" element={<TresSi />} />
            <Route path="/proyecto/:pid/paso/:n" element={<PasoProyecto />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ProveedorSesion>
    </BrowserRouter>
  )
}
