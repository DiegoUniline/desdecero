import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../../lib/supabase', () => ({ supabase: { auth: { signUp: vi.fn() } }, urlDeRegreso: () => '/' }))
import { CrearCuenta } from './CrearCuenta'

describe('Crear cuenta', () => {
  it('muestra qué falta y lo quita en cuanto el alumno corrige el campo', async () => {
    render(<MemoryRouter><CrearCuenta /></MemoryRouter>)
    await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }))
    expect(screen.getByText(/Escribe tu nombre/)).toBeInTheDocument()
    expect(screen.getByText(/Usa al menos 8 caracteres/)).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText('Tu nombre'), 'Ana')
    expect(screen.queryByText(/Escribe tu nombre/)).not.toBeInTheDocument()
    expect(screen.getByText(/Usa al menos 8 caracteres/)).toBeInTheDocument()
  })
})
