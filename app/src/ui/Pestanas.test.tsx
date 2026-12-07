import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { Pestanas, usePestanaEnUrl, type Pestana } from '.'

const PESTANAS: Pestana[] = [
  { id: 'uno', etiqueta: 'Habilidades', avance: '2 de 2', completa: true },
  { id: 'dos', etiqueta: 'Tres personas', avance: '0 de 3' },
  { id: 'tres', etiqueta: 'Tu pasión', avance: '1 de 3' },
]

function Ejemplo() {
  const [activa, irA] = usePestanaEnUrl(PESTANAS.map((p) => p.id))
  const lugar = useLocation()
  return (
    <>
      <Pestanas pestanas={PESTANAS} activa={activa} alCambiar={irA} etiqueta="Partes del paso">
        <p>Contenido {activa}</p>
      </Pestanas>
      <output data-testid="url">{lugar.search}</output>
    </>
  )
}

const montar = (url = '/paso-1') =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <Ejemplo />
    </MemoryRouter>,
  )

describe('Pestanas (una cosa por pantalla, D-063)', () => {
  it('muestra solo la parte activa, con avance y marca de completa', () => {
    montar()
    expect(screen.getByRole('tablist', { name: 'Partes del paso' })).toBeInTheDocument()
    expect(screen.getAllByRole('tab')).toHaveLength(3)
    expect(screen.getByRole('tab', { name: /Habilidades.*completa/ })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Contenido uno')
    expect(screen.getByText('0 de 3')).toBeInTheDocument()
  })

  it('al hacer clic cambia de parte y la guarda en la dirección', async () => {
    montar()
    await userEvent.click(screen.getByRole('tab', { name: /Tu pasión/ }))
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Contenido tres')
    expect(screen.getByTestId('url')).toHaveTextContent('?parte=tres')
  })

  it('al recargar con ?parte= abre esa parte; una parte inventada abre la primera', () => {
    montar('/paso-1?parte=dos')
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Contenido dos')
  })

  it('una parte que no existe abre la primera', () => {
    montar('/paso-1?parte=nada')
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Contenido uno')
  })

  it('«Siguiente» lleva a la parte que sigue y no aparece en la última', async () => {
    montar('/paso-1?parte=dos')
    await userEvent.click(screen.getByRole('button', { name: /Siguiente: Tu pasión/ }))
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Contenido tres')
    expect(screen.queryByRole('button', { name: /Siguiente/ })).not.toBeInTheDocument()
  })

  it('teclado: flechas, Inicio y Fin mueven el foco y la parte (solo la activa es tabulable)', async () => {
    montar()
    const tabs = screen.getAllByRole('tab')
    expect(tabs.map((t) => t.tabIndex)).toEqual([0, -1, -1])
    tabs[0].focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: /Tres personas/ })).toHaveFocus()
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Contenido dos')
    await userEvent.keyboard('{End}')
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Contenido tres')
    await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Contenido uno')
    await userEvent.keyboard('{ArrowLeft}{Home}')
    expect(screen.getByRole('tab', { name: /Habilidades/ })).toHaveFocus()
  })
})
