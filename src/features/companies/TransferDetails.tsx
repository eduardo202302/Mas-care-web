import { useState } from 'react'
import { Check, Copy, Eye, Landmark } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'

export type TransferDetails = {
  bank: string
  accountType: string
  accountNumber: string
  holderName: string
  holderId: string
}

const FIELDS: { key: keyof TransferDetails; label: string }[] = [
  { key: 'bank', label: 'Banco' },
  { key: 'accountType', label: 'Tipo de cuenta' },
  { key: 'accountNumber', label: 'Número de cuenta' },
  { key: 'holderName', label: 'Titular' },
  { key: 'holderId', label: 'RNC o Cédula' },
]

const hasAccountData = (account: TransferDetails) =>
  FIELDS.some(({ key }) => account[key]?.trim())

function filledAccounts(accounts?: TransferDetails[] | null) {
  return (accounts ?? []).filter(hasAccountData)
}

export function hasTransferDetails(accounts?: TransferDetails[] | null) {
  return filledAccounts(accounts).length > 0
}

function accountLines(account: TransferDetails) {
  return FIELDS.filter(({ key }) => account[key]?.trim()).map(
    ({ key, label }) => `${label}: ${account[key].trim()}`,
  )
}

function transferText(accounts: TransferDetails[], companyName?: string) {
  const blocks = accounts.map((account) => accountLines(account).join('\n'))
  return [
    companyName?.trim() ? `Datos de transferencia - ${companyName.trim()}` : '',
    blocks.join('\n\n'),
  ]
    .filter(Boolean)
    .join('\n')
}

/** Botones «Ver datos» y «Copiar» de las cuentas de transferencia de la compañía. */
export function TransferDetailsActions({
  details,
  companyName,
  iconOnly = false,
}: {
  details?: TransferDetails[] | null
  companyName?: string
  iconOnly?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const accounts = filledAccounts(details)
  const available = accounts.length > 0

  async function copy() {
    if (!available) return
    try {
      await navigator.clipboard.writeText(transferText(accounts, companyName))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopied(false)
    }
  }

  return (
    <>
      {iconOnly ? (
        <button
          type="button"
          aria-label="Ver datos de transferencia"
          title={
            available
              ? 'Ver datos de transferencia'
              : 'La compañía no tiene datos de transferencia'
          }
          disabled={!available}
          onClick={() => setOpen(true)}
          className="text-tealmax hover:bg-tealmax/10 grid size-6 place-items-center rounded-full disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Eye className="size-4" />
        </button>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="soft"
            className="h-7 px-2 text-xs"
            disabled={!available}
            title={
              available
                ? undefined
                : 'La compañía no tiene datos de transferencia'
            }
            onClick={() => setOpen(true)}
          >
            <Eye className="size-3.5" />
            Ver datos de transferencia
          </Button>
          <Button
            type="button"
            variant="soft"
            className="h-7 px-2 text-xs"
            disabled={!available}
            onClick={copy}
          >
            {copied ? (
              <Check className="size-3.5" />
            ) : (
              <Copy className="size-3.5" />
            )}
            {copied ? 'Copiado' : 'Copiar'}
          </Button>
        </div>
      )}
      {open && available && (
        <Dialog
          title="Datos de Transferencia"
          titleStyle={{ color: '#000', fontSize: '0.9rem' }}
          titleAside={companyName?.trim() || undefined}
          titleAsideSeparator=""
          titleAsideClassName="text-emerald-800"
          icon={<Landmark className="size-5" />}
          dense
          bodyClassName="pt-3"
          onClose={() => setOpen(false)}
          footer={
            <div className="flex justify-end gap-2 px-6 py-4">
              <Button type="button" onClick={copy}>
                {copied ? (
                  <Check className="size-4" />
                ) : (
                  <Copy className="size-4" />
                )}
                {copied ? 'Copiado' : 'Copiar'}
              </Button>
              <Button
                type="button"
                variant="primary"
                onClick={() => setOpen(false)}
              >
                Cerrar
              </Button>
            </div>
          }
        >
          <div className="grid gap-4">
            {accounts.map((account, index) => (
              <dl
                key={index}
                className="border-border grid gap-3 rounded-lg border bg-white p-3 text-sm"
              >
                {FIELDS.filter(({ key }) => account[key]?.trim()).map(
                  ({ key, label }) => (
                    <div key={key}>
                      <dt className="text-muted text-xs">{label}</dt>
                      <dd className="text-ink font-semibold">{account[key]}</dd>
                    </div>
                  ),
                )}
              </dl>
            ))}
          </div>
        </Dialog>
      )}
    </>
  )
}
