import type { ToolFailure } from '../ClaudeTypes/ClaudeTypes.ts'
import { getPermissionDeniedMessage } from '../HandleControlRequest/HandleControlRequest.ts'

const exitCodePattern = /^Exit code (\d+)/

/**
The reason why a tool result failed, from its text. Returns undefined for
successful results and for failures without a known reason. The Bash tool
reports a non-zero exit code as the first line of its error result.
*/
export const getToolFailure = (toolName: string, text: string, isError: boolean): ToolFailure | undefined => {
  if (!isError) {
    return undefined
  }
  const trimmed = text.trim()
  if (trimmed === getPermissionDeniedMessage(toolName)) {
    return { kind: 'denied' }
  }
  if (toolName === 'Bash') {
    const match = exitCodePattern.exec(trimmed)
    const exitCode = match ? Number(match[1]) : 0
    if (exitCode !== 0) {
      return { exitCode, kind: 'exitCode' }
    }
  }
  return undefined
}
