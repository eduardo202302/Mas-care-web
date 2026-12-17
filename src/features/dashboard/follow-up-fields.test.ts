import { describe, expect, it } from 'vitest'
import {
  followUpBody,
  followUpDefaults,
  snapToQuarter,
  missingFollowUpFields,
  formatElapsed,
  pickupProblem,
} from './follow-up-fields'
import { emptySchedule } from '@/schemas/schedule'

describe('follow-up fields', () => {
  it('cancelado requires channel, person and note', () => {
    expect(missingFollowUpFields('cancelado', { channel: 'call' })).toEqual([
      'contact_name',
      'note',
    ])
  })

  it('avisado does not require a note; preparado requires nothing', () => {
    expect(
      missingFollowUpFields('avisado', {
        channel: 'call',
        contact_name: 'Ana',
      }),
    ).toEqual([])
    expect(missingFollowUpFields('preparado', {})).toEqual([])
  })

  it('preparado takes only an optional note, no pickup date; mensajero only a note', () => {
    expect(missingFollowUpFields('preparado', { note: 'x' })).toEqual([])
    const body = followUpBody('preparado', {
      pickup_at: '2026-11-30T15:30',
      channel: 'call',
      note: 'Listo',
    })
    expect(body).toEqual({ note: 'Listo' })
    expect(missingFollowUpFields('entregado_mensajero', {})).toEqual([])
  })

  it('el tipo de entrega es opcional y solo viaja si está lleno', () => {
    for (const state of [
      'preparado',
      'entregado_mensajero',
      'entregado',
      'entregado_domicilio',
      'entregado_cliente',
    ] as const) {
      expect(
        missingFollowUpFields(state, { delivered_by: 'Luis' }),
      ).toEqual([])
    }
    expect(
      followUpBody('preparado', { delivery_type: 'mensajero', note: 'Ok' }),
    ).toEqual({ delivery_type: 'mensajero', note: 'Ok' })
    expect(followUpBody('entregado_mensajero', { delivery_type: '' })).toEqual(
      {},
    )
  })

  it('retiro cliente takes an optional pickup date and time', () => {
    expect(missingFollowUpFields('entregado', {})).toEqual([])
    const body = followUpBody('entregado', {
      pickup_at: '2026-11-30T15:30',
      channel: 'call',
    })
    expect(body.pickup_on).toBe('2026-11-30')
    expect(new Date(body.pickup_at as string).getTime()).toBe(
      new Date('2026-11-30T15:30').getTime(),
    )
  })

  it('domicilio requires who delivers and sends date and time', () => {
    expect(missingFollowUpFields('entregado_domicilio', {})).toEqual([
      'delivered_by',
    ])
    const body = followUpBody('entregado_domicilio', {
      delivered_by: 'Luis',
      delivered_at: '2026-11-25T14:30',
    })
    expect(body.delivered_on).toBe('2026-11-25')
    expect(new Date(body.delivered_at as string).getTime()).toBe(
      new Date('2026-11-25T14:30').getTime(),
    )
  })

  it('entregado cliente toma la fecha y hora actuales sin pedirlas', () => {
    const now = new Date(2026, 10, 25, 9, 5)
    expect(followUpDefaults('entregado_cliente', now)).toEqual({})
    const body = followUpBody('entregado_cliente', { note: 'Ok' }, now)
    expect(body.note).toBe('Ok')
    expect(body.delivered_on).toBe('2026-11-25')
    expect(body.delivered_at).toBe(now.toISOString())
  })

  it('suggests nothing for preparado, now + 4h for retiro cliente and now for domicilio', () => {
    const now = new Date(2026, 10, 25, 9, 5)
    expect(followUpDefaults('entregado_domicilio', now)).toEqual({
      delivered_at: '2026-11-25T09:00',
    })
    expect(followUpDefaults('preparado', now)).toEqual({})
    expect(followUpDefaults('entregado', now)).toEqual({
      pickup_at: '2026-11-25T13:00',
    })
  })

  it('snaps a date and time to the nearest quarter hour', () => {
    expect(snapToQuarter('2026-11-25T13:07')).toBe('2026-11-25T13:00')
    expect(snapToQuarter('2026-11-25T13:08')).toBe('2026-11-25T13:15')
    expect(snapToQuarter('2026-11-25T23:55')).toBe('2026-11-26T00:00')
    expect(snapToQuarter('')).toBe('')
  })

  it('compra externa requires pharmacy, date, quantity and person', () => {
    expect(missingFollowUpFields('compra_externa', { note: 'x' })).toEqual([
      'pharmacy',
      'purchased_on',
      'quantity',
      'contact_name',
    ])
  })

  it('builds the body with only the fields of the state, trimmed', () => {
    expect(
      followUpBody('compra_externa', {
        pharmacy: ' Inti ',
        purchased_on: '2026-11-20',
        quantity: '30',
        contact_name: 'Ana',
        note: '',
        channel: 'call',
      }),
    ).toEqual({
      pharmacy: 'Inti',
      purchased_on: '2026-11-20',
      quantity: 30,
      contact_name: 'Ana',
    })
  })

  it('formats elapsed time as days, hours and minutes', () => {
    expect(formatElapsed(0)).toBe('0 minutos')
    expect(formatElapsed(61 * 60000)).toBe('1 hora, 1 minuto')
    expect(formatElapsed((2 * 1440 + 3 * 60 + 15) * 60000)).toBe(
      '2 días, 3 horas, 15 minutos',
    )
    expect(formatElapsed(-(1440 + 5) * 60000)).toBe('1 día, 0 horas, 5 minutos')
  })

  it('valida la recogida contra el horario de la sucursal o la compañía', () => {
    const schedule = emptySchedule()
    schedule.mon = { open: true, from: '08:00', to: '17:00' }
    const hours = { schedule, source: 'company' as const }
    // 2026-11-30 es lunes y 2026-12-01 martes (cerrado).
    expect(pickupProblem('2026-11-30T12:00', hours)).toBeNull()
    expect(pickupProblem('2026-11-30T17:00', hours)).toBeNull()
    expect(pickupProblem('2026-11-30T17:15', hours)).toBe(
      'La hora de recogida debe estar entre 8:00 AM y 5:00 PM.',
    )
    expect(pickupProblem('2026-12-01T10:00', hours)).toBe(
      'La compañía no abre ese día.',
    )
    expect(pickupProblem('2026-12-01T10:00', null)).toBeNull()
  })

  it('sugiere 4 h después sin pasar del cierre de hoy; si ya cerró, la apertura del siguiente día laborable', () => {
    const schedule = emptySchedule()
    schedule.mon = { open: true, from: '08:00', to: '17:00' }
    schedule.wed = { open: true, from: '09:30', to: '17:00' }
    const hours = { schedule, source: 'branch' as const }
    // 2026-11-30 es lunes.
    expect(
      followUpDefaults('entregado', new Date(2026, 10, 30, 9, 5), hours),
    ).toEqual({ pickup_at: '2026-11-30T13:00' })
    expect(
      followUpDefaults('entregado', new Date(2026, 10, 30, 14, 0), hours),
    ).toEqual({ pickup_at: '2026-11-30T17:00' })
    expect(
      followUpDefaults('entregado', new Date(2026, 10, 30, 17, 30), hours),
    ).toEqual({ pickup_at: '2026-12-02T09:30' })
    expect(
      followUpDefaults('entregado', new Date(2026, 11, 3, 9, 0), hours),
    ).toEqual({ pickup_at: '2026-12-07T08:00' })
  })
})
