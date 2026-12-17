import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { PatientForm } from './PatientForm'
import { api } from '@/lib/http'
import type { components } from '@/lib/api-types'
import type { PatientFormValues } from '@/schemas/patient'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('PatientForm', () => {
  it('pinta los errores por campo devueltos por la API con 400', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(
            JSON.stringify({
              error: {
                code: 'VALIDATION_ERROR',
                message: 'Datos inválidos',
                fields: {
                  fullName: 'Ya existe una ficha con ese nombre.',
                  primaryBranchId: 'La sucursal no está activa.',
                },
              },
            }),
            { status: 400, headers: { 'Content-Type': 'application/json' } },
          ),
      ),
    )
    const onSave = async (values: PatientFormValues) => {
      await api<unknown>('/api/v1/patients', {
        method: 'POST',
        body: JSON.stringify(values),
      })
    }
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })
    render(
      <QueryClientProvider client={client}>
        <PatientForm
          branches={[{ id: 'branch-1', name: 'Centro' }]}
          onSave={onSave}
          onCancel={() => undefined}
        />
      </QueryClientProvider>,
    )
    const user = userEvent.setup()
    await user.type(screen.getByLabelText('Nombre Completo'), 'Paciente Demo')
    for (const [label, value] of [
      ['Cédula o Pasaporte', '00112345673'],
      ['WhatsApp', '8095551234'],
      ['Correo Electrónico', 'demo@correo.com'],
      ['Dirección', 'Calle 1'],
      ['Provincia', 'Distrito'],
      ['Ciudad', 'Santo Domingo'],
      ['Sector', 'Centro'],
      ['Zona', 'Naco'],
    ] as const)
      await user.type(screen.getByLabelText(label), value)
    fireEvent.change(screen.getByLabelText('Fecha de Nacimiento'), {
      target: { value: '1990-01-01' },
    })
    await user.click(screen.getByLabelText('Sucursal'))
    await user.click(await screen.findByRole('option', { name: 'Centro' }))
    await user.click(screen.getByRole('button', { name: 'Crear Paciente' }))
    expect(
      await screen.findByText('Ya existe una ficha con ese nombre.'),
    ).toBeInTheDocument()
    expect(screen.getByText('La sucursal no está activa.')).toBeInTheDocument()
    expect(screen.getByLabelText('Nombre Completo')).toHaveAttribute(
      'aria-invalid',
      'true',
    )
  })
})

describe('PatientForm (alta)', () => {
  it('exige solo nombre, documento y WhatsApp en los datos (nacimiento, correo y ubicación son opcionales)', async () => {
    const onSave = vi.fn()
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })
    render(
      <QueryClientProvider client={client}>
        <PatientForm
          branches={[{ id: 'branch-1', name: 'Centro' }]}
          onSave={onSave}
          onCancel={() => undefined}
        />
      </QueryClientProvider>,
    )
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Crear Paciente' }))
    expect((await screen.findAllByText('Campo requerido.')).length).toBe(3)
    expect(onSave).not.toHaveBeenCalled()
  })
})

describe('PatientForm (direcciones)', () => {
  it('permite varias direcciones y elegir cuál es la principal', async () => {
    const onSave = vi.fn(async (values: PatientFormValues) => {
      void values
      return 'patient-1'
    })
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })
    render(
      <QueryClientProvider client={client}>
        <PatientForm
          branches={[{ id: 'branch-1', name: 'Centro' }]}
          onSave={onSave}
          onCancel={() => undefined}
        />
      </QueryClientProvider>,
    )
    const user = userEvent.setup()
    await user.type(screen.getByLabelText('Nombre Completo'), 'Paciente Demo')
    for (const [label, value] of [
      ['Cédula o Pasaporte', '00112345673'],
      ['WhatsApp', '8095551234'],
      ['Dirección', 'Calle 1'],
    ] as const)
      await user.type(screen.getByLabelText(label), value)
    fireEvent.change(screen.getByLabelText('Fecha de Nacimiento'), {
      target: { value: '1990-01-01' },
    })
    await user.click(screen.getByLabelText('Sucursal'))
    await user.click(await screen.findByRole('option', { name: 'Centro' }))

    await user.type(screen.getByLabelText('Título'), 'Casa')
    expect(screen.getByText('Casa')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Agregar dirección' }))
    const [, second] = screen.getAllByLabelText('Dirección')
    await user.type(second!, 'Calle 2')
    const [, secondName] = screen.getAllByLabelText('Título')
    await user.type(secondName!, 'Oficina')
    expect(screen.getByRole('button', { name: 'Dirección 2' })).toHaveTextContent(
      'Oficina',
    )
    await user.click(
      screen.getByRole('button', { name: 'Marcar como principal' }),
    )
    await user.click(screen.getByRole('button', { name: 'Crear Paciente' }))

    await waitFor(() => expect(onSave).toHaveBeenCalled())
    const saved = onSave.mock.calls[0]![0]
    expect(saved.address).toBe('Calle 2')
    expect(saved.title).toBe('Oficina')
    expect(saved.additionalAddresses).toEqual([
      expect.objectContaining({ address: 'Calle 1', title: 'Casa' }),
    ])
  })
})

describe('PatientForm (direcciones plegables)', () => {
  it('cada dirección adicional se abre y se cierra solo cuando el usuario lo pide', async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })
    render(
      <QueryClientProvider client={client}>
        <PatientForm
          branches={[{ id: 'branch-1', name: 'Centro' }]}
          onSave={vi.fn()}
          onCancel={() => undefined}
        />
      </QueryClientProvider>,
    )
    const user = userEvent.setup()
    expect(screen.queryByLabelText('2 en total')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Agregar dirección' }))
    expect(screen.getByLabelText('2 en total')).toBeInTheDocument()
    const header = screen.getByRole('button', { name: 'Dirección 2' })
    expect(header).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getAllByLabelText('Dirección')).toHaveLength(2)

    await user.click(header)
    expect(header).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getAllByLabelText('Dirección')).toHaveLength(1)

    await user.click(header)
    expect(header).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getAllByLabelText('Dirección')).toHaveLength(2)
  })
})

describe('PatientForm (edición)', () => {
  it('deshabilita Guardar Cambios hasta que se modifica un campo y vuelve a deshabilitarse al revertir', async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })
    render(
      <QueryClientProvider client={client}>
        <PatientForm
          branches={[{ id: 'branch-1', name: 'Centro' }]}
          patient={
            {
              id: 'patient-1',
              fullName: 'Ana Pérez',
              primaryBranchId: 'branch-1',
              documentId: '00112345673',
              birthDate: null,
              phone: '8095551234',
              phoneHasWhatsapp: true,
              email: null,
              addressDetails: null,
              preferredChannel: 'whatsapp',
              careNotes: null,
              responsibleUserId: null,
            } as unknown as components['schemas']['Patient']
          }
          onSave={vi.fn()}
          onCancel={() => undefined}
        />
      </QueryClientProvider>,
    )
    const user = userEvent.setup()
    const save = screen.getByRole('button', { name: 'Guardar Cambios' })
    expect(save).toBeDisabled()
    await user.type(screen.getByLabelText('Nombre Completo'), 'x')
    expect(save).toBeEnabled()
    await user.type(screen.getByLabelText('Nombre Completo'), '{Backspace}')
    expect(save).toBeDisabled()
  })
})
