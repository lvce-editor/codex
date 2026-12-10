import type { RunError } from '../ClassifyError/ClassifyError.ts'
import type { ErrorKind } from '../ClaudeTypes/ClaudeTypes.ts'

export const withDetail = (
  kind: ErrorKind,
  message: string,
  detail: string,
): RunError => ({
  detail: detail && detail !== message ? detail : '',
  kind,
  message: message || detail,
})
