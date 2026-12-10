export const asRecord = (value: unknown): Readonly<Record<string, unknown>> => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new TypeError('Codex app-server returned an invalid response')
  }
  return value as Readonly<Record<string, unknown>>
}
