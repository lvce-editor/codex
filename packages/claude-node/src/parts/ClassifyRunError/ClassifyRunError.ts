import type { ExitInfo, RunError } from '../ClassifyError/ClassifyError.ts'
import type { StreamState } from '../StreamJsonParser/StreamJsonParser.ts'
import { messages } from '../ClassifyError/ClassifyError.ts'
import { getStreamErrorKind } from '../GetStreamErrorKind/GetStreamErrorKind.ts'
import { withDetail } from '../WithDetail/WithDetail.ts'

/**
Returns why a finished run failed, or undefined when it succeeded.
*/
export const classifyRunError = (
  stream: Readonly<StreamState>,
  exit: Readonly<ExitInfo>,
): RunError | undefined => {
  if (stream.isError || stream.apiError) {
    const kind = getStreamErrorKind(stream)
    const detail = stream.error || 'Claude reported an error'
    return withDetail(kind, messages[kind], detail)
  }
  if (exit.code === 0) {
    if (stream.hasResult) {
      return undefined
    }
    const detail =
      exit.invalidLineCount > 0
        ? `Received ${exit.invalidLineCount} line(s) that are not stream-json.`
        : 'The CLI exited without reporting a result.'
    return withDetail('malformedOutput', messages.malformedOutput, detail)
  }
  const stderr = exit.stderr.trim()
  const reason = exit.signal ?? `code ${exit.code ?? 'unknown'}`
  return withDetail('exitCode', stderr || `Claude exited with ${reason}`, '')
}
