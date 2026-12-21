import type { ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'
import { showOutput } from '../ShowOutput/ShowOutput.ts'

/**
Shows the exit and the stderr of a failed CLI process in the Output view. The
channel holds the failure of the latest Show logs click, so it is replaced
each time.
*/
export const showErrorLogs = async (entry: Readonly<ClaudeEntry>): Promise<void> => {
  const lines = entry.errorDetail ? [entry.error, '', entry.errorDetail] : [entry.error]
  await showOutput(lines.join('\n'))
}
