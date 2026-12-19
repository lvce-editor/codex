import { getToolResultLines } from '../GetToolResultLines/GetToolResultLines.ts'
import { maximumToolResultLines } from '../ToolSummary/ToolSummary.ts'

// Whether a tool result has more lines than are shown before its Show more button.
export const isToolResultClamped = (result: string): boolean => getToolResultLines(result).length > maximumToolResultLines
