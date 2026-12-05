import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Muestra } from './paginas/Muestra'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/muestra" element={<Muestra />} />
        <Route path="*" element={<Navigate to="/muestra" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
