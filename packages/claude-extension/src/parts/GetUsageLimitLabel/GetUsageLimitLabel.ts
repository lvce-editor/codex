const weekModelRegex = /^Current week \((.+)\)$/

/**
The label of a usage limit in the Account & Usage panel, like the Claude Code
VS Code extension: "Current session" of the CLI is "Session (5hr)".
*/
export const getUsageLimitLabel = (name: string): string => {
  if (name === 'Current session') {
    return 'Session (5hr)'
  }
  const model = weekModelRegex.exec(name)?.[1]
  if (model === 'all models') {
    return 'Weekly (7 day)'
  }
  if (model) {
    return `Weekly ${model}`
  }
  return name
}
