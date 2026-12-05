import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ActivityKindMenu, PatientActivityTab } from './PatientActivityTab'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('ActivityKindMenu', () => {
  it('lista los tipos de registro y avisa cuál se eligió', async () => {
    const onSelect = vi.fn()
    render(
      <ActivityKindMenu
        kinds={['note', 'email', 'call', 'task', 'meeting']}
        value={null}
        onSelect={onSelect}
      />,
    )
    const user = userEvent.setup()
    await user.click(
      screen.getByRole('button', { name: /Actividad del paciente/ }),
    )
    expect(
      screen.getAllByRole('menuitem').map((item) => item.textContent),
    ).toEqual([
      expect.stringContaining('Notas'),
      expect.stringContaining('Correos'),
      expect.stringContaining('Llamadas'),
      expect.stringContaining('Tareas'),
      expect.stringContaining('Reuniones'),
    ])

    await user.click(screen.getByRole('menuitem', { name: /Correos/ }))
    expect(onSelect).toHaveBeenCalledWith('email')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })
})

describe('PatientActivityTab', () => {
  it('pide solo las notas cuando se elige «Notas»', async () => {
    const urls: string[] = []
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        urls.push(String(input))
        return new Response(JSON.stringify({ data: [], nextCursor: null }), {
          status: 200,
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
        <PatientActivityTab
          patientId="patient-1"
          kind="note"
          canReadTasks={false}
        />
      </QueryClientProvider>,
    )
    expect(await screen.findByText('Sin notas')).toBeInTheDocument()
    expect(urls.some((url) => url.includes('type=note'))).toBe(true)
  })
})
