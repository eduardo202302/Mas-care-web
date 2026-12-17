import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus, Truck } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { FormActions } from '@/components/ui/FormActions'
import { ModalSection } from '@/components/ui/ModalSection'
import { Select } from '@/components/ui/Select'
import { api } from '@/lib/http'
import { elapsedSince } from '@/lib/elapsed'
import { formatPhone } from '@/lib/phone'
import { useCan } from '@/lib/permissions'
import { formatPurchaseDateTime } from '@/lib/treatments'
import type { components } from '@/lib/api-types'
import { UserForm } from '@/features/users/UserForm'
import type { UserCreateValues } from '@/schemas/user'

export type CourierUser = {
  id: string
  name: string
  roleName: string | null
  isActive: boolean
  phone?: string | null
}

/** Usuarios activos con rol «Mensajero» (misma caché que la lista del mensajero). */
export function useCouriers() {
  return useQuery({
    queryKey: ['users', 'couriers'],
    queryFn: () =>
      api<{ data: CourierUser[] }>('/api/v1/users?status=active&rows=100'),
    select: (result) =>
      result.data
        .filter(
          (user) => user.isActive && /mensajero/i.test(user.roleName ?? ''),
        )
        .sort((a, b) => a.name.localeCompare(b.name, 'es')),
  })
}

export type LastCourierDeliveryValue = {
  courier: string
  deliveredAt: string
}

/** Último mensajero que entregó al paciente: nombre, fecha y hora, y tiempo transcurrido. */
export function LastCourierDelivery({
  delivery,
}: {
  delivery: LastCourierDeliveryValue | null | undefined
}) {
  if (!delivery)
    return <span className="text-muted">Aún no ha recibido entregas</span>
  return (
    <span className="flex flex-wrap items-center gap-x-2">
      <strong>{delivery.courier}</strong>
      <span>{formatPurchaseDateTime(delivery.deliveredAt)}</span>
      <span className="text-cuidado font-semibold">
        Hace {elapsedSince(delivery.deliveredAt, new Date()).label}
      </span>
    </span>
  )
}

/** Diálogo «Agregar Mensajero»: elige el mensajero de las entregas del paciente. */
export function AddCourierDialog({
  couriers,
  currentId,
  onSubmit,
  onClose,
}: {
  couriers: CourierUser[]
  currentId: string
  onSubmit: (courierId: string) => void
  onClose: () => void
}) {
  const [selected, setSelected] = useState(currentId)
  const [creating, setCreating] = useState(false)
  const queryClient = useQueryClient()
  const canWriteUsers = useCan('users:write')
  const canReadRoles = useCan('roles:read')
  const canCreate = canWriteUsers && canReadRoles
  const roles = useQuery({
    queryKey: ['roles'],
    queryFn: () =>
      api<{ data: components['schemas']['Role'][] }>('/api/v1/roles'),
    enabled: creating,
  })
  const branches = useQuery({
    queryKey: ['branches', 'organization'],
    queryFn: () =>
      api<{ data: { id: string; name: string }[] }>(
        '/api/v1/branches?scope=organization',
      ),
    enabled: creating,
  })
  const courierRoles = (roles.data?.data ?? []).filter(
    (role) => role.isActive && /mensajero/i.test(role.name),
  )
  const createCourier = useMutation({
    mutationFn: (values: UserCreateValues) =>
      api<components['schemas']['OrganizationUser']>('/api/v1/users', {
        method: 'POST',
        body: JSON.stringify({ ...values, roleId: values.roleId ?? '' }),
      }),
    onSuccess: async (user) => {
      await queryClient.invalidateQueries({ queryKey: ['users'] })
      setSelected(user.id)
      setCreating(false)
    },
  })
  return (
    <>
      <Dialog
        title="Agregar Mensajero"
        description="Asigna el mensajero de las entregas de este paciente."
        icon={<Truck className="size-5" />}
        compactHeader
        dense
        panelClassName="max-w-md"
        bodyClassName="pt-3"
        onClose={onClose}
      >
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            if (selected) onSubmit(selected)
          }}
        >
          <ModalSection
            icon={<Truck className="size-4" />}
            title="Mensajero Asignado"
          >
            <div className="grid gap-1.5">
              <div className="flex h-5 items-center gap-1.5">
                <label
                  htmlFor="courier-select"
                  className="text-ink text-sm font-medium after:ml-0.5 after:text-red-600 after:content-['*']"
                >
                  Mensajero
                </label>
                {canCreate && (
                  <Button
                    type="button"
                    variant="circle"
                    aria-label="Crear mensajero"
                    title="Crear mensajero"
                    onClick={() => setCreating(true)}
                  >
                    <Plus className="size-4" />
                  </Button>
                )}
              </div>
              <Select
                id="courier-select"
                value={selected}
                onChange={(event) => setSelected(event.target.value)}
                starFirst={false}
                className="border-border text-ink focus:border-tealmax focus:ring-tealmax/15 h-10 w-full rounded-lg border bg-white px-3 text-sm outline-none focus:ring-2"
              >
                <option value="">Selecciona un mensajero</option>
                {couriers.map((courier) => (
                  <option key={courier.id} value={courier.id}>
                    {courier.phone
                      ? `${courier.name} · ${formatPhone(courier.phone)}`
                      : courier.name}
                  </option>
                ))}
              </Select>
            </div>
            {couriers.length === 0 && (
              <p className="text-xs text-amber-700">
                No hay usuarios con rol Mensajero. Créalos en Usuarios con ese
                rol.
              </p>
            )}
          </ModalSection>
          <FormActions>
            <Button type="button" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary" disabled={!selected}>
              Agregar Mensajero
            </Button>
          </FormActions>
        </form>
      </Dialog>
      {creating && (
        <Dialog
          title="Crear Mensajero"
          description="Crea un usuario con rol Mensajero y asígnalo al paciente."
          icon={<Truck className="size-5" />}
          compactHeader
          bodyClassName="pt-3"
          size="lg"
          onClose={() => setCreating(false)}
        >
          {!roles.isLoading && courierRoles.length === 0 ? (
            <p role="alert" className="text-sm text-amber-700">
              No hay un rol «Mensajero» activo. Créalo primero en Roles.
            </p>
          ) : (
            <UserForm
              key={courierRoles[0]?.id ?? 'loading'}
              roles={courierRoles}
              rolesLoading={roles.isLoading}
              initialValues={{
                name: '',
                username: '',
                email: '',
                phone: '',
                branchIds: [],
                ...(courierRoles[0] ? { roleId: courierRoles[0].id } : {}),
              }}
              branches={branches.data?.data ?? []}
              branchesLoading={branches.isLoading}
              onSave={async (values) => {
                await createCourier.mutateAsync(values)
              }}
              onCancel={() => setCreating(false)}
              submitting={createCourier.isPending}
            />
          )}
        </Dialog>
      )}
    </>
  )
}
