import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { ControlGuardado } from './ControlGuardado'

describe('ControlGuardado con texto que crece (OT-15)', () => {
  it('es una caja de varias líneas que arranca en un renglón y no se corta', () => {
    render(<ControlGuardado tipo="area" crece etiqueta="Dolor" etiquetaOculta valor="Cursos sin expertos" alGuardar={() => {}} />)
    const caja = screen.getByLabelText('Dolor')
    expect(caja.tagName).toBe('TEXTAREA')
    expect(caja).toHaveAttribute('rows', '1')
    expect(caja).toHaveClass('campo__control--crece')
  })

  it('Enter guarda el texto; Mayús+Enter salta de renglón sin guardar', async () => {
    const alGuardar = vi.fn()
    render(<ControlGuardado tipo="area" crece etiqueta="¿Qué ya intentó?" etiquetaOculta valor={null} alGuardar={alGuardar} />)
    const caja = screen.getByLabelText('¿Qué ya intentó?')
    await userEvent.type(caja, 'Cursos en línea{Shift>}{Enter}{/Shift}tutoriales')
    expect(caja).toHaveValue('Cursos en línea\ntutoriales')
    expect(alGuardar).not.toHaveBeenCalled()
    await userEvent.type(caja, '{Enter}')
    expect(alGuardar).toHaveBeenCalledWith('Cursos en línea\ntutoriales')
    expect(caja).not.toHaveFocus()
  })

  it('sin «crece» el área sigue igual (3 renglones, Enter escribe)', async () => {
    render(<ControlGuardado tipo="area" etiqueta="Pasión" valor={null} alGuardar={() => {}} />)
    const caja = screen.getByLabelText('Pasión')
    expect(caja).toHaveAttribute('rows', '3')
    await userEvent.type(caja, 'a{Enter}b')
    expect(caja).toHaveValue('a\nb')
  })
})
