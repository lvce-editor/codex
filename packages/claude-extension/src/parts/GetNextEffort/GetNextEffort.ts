import { claudeEfforts } from '../ClaudeModels/ClaudeModels.ts'

/**
The effort level `delta` steps above or below the chosen one, such as "high"
one step above "medium". It stops at the default level and at the highest
level, like the effort slider of the Claude Code VS Code extension. An unknown
effort counts as the default.
*/
export const getNextEffort = (selectedEffort: string, delta: number): string => {
  const index = Math.max(
    0,
    claudeEfforts.findIndex((effort) => effort.value === selectedEffort),
  )
  const next = Math.min(claudeEfforts.length - 1, Math.max(0, index + delta))
  return claudeEfforts[next].value
}
