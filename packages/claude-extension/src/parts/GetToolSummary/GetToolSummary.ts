import { parseInput } from '../ParseInput/ParseInput.ts'
import { summaryKeys } from '../ToolSummary/ToolSummary.ts'
import { truncate } from '../Truncate/Truncate.ts'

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
