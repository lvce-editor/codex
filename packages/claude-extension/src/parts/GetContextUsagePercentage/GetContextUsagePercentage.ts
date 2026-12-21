import type { ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'

// Like the Claude Code VS Code extension, the context usage is measured
// against the part of the context window before auto-compact: the window
// without the output tokens of a reply, up to 20,000, and a buffer.
const maximumReservedOutputTokens = 20_000

const autoCompactBufferTokens = 13_000

export interface ContextUsagePercentage {
  // The percentage of the context that is used, from 0 to 100.
  readonly percentage: number
}

/**
The context usage of a chat, from the latest turns that reported their tokens
and the context window. A turn reports its tokens before its result reports
the context window. Returns undefined while either is unknown.
*/
export const getContextUsagePercentage = (entries: readonly ClaudeEntry[]): ContextUsagePercentage | undefined => {
  let usedTokens = -1
  let contextWindow = 0
  let maxOutputTokens = 0
  for (let index = entries.length - 1; index >= 0; index--) {
    const usage = entries[index].contextUsage
    if (!usage) {
      continue
    }
    if (usedTokens < 0 && usage.usedTokens >= 0) {
      ;({ usedTokens } = usage)
    }
    if (!contextWindow && usage.contextWindow > 0) {
      ;({ contextWindow, maxOutputTokens } = usage)
    }
    if (contextWindow && usedTokens >= 0) {
      break
    }
  }
  if (!contextWindow || usedTokens < 0) {
    return undefined
  }
  const usable = contextWindow - Math.min(maxOutputTokens, maximumReservedOutputTokens) - autoCompactBufferTokens
  if (usable <= 0) {
    return undefined
  }
  return { percentage: Math.min((usedTokens / usable) * 100, 100) }
}
