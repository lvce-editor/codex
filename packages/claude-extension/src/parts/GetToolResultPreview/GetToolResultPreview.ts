import { maximumResultLines } from '../ToolSummary/ToolSummary.ts'

export const getToolResultPreview = (result: string): string => {
  const lines = result.trimEnd().split('\n')
  if (lines.length <= maximumResultLines) {
    return lines.join('\n')
  }
  const hidden = lines.length - maximumResultLines
  return `${lines.slice(0, maximumResultLines).join('\n')}\n… ${hidden} more line(s)`
}
