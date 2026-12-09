// Picks the most telling input of a tool call, such as the command of Bash or
// the file of Read, to show next to the tool name.

const summaryKeys: readonly string[] = [
  'command',
  'file_path',
  'notebook_path',
  'path',
  'pattern',
  'url',
  'query',
  'description',
  'prompt',
]

const maximumSummaryLength = 120

const parseInput = (input: string): Readonly<Record<string, unknown>> => {
  if (!input) {
    return {}
  }
  try {
    const value: unknown = JSON.parse(input)
    return value && typeof value === 'object' && !Array.isArray(value)
      ? (value as Readonly<Record<string, unknown>>)
      : {}
  } catch {
    // The input is still streaming.
    return {}
  }
}

const truncate = (value: string): string => {
  const firstLine = value.split('\n', 1)[0]
  if (firstLine === value && firstLine.length <= maximumSummaryLength) {
    return value
  }
  return `${firstLine.slice(0, maximumSummaryLength)}…`
}

export const getToolSummary = (input: string): string => {
  const record = parseInput(input)
  for (const key of summaryKeys) {
    const value = record[key]
    if (typeof value === 'string' && value) {
      return truncate(value)
    }
  }
  const firstString = Object.values(record).find(
    (value): value is string => typeof value === 'string' && value.length > 0,
  )
  return firstString ? truncate(firstString) : ''
}

const maximumResultLines = 12

export const getToolResultPreview = (result: string): string => {
  const lines = result.trimEnd().split('\n')
  if (lines.length <= maximumResultLines) {
    return lines.join('\n')
  }
  const hidden = lines.length - maximumResultLines
  return `${lines.slice(0, maximumResultLines).join('\n')}\n… ${hidden} more line(s)`
}
