import type { ErrorKind } from '../ClaudeTypes/ClaudeTypes.ts'
import type { StreamState } from '../StreamJsonParser/StreamJsonParser.ts'
import { apiErrorKinds } from '../ClassifyError/ClassifyError.ts'

export const getStreamErrorKind = (
  stream: Readonly<StreamState>,
): ErrorKind => {
  const kind =
    apiErrorKinds[stream.apiError] || apiErrorKinds[stream.resultApiError]
  if (kind) {
    return kind
  }
  if (stream.rateLimit?.status === 'rejected') {
    return 'usageLimit'
  }
  return 'unknown'
}
