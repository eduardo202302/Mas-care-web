export const DOCUMENT_INPUT_MAX_LENGTH = 13

const CEDULA_DIGITS = 11
const PASSPORT_LENGTH = 9

/**
 * Masks a document while typing. Starting with a digit it is a cédula
 * (11 digits, `000-0000000-0`); starting with a letter it is a passport
 * (2 letters + 7 digits, `AB1234567`, no separators).
 */
export function maskDocumentInput(value: string): string {
  const clean = value.replace(/[^A-Za-z0-9]/g, '').toUpperCase()
  if (!clean) return ''

  if (/^[A-Z]/.test(clean)) {
    const letters = clean.slice(0, 2).replace(/[^A-Z]/g, '')
    if (letters.length < 2) return letters
    const digits = clean.slice(2).replace(/\D/g, '')
    return `${letters}${digits.slice(0, PASSPORT_LENGTH - 2)}`
  }

  const digits = clean.replace(/\D/g, '').slice(0, CEDULA_DIGITS)
  if (digits.length <= 3) return digits
  if (digits.length <= 10) return `${digits.slice(0, 3)}-${digits.slice(3)}`
  return `${digits.slice(0, 3)}-${digits.slice(3, 10)}-${digits.slice(10)}`
}

export function isValidDocument(value: string): boolean {
  const compact = value.replace(/-/g, '')
  if (/^\d{11}$/.test(compact)) return true
  return /^[A-Z]{2}\d{7}$/.test(compact)
}

export const HOLDER_ID_MAX_LENGTH = 13

/** RNC (9 dígitos, `000-00000-0`) o cédula (11 dígitos, `000-0000000-0`) según los dígitos escritos. */
export function maskHolderIdInput(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, CEDULA_DIGITS)
  if (digits.length <= 3) return digits
  if (digits.length <= 9) {
    return digits.length <= 8
      ? `${digits.slice(0, 3)}-${digits.slice(3)}`
      : `${digits.slice(0, 3)}-${digits.slice(3, 8)}-${digits.slice(8)}`
  }
  if (digits.length <= 10) return `${digits.slice(0, 3)}-${digits.slice(3)}`
  return `${digits.slice(0, 3)}-${digits.slice(3, 10)}-${digits.slice(10)}`
}

export const ACCOUNT_NUMBER_MAX_LENGTH = 24

/** Número de cuenta solo con dígitos, agrupados de 4 en 4 (máximo 20 dígitos). */
export function maskAccountNumberInput(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 20)
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ')
}
