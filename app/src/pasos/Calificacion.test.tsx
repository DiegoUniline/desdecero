import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { Calificacion } from './Calificacion'

describe('Calificacion 1–5 (D-052)', () => {
  it('muestra los cinco números y rellena hasta el elegido', () => {
    render(<Calificacion valor={3} nombre="Excel" alCambiar={vi.fn()} />)
    const botones = screen.getAllByRole('radio')
    expect(botones.map((b) => b.textContent)).toEqual(['1', '2', '3', '4', '5'])
    expect(botones.filter((b) => b.classList.contains('nivel__punto--lleno'))).toHaveLength(3)
    expect(screen.getByRole('radio', { name: '3 de 5' })).toHaveAttribute('aria-checked', 'true')
  })

  it('clic en otro número lo elige; clic en el mismo lo quita', async () => {
    const alCambiar = vi.fn()
    const { rerender } = render(<Calificacion valor={null} nombre="Excel" alCambiar={alCambiar} />)
    await userEvent.click(screen.getByRole('radio', { name: '4 de 5' }))
    expect(alCambiar).toHaveBeenLastCalledWith(4)
    rerender(<Calificacion valor={4} nombre="Excel" alCambiar={alCambiar} />)
    await userEvent.click(screen.getByRole('radio', { name: '4 de 5' }))
    expect(alCambiar).toHaveBeenLastCalledWith(null)
  })
})
