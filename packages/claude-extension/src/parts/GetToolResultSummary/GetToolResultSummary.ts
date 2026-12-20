import { stripAnsi } from '../StripAnsi/StripAnsi.ts'

const formatCount = (count: number): string => (count === 1 ? '1 line' : `${count} lines`)

/**
The summary of a tool output shown at the right of its collapsed row, such as
"3 lines". Trailing blank lines do not count, and output with no text has no
summary.
*/
export const getToolResultSummary = (result = ''): string => {
  const text = stripAnsi(result).trimEnd()
  return text ? formatCount(text.split('\n').length) : ''
}
