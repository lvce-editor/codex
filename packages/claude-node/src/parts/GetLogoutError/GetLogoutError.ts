/**
Why `claude auth logout` failed: its stderr, or its exit code when it wrote
nothing.
*/
export const getLogoutError = (code: number | null, signal: string | null, stderr: string): string => {
  if (code === 0) {
    return ''
  }
  const message = stderr.trim()
  if (message) {
    return message
  }
  if (code === null) {
    return signal ? `"claude auth logout" was stopped by ${signal}.` : '"claude auth logout" was stopped.'
  }
  return `"claude auth logout" exited with code ${code}.`
}
