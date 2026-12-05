import { chooseOption } from '@/test/select'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  PatientConsentDialog,
  PatientConsentSummary,
} from './PatientConsentDialog'

afterEach(async () => {
  // El modal programa su enfoque inicial (80 ms + animaciones); se espera a que termine.
  await new Promise((resolve) => window.setTimeout(resolve, 700))
  cleanup()
  vi.unstubAllGlobals()
})

function renderDialog(onClose = vi.fn()) {
  const bodies: FormData[] = []
  vi.stubGlobal(
    'fetch',
    vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      if (init?.body instanceof FormData) bodies.push(init.body)
      return new Response(JSON.stringify({ id: 'consent-1' }), {
        status: 201,
        headers: { 'Content-Type': 'application/json' },
      })
    }),
  )
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <PatientConsentDialog
        patientId="patient-1"
        treatments={[
          { id: 't-1', label: 'Atorvastatina' },
          { id: 't-2', label: 'Losartán' },
        ]}
        onClose={onClose}
      />
    </QueryClientProvider>,
  )
  return { bodies, onClose }
}

describe('PatientConsentDialog', () => {
  it('pide tratamiento, canal, forma de pago, evidencia y fin del consentimiento', () => {
    renderDialog()
    expect(screen.getByLabelText('Tratamiento')).toBeInTheDocument()
    expect(screen.getByLabelText('Canal')).toBeInTheDocument()
    expect(screen.getByLabelText('Forma de Pago')).toBeInTheDocument()
    expect(screen.getByLabelText('Fin del Consentimiento')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Adjuntar imagen o PDF' }),
    ).toBeInTheDocument()
  })

  it('exige elegir un tratamiento: sin él no guarda y avisa', async () => {
    const { bodies } = renderDialog()
    const user = userEvent.setup()
    await user.click(
      screen.getByRole('button', { name: 'Registrar Consentimiento' }),
    )
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Selecciona un tratamiento.',
    )
    expect(bodies).toHaveLength(0)
  })

  it('envía todo en un formulario con el archivo de evidencia', async () => {
    const { bodies, onClose } = renderDialog()
    const user = userEvent.setup()
    await chooseOption(user, screen.getByLabelText('Tratamiento'), 't-2')
    await chooseOption(user, screen.getByLabelText('Forma de Pago'), 'card')
    await user.type(
      screen.getByLabelText('Fin del Consentimiento'),
      '2099-12-31',
    )
    const file = new File(['firma'], 'firma.png', { type: 'image/png' })
    await user.upload(screen.getByLabelText('Adjuntar evidencia'), file)
    expect(screen.getByText('firma.png')).toBeInTheDocument()
    await user.click(
      screen.getByRole('button', { name: 'Registrar Consentimiento' }),
    )

    await waitFor(() => expect(bodies).toHaveLength(1))
    const body = bodies[0]!
    expect(body.get('granted')).toBe('true')
    expect(body.get('channel')).toBe('whatsapp')
    expect(body.get('treatmentId')).toBe('t-2')
    expect(body.get('paymentMethod')).toBe('card')
    expect(body.get('validUntil')).toBe('2099-12-31')
    expect((body.get('evidence_file') as File).name).toBe('firma.png')
    await waitFor(() => expect(onClose).toHaveBeenCalled())
  })
})

describe('PatientConsentSummary', () => {
  function renderSummary(consents: unknown[], reminderConsent = false) {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(JSON.stringify({ data: consents }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          }),
      ),
    )
    render(
      <QueryClientProvider
        client={
          new QueryClient({ defaultOptions: { queries: { retry: false } } })
        }
      >
        <PatientConsentSummary
          patientId="patient-1"
          reminderConsent={reminderConsent}
        />
      </QueryClientProvider>,
    )
  }

  const consent = (patch: Record<string, unknown>) => ({
    id: 'c-1',
    granted: true,
    channel: 'email',
    evidence: null,
    treatmentId: 't-1',
    treatmentName: 'Algho',
    validUntil: '2099-12-31',
    paymentMethod: 'cash',
    evidenceFileName: 'firma.png',
    hasEvidenceFile: true,
    recordedAt: '2026-12-05T15:00:00.000Z',
    recordedByName: 'Ana',
    ...patch,
  })

  it('muestra el estado y los detalles del último consentimiento', async () => {
    renderSummary([consent({})])
    expect(await screen.findByText('Consentimiento otorgado')).toBeVisible()
    expect(screen.getByText('Algho')).toBeVisible()
    expect(screen.getByText('Gmail')).toBeVisible()
    expect(screen.getByText('Efectivo')).toBeVisible()
    expect(screen.getByText(/Hasta el/)).toBeVisible()
    expect(
      screen.getByRole('button', { name: /Ver evidencia \(firma\.png\)/ }),
    ).toBeVisible()
  })

  it('si no se marcó el check lo muestra como rechazado', async () => {
    renderSummary([consent({ granted: false })])
    expect(await screen.findByText('Consentimiento rechazado')).toBeVisible()
  })

  it('sin registros y sin consentimiento guardado dice «Sin consentimiento»', async () => {
    renderSummary([])
    expect(await screen.findByText('Sin consentimiento')).toBeVisible()
  })
})
