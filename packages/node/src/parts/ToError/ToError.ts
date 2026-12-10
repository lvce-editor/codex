export const toError = (error: unknown, stderr = ''): Error => {
  const actualError = error instanceof Error ? error : new Error(String(error))
  const detail = stderr.trim()
  return detail ? new Error(`${actualError.message}: ${detail}`) : actualError
}
