import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Boton, Campo, Chip, IndicadorGuardado, PuntoPaso } from '.'

describe('componentes base', () => {
  it('Campo calculado no se puede escribir', async () => {
    render(<Campo etiqueta="Meses de pista" calculado value="2.5" onChange={() => {}} />)
    const control = screen.getByLabelText('Meses de pista')
    expect(control).toHaveAttribute('readonly')
    await userEvent.type(control, '9')
    expect(control).toHaveValue('2.5')
  })

  it('Campo editable acepta texto y liga etiqueta, ayuda y error', async () => {
    render(<Campo etiqueta="Pasión" ayuda="Lo que harías gratis" error="Escribe algo" />)
    const control = screen.getByLabelText('Pasión')
    await userEvent.type(control, 'Cocinar')
    expect(control).toHaveValue('Cocinar')
    expect(control).toHaveAttribute('aria-invalid', 'true')
    expect(control).toHaveAccessibleDescription(/Lo que harías gratis.*Escribe algo/)
  })

  it('Campo de contraseña: el ojito la muestra y la vuelve a ocultar (OT-20)', async () => {
    render(<Campo etiqueta="Contraseña" type="password" defaultValue="secreta" />)
    const caja = screen.getByLabelText('Contraseña')
    expect(caja).toHaveAttribute('type', 'password')
    await userEvent.click(screen.getByRole('button', { name: 'Mostrar contraseña' }))
    expect(caja).toHaveAttribute('type', 'text')
    expect(screen.getByRole('button', { name: 'Ocultar contraseña' })).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(screen.getByRole('button', { name: 'Ocultar contraseña' }))
    expect(caja).toHaveAttribute('type', 'password')
  })

  it('Campo obligatorio muestra asterisco sin cambiar su nombre accesible', () => {
    render(<Campo etiqueta="Correo" required />)
    expect(screen.getByText('*')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Correo' })).toBeRequired()
  })

  it('Campo multilínea usa textarea', () => {
    render(<Campo etiqueta="Conclusión" multilinea />)
    expect(screen.getByLabelText('Conclusión').tagName).toBe('TEXTAREA')
  })

  it('Botón principal tiene su clase y por defecto no envía formularios', () => {
    render(<Boton variante="principal">Agregar dolor</Boton>)
    const b = screen.getByRole('button', { name: 'Agregar dolor' })
    expect(b).toHaveClass('boton--principal')
    expect(b).toHaveAttribute('type', 'button')
  })

  it('Chip siempre muestra su texto', () => {
    render(<Chip tono="exito">Se paga</Chip>)
    expect(screen.getByText('Se paga')).toHaveClass('chip--exito')
  })

  it('PuntoPaso anuncia su estado en texto', () => {
    render(<PuntoPaso estado="en_progreso" />)
    expect(screen.getByRole('img', { name: 'En progreso' })).toBeInTheDocument()
  })

  it('IndicadorGuardado dice qué hacer si falla', () => {
    render(<IndicadorGuardado estado="error" />)
    expect(screen.getByRole('alert')).toHaveTextContent('vuelve a intentar')
  })
})
