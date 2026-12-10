import { maximumSummaryLength } from '../ToolSummary/ToolSummary.ts'

export const truncate = (value: string): string => {
  const firstLine = value.split('\n', 1)[0]
  if (firstLine === value && firstLine.length <= maximumSummaryLength) {
    return value
  }
  return `${firstLine.slice(0, maximumSummaryLength)}…`
}
