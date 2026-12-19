import { parseInput } from '../ParseInput/ParseInput.ts'

// The Claude CLI can append a reminder, for example that a file is empty. It is
// not part of the file content, so it does not count as a line.
const trailingReminderRegex = /\n?<system-reminder>[\s\S]*?<\/system-reminder>\s*$/

const countContentLines = (result: string): number => {
  const content = result.replace(trailingReminderRegex, '').trimEnd()
  return content ? content.split('\n').length : 0
}

const getPositiveInteger = (value: unknown): number | undefined =>
  typeof value === 'number' && Number.isSafeInteger(value) && value > 0 ? value : undefined

const formatCount = (count: number): string => (count === 1 ? '1 line' : `${count} lines`)

/**
Summarizes a successful Read result as a line count instead of its content.
With offset or limit in the input, the range of the lines that were read is
shown, for example "lines 10–29". The range never extends past the lines
the result actually contains.
*/
export const getReadResultSummary = (input: string, result: string): string => {
  const { limit, offset } = parseInput(input)
  const lineCount = countContentLines(result)
  const requestedStart = getPositiveInteger(offset)
  const requestedLimit = getPositiveInteger(limit)
  if (requestedStart === undefined && requestedLimit === undefined) {
    return formatCount(lineCount)
  }
  if (lineCount === 0) {
    return formatCount(0)
  }
  const first = requestedStart ?? 1
  const last = first + Math.min(requestedLimit ?? lineCount, lineCount) - 1
  return first === last ? `line ${first}` : `lines ${first}–${last}`
}
