import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { ListaContada } from './ListaContada'

const elementos = [
  { id: '1', texto: 'Arreglo aparatos de mis vecinos' },
  { id: '2', texto: 'Veo videos de refrigeración' },
]

describe('ListaContada (OT-17, D-050)', () => {
  it('muestra cuántas lleva contra la meta del libro', () => {
    render(<ListaContada titulo="Evidencias" meta={3} elementos={elementos} alAgregar={vi.fn()} alArchivar={vi.fn()} etiquetaNueva="Nueva evidencia" />)
    expect(screen.getByText('2 de 3')).toHaveClass('chip--neutro')
  })

  it('al llegar a la meta el contador se marca como logrado', () => {
    render(<ListaContada titulo="Evidencias" meta={2} elementos={elementos} alAgregar={vi.fn()} alArchivar={vi.fn()} etiquetaNueva="Nueva evidencia" />)
    expect(screen.getByText('2 de 2')).toHaveClass('chip--exito')
  })

  it('Enter agrega sin espacios sobrantes y limpia la caja', async () => {
    const alAgregar = vi.fn().mockResolvedValue(undefined)
    render(<ListaContada titulo="Evidencias" meta={3} elementos={elementos} alAgregar={alAgregar} alArchivar={vi.fn()} etiquetaNueva="Nueva evidencia" />)
    const caja = screen.getByLabelText('Nueva evidencia')
    await userEvent.type(caja, '  Hablo una hora de compresores {Enter}')
    expect(alAgregar).toHaveBeenCalledWith('Hablo una hora de compresores')
    expect(caja).toHaveValue('')
  })

  it('no agrega una repetida (mayúsculas o espacios) y avisa', async () => {
    const alAgregar = vi.fn()
    render(<ListaContada titulo="Evidencias" meta={3} elementos={elementos} alAgregar={alAgregar} alArchivar={vi.fn()} etiquetaNueva="Nueva evidencia" />)
    await userEvent.type(screen.getByLabelText('Nueva evidencia'), ' VEO videos de refrigeración{Enter}')
    expect(alAgregar).not.toHaveBeenCalled()
    expect(screen.getByText('Ya la tienes en la lista.')).toBeInTheDocument()
  })
})
