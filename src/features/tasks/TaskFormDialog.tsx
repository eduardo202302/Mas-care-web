import { Select } from '@/components/ui/Select'
import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { BellRing, ClipboardList, Plus, UserCheck } from 'lucide-react'
import { Dialog, createDialogHeader } from '@/components/ui/Dialog'
import { Button } from '@/components/ui/Button'
import { DateTime12Field } from '@/components/ui/DateTime12Field'
import { TextField } from '@/components/ui/TextField'
import { TextAreaField } from '@/components/ui/TextAreaField'
import { FormActions } from '@/components/ui/FormActions'
import { ModalSection } from '@/components/ui/ModalSection'
import { api } from '@/lib/http'
import type { paths } from '@/lib/api-types'
import {
  taskPriorityLabels,
  taskPriorities,
  taskReminderOptions,
  type TaskCustomType,
  type TaskPriority,
} from '@/lib/operations'
import { useUiStore } from '@/stores/ui-store'
import { taskControl as control, todayStartInput } from './task-form-utils'
import { TASK_TYPES_KEY, TaskTypesDialog } from './TaskTypesDialog'

type PatientList =
  paths['/api/v1/patients']['get']['responses'][200]['content']['application/json']
type UserList =
  paths['/api/v1/users']['get']['responses'][200]['content']['application/json']

export type TaskTreatmentOption = {
  id: string
  label: string
}

export function TaskFormDialog({
  patientId: presetPatientId,
  treatmentId: presetTreatmentId,
  treatmentOptions = [],
  cycleId,
  branchId: presetBranchId,
  treatmentLabel,
  patientName,
  isAlert = false,
  onClose,
  onCreated,
}: {
  isAlert?: boolean
  patientId?: string
  treatmentId?: string
  cycleId?: string
  treatmentLabel?: string
  patientName?: string
  treatmentOptions?: TaskTreatmentOption[]
  branchId?: string | null
  onClose: () => void
  onCreated?: (patientId: string | null) => void
}) {
  const queryClient = useQueryClient()
  const activeBranchId = useUiStore((state) => state.activeBranchId)
  const [customTypeId, setCustomTypeId] = useState('')
  const [typesOpen, setTypesOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [dueAt, setDueAt] = useState('')
  const [priority, setPriority] = useState<TaskPriority | ''>('')
  const [reminderMinutesBefore, setReminderMinutesBefore] = useState('')
  const [assignedTo, setAssignedTo] = useState('')
  const [patientId, setPatientId] = useState(presetPatientId ?? '')
  const [treatmentId, setTreatmentId] = useState(presetTreatmentId ?? '')
  const [branchId, setBranchId] = useState(
    presetBranchId ?? activeBranchId ?? '',
  )

  const patients = useQuery({
    queryKey: ['patients', 'task-picker'],
    queryFn: () =>
      api<PatientList>('/api/v1/patients?archived=false&limit=100'),
    enabled: !presetPatientId,
  })
  const users = useQuery({
    queryKey: ['users', { limit: 100 }],
    queryFn: () => api<UserList>('/api/v1/users?limit=100'),
  })

  const customTypes = useQuery({
    queryKey: TASK_TYPES_KEY,
    queryFn: () =>
      api<{ data: TaskCustomType[] }>('/api/v1/tasks/custom-types'),
  })

  function createBody() {
    return {
      type: 'other' as const,
      ...(isAlert ? { is_alert: true } : { custom_type_id: customTypeId }),
      title: title.trim(),
      ...(description.trim() ? { description: description.trim() } : {}),
      due_at: new Date(dueAt).toISOString(),
      priority: priority as TaskPriority,
      ...(reminderMinutesBefore
        ? { reminder_minutes_before: Number(reminderMinutesBefore) }
        : {}),
      ...(assignedTo ? { assigned_to: assignedTo } : {}),
      ...(patientId ? { patient_id: patientId } : {}),
      ...(treatmentId ? { treatment_id: treatmentId } : {}),
      ...(cycleId ? { cycle_id: cycleId } : {}),
      ...(branchId ? { branch_id: branchId } : {}),
    }
  }

  const create = useMutation({
    mutationFn: () =>
      api('/api/v1/tasks', {
        method: 'POST',
        body: JSON.stringify(createBody()),
      }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['tasks'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
        queryClient.invalidateQueries({
          queryKey: ['patients', patientId || presetPatientId, 'activities'],
        }),
      ])
      onCreated?.(patientId || presetPatientId || null)
      onClose()
    },
  })

  const selectedPatient = patients.data?.data.find(
    (patient) => patient.id === patientId,
  )

  return (
    <>
      <Dialog
        {...(treatmentLabel
          ? {
              titleStyle: { color: '#000', fontSize: '0.9rem' },
              titleAside: treatmentLabel,
              description: patientName,
              descriptionClassName:
                'font-display text-lg font-semibold text-emerald-800',
            }
          : createDialogHeader(true))}
        title={isAlert ? 'Crear Alerta' : 'Crear Tarea'}
        icon={
          isAlert ? (
            <BellRing className="size-5" />
          ) : (
            <ClipboardList className="size-5" />
          )
        }
        compactHeader
        bodyClassName="pt-3"
        onClose={onClose}
      >
        <form
          className="grid gap-5"
          onSubmit={(event) => {
            event.preventDefault()
            if (
              !title.trim() ||
              (!isAlert && !customTypeId) ||
              !priority ||
              !dueAt.includes('T') ||
              create.isPending
            )
              return
            create.mutate()
          }}
        >
          <ModalSection
            icon={
              isAlert ? (
                <BellRing className="size-4" />
              ) : (
                <ClipboardList className="size-4" />
              )
            }
            title={isAlert ? 'Detalles de la Alerta' : 'Detalles de la Tarea'}
          >
            <TextField
              label="Título"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={200}
              required
              placeholder={
                isAlert
                  ? 'Volver a llamar al paciente'
                  : 'Llamar para confirmar retiro'
              }
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div
                className={
                  isAlert ? 'hidden' : 'grid content-start gap-1.5'
                }
              >
                <div className="flex h-5 items-center gap-1.5">
                  <span className="text-ink text-sm font-medium after:ml-0.5 after:text-red-600 after:content-['*']">
                    Tipo
                  </span>
                  <Button
                    type="button"
                    variant="circle"
                    aria-label="Administrar tipos de tarea"
                    title="Administrar tipos de tarea"
                    onClick={() => setTypesOpen(true)}
                  >
                    <Plus className="size-4" />
                  </Button>
                </div>
                <Select
                  aria-label="Tipo"
                  value={customTypeId}
                  onChange={(event) => setCustomTypeId(event.target.value)}
                  className={control}
                  required={!isAlert}
                >
                  <option value="" disabled>
                    Selecciona un tipo
                  </option>
                  {(customTypes.data?.data ?? []).map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </Select>
              </div>
              <label className={isAlert ? 'grid gap-1.5 sm:col-span-2' : 'grid gap-1.5'}>
                <span className="text-ink text-sm font-medium after:ml-0.5 after:text-red-600 after:content-['*']">
                  Prioridad
                </span>
                <Select
                  value={priority}
                  onChange={(event) =>
                    setPriority(event.target.value as TaskPriority)
                  }
                  className={control}
                  required
                >
                  <option value="" disabled>
                    Selecciona una prioridad
                  </option>
                  {taskPriorities.map((value) => (
                    <option key={value} value={value}>
                      {taskPriorityLabels[value]}
                    </option>
                  ))}
                </Select>
              </label>
              <div className="grid content-start gap-1.5 sm:col-span-2">
                <span className="text-ink text-sm font-medium after:ml-0.5 after:text-red-600 after:content-['*']">
                  Fecha y Hora de Vencimiento
                </span>
                <DateTime12Field
                  label="Fecha y Hora de Vencimiento"
                  value={dueAt}
                  min={todayStartInput()}
                  required
                  onChange={setDueAt}
                />
              </div>
              <label className="grid content-start gap-1.5 sm:col-span-2">
                <span className="text-ink text-sm font-medium">
                  Recordatorio
                </span>
                <Select
                  value={reminderMinutesBefore}
                  onChange={(event) =>
                    setReminderMinutesBefore(event.target.value)
                  }
                  className={control}
                >
                  {taskReminderOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </label>
            </div>

            <div className="grid gap-1.5">
              <label
                htmlFor="task-description"
                className="text-ink text-sm font-medium"
              >
                Descripción{' '}
                <span className="text-muted font-normal">(Opcional)</span>
              </label>
              <TextAreaField
                id="task-description"
                className="min-h-8 py-1.5 text-xs"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                maxLength={5000}
                placeholder={
                  isAlert
                    ? 'Detalles para quien atienda la alerta'
                    : 'Detalles para quien atienda la tarea'
                }
              />
            </div>
          </ModalSection>

          <ModalSection
            icon={<UserCheck className="size-4" />}
            title="Asignación"
          >
            {!presetPatientId && (
              <label className="grid gap-1.5">
                <span className="text-ink text-sm font-medium">
                  Paciente{' '}
                  <span className="text-muted font-normal">(Opcional)</span>
                </span>
                <Select
                  value={patientId}
                  onChange={(event) => {
                    const next = event.target.value
                    setPatientId(next)
                    setTreatmentId('')
                    const patient = patients.data?.data.find(
                      (item) => item.id === next,
                    )
                    if (patient?.primaryBranchId) {
                      setBranchId(patient.primaryBranchId)
                    }
                  }}
                  className={control}
                >
                  <option value="">Sin paciente</option>
                  {(patients.data?.data ?? []).map((patient) => (
                    <option key={patient.id} value={patient.id}>
                      {patient.fullName}
                    </option>
                  ))}
                </Select>
              </label>
            )}

            {treatmentOptions.length > 0 && (patientId || presetPatientId) && (
              <label className="grid gap-1.5">
                <span className="text-ink text-sm font-medium">
                  Tratamiento{' '}
                  <span className="text-muted font-normal">(Opcional)</span>
                </span>
                <Select
                  value={treatmentId}
                  onChange={(event) => setTreatmentId(event.target.value)}
                  className={control}
                >
                  <option value="">Sin tratamiento</option>
                  {treatmentOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </label>
            )}

            <label className="grid gap-1.5">
              <span className="text-ink text-sm font-medium">
                Asignar a{' '}
                <span className="text-muted font-normal">(Opcional)</span>
              </span>
              <Select
                value={assignedTo}
                onChange={(event) => setAssignedTo(event.target.value)}
                className={control}
              >
                <option value="">Sin asignar</option>
                {(users.data?.data ?? []).map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name} - {user.numericId}
                  </option>
                ))}
              </Select>
            </label>

            {selectedPatient?.primaryBranchId && !branchId && (
              <p className="text-muted text-xs">
                Se usará la sucursal principal del paciente.
              </p>
            )}
          </ModalSection>

          {create.isError && (
            <p role="alert" className="text-sm text-red-700">
              No pudimos crear la {isAlert ? 'alerta' : 'tarea'}.{' '}
              {create.error.message}
            </p>
          )}

          <FormActions>
            <Button type="button" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary" disabled={create.isPending}>
              {create.isPending
                ? 'Creando…'
                : isAlert
                  ? 'Crear Alerta'
                  : 'Crear Tarea'}
            </Button>
          </FormActions>
        </form>
      </Dialog>
      {typesOpen && (
        <TaskTypesDialog
          types={customTypes.data?.data ?? []}
          onCreated={setCustomTypeId}
          onDeleted={(id) => {
            if (customTypeId === id) setCustomTypeId('')
          }}
          onClose={() => setTypesOpen(false)}
        />
      )}
    </>
  )
}
