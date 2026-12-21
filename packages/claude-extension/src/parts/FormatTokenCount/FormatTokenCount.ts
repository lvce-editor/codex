const trimZero = (value: string): string => (value.endsWith('.0') ? value.slice(0, -2) : value)

/**
A short token count, like the Claude Code VS Code extension shows it: "800",
"36k" or "1.2M".
*/
export const formatTokenCount = (tokens: number): string => {
  if (tokens < 1000) {
    return String(Math.round(tokens))
  }
  if (tokens < 999_500) {
    return `${Math.round(tokens / 1000)}k`
  }
  return `${trimZero((tokens / 1_000_000).toFixed(1))}M`
}
