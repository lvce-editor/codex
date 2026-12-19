import { getToolResultLines } from '../GetToolResultLines/GetToolResultLines.ts'
import { maximumToolResultLines } from '../ToolSummary/ToolSummary.ts'

// The text of a tool result to show: all of it when expanded, otherwise its
// first lines. A result with no lines shows an empty text.
export const getToolResultPreview = (result: string, expanded: boolean): string => {
  const lines = getToolResultLines(result)
  return (expanded ? lines : lines.slice(0, maximumToolResultLines)).join('\n')
}
