import { chooseOption } from '@/test/select'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CompanyForm } from './CompanyForm'
import {
  emptyTransferDetails,
  type CompanyFormValues,
} from '@/schemas/company'
import type { components } from '@/lib/api-types'
import { emptySchedule } from '@/schemas/schedule'

// El formulario es pesado: con toda la suite en paralelo supera el límite por defecto.
vi.setConfig({ testTimeout: 20_000 })

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

function meResponse(): components['schemas']['Me'] {
  return {
    user: { id: 'user-1', name: 'Usuario', email: 'user@example.test' },
    organization: {
      id: 'org-1',
      name: 'Farmacia Demo',
      googleMapsApiKey: null,
      appliesCedula: true,
      requiresCourier: false,
      transferDetails: null,
    },
    allBranches: true,
    roleId: null,
    roleName: null,
    isPlatformOwner: true,
    branches: [],
    permissions: [],
    menu: [],
  }
}

function renderForm(onSave: (values: CompanyFormValues) => Promise<void>) {
  vi.stubGlobal(
    'fetch',
    vi.fn(
      async () =>
        new Response(JSON.stringify(meResponse()), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
    ),
  )
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  render(
    <QueryClientProvider client={client}>
      <CompanyForm
        linkToken="company-token"
        onSave={onSave}
        onCancel={() => undefined}
      />
    </QueryClientProvider>,
  )
}

describe('CompanyForm', () => {
  it('genera un PIN y previsualiza los links con el token de la compañía', async () => {
    renderForm(vi.fn(async () => undefined))
    const user = userEvent.setup()
    const pin = screen.getByLabelText<HTMLInputElement>('PIN')

    expect(pin.value).toMatch(/^\d{6}$/)
    await user.type(screen.getByLabelText('Dominio'), 'farmacia.test')

    expect(
      screen.getByLabelText<HTMLInputElement>('Link para registrarse').value,
    ).toBe('https://farmacia.test/registro?empresa=company-token')
    expect(
      screen.getByLabelText<HTMLInputElement>('Link para iniciar sesión').value,
    ).toBe('https://farmacia.test/acceso?empresa=company-token')
  })

  it('envía la información básica, el PIN y el dominio normalizado', async () => {
    const onSave = vi.fn(async (values: CompanyFormValues) => {
      void values
    })
    renderForm(onSave)
    const user = userEvent.setup()

    await user.type(screen.getByLabelText('Nombre'), 'Farmacia Los Valles')
    await user.type(
      screen.getByLabelText('Correo electrónico'),
      'Contacto@Farmacia.com',
    )
    await user.type(screen.getByLabelText('Dominio'), 'https://farmacia.com/')
    await chooseOption(user, screen.getByLabelText('Estado'), 'inactive')
    const pin = screen.getByLabelText<HTMLInputElement>('PIN').value
    await user.click(screen.getByRole('tab', { name: 'Horario' }))
    await chooseOption(
      user,
      screen.getByLabelText('Lunes: entrada (hora)'),
      '8',
    )
    await user.click(screen.getByRole('button', { name: 'Crear Compañía' }))

    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith({
        name: 'Farmacia Los Valles',
        email: 'contacto@farmacia.com',
        logo: '',
        status: 'inactive',
        pin,
        domain: 'https://farmacia.com',
        address: '',
        sector: '',
        latitude: '',
        longitude: '',
        phone: '',
        ownerName: '',
        industry: '',
        type: '',
        city: '',
        state: '',
        employeeCount: '',
        description: '',
        linkedinUrl: '',
        googleMapsApiKey: '',
        appliesCedula: true,
        requiresCourier: false,
        transferDetails: emptyTransferDetails,
        businessHours: {
          ...emptySchedule(),
          mon: { open: true, from: '08:00', to: '17:00' },
        },
      }),
    )
  })

  it('en Configuración se puede desactivar «Aplica cédula» y se envía en el guardado', async () => {
    const onSave = vi.fn(async (values: CompanyFormValues) => {
      void values
    })
    renderForm(onSave)
    const user = userEvent.setup()

    await user.type(screen.getByLabelText('Nombre'), 'Farmacia Los Valles')
    await user.type(
      screen.getByLabelText('Correo electrónico'),
      'contacto@farmacia.com',
    )
    await user.type(screen.getByLabelText('Dominio'), 'https://farmacia.com/')
    await user.click(screen.getByRole('tab', { name: 'Horario' }))
    await chooseOption(
      user,
      screen.getByLabelText('Lunes: entrada (hora)'),
      '8',
    )
    await user.click(screen.getByRole('tab', { name: 'Configuración' }))
    const aplicaCedula = screen.getByRole('switch', { name: 'Aplica cédula' })
    expect(aplicaCedula).toHaveAttribute('aria-checked', 'true')
    await user.click(aplicaCedula)
    expect(aplicaCedula).toHaveAttribute('aria-checked', 'false')
    await user.click(screen.getByRole('button', { name: 'Crear Compañía' }))

    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith(
        expect.objectContaining({ appliesCedula: false }),
      ),
    )
  })

  it('exige el horario: sin días abiertos no guarda y muestra la pestaña Horario', async () => {
    const onSave = vi.fn(async (values: CompanyFormValues) => {
      void values
    })
    renderForm(onSave)
    const user = userEvent.setup()

    await user.type(screen.getByLabelText('Nombre'), 'Farmacia Los Valles')
    await user.type(
      screen.getByLabelText('Correo electrónico'),
      'contacto@farmacia.com',
    )
    await user.type(screen.getByLabelText('Dominio'), 'https://farmacia.com/')
    await user.click(screen.getByRole('button', { name: 'Crear Compañía' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Indica el horario',
    )
    expect(onSave).not.toHaveBeenCalled()
  })
})
