const trimZero = (value: string): string => (value.endsWith('.0') ? value.slice(0, -2) : value)

/**
A token count of the Context usage dialog, like the Claude Code VS Code
extension shows it: "800", "3.4k", "33.0k" or "1.2M". With trim, a whole
number has no decimal, like the size of the context window in "400k".
*/
export const formatContextTokens = (tokens: number, trim = false): string => {
  const value = Math.max(0, tokens)
  if (value < 1000) {
    return String(Math.round(value))
  }
  const text = value < 999_950 ? `${(value / 1000).toFixed(1)}k` : `${(value / 1_000_000).toFixed(1)}M`
  if (!trim) {
    return text
  }
  return trimZero(text.slice(0, -1)) + text.slice(-1)
}

/**
The summary of the Context usage dialog, like "36.1k / 400k tokens (9%)".
*/
export const formatContextTotal = (totalTokens: number, maxTokens: number, percentage: number): string => {
  const total = formatContextTokens(totalTokens)
  if (maxTokens <= 0) {
    return `${total} tokens`
  }
  return `${total} / ${formatContextTokens(maxTokens, true)} tokens (${Math.round(percentage)}%)`
}
