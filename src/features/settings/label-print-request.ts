type Listener = (treatmentId: string) => void

const listeners = new Set<Listener>()

export function requestLabelPrint(treatmentId: string) {
  listeners.forEach((listener) => listener(treatmentId))
}

export function onLabelPrintRequest(listener: Listener) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
