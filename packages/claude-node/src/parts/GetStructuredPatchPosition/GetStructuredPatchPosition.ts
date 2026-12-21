import type { EditPosition } from '../ClaudeTypes/ClaudeTypes.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

/**
The position of the changed text of an Edit, from the `tool_use_result` of its
user event, whose structuredPatch lists the hunks of the file change with their
lines prefixed by ' ', '-' and '+'. The unchanged lines at the start of the hunk
are its context, so the first changed line is `oldStart` plus their count, and
the last of them is the line above the change. An edit that changed several
places has several hunks, which cannot be matched to the edit input, so it gives
no position.
*/
export const getStructuredPatchPosition = (toolUseResult: unknown): EditPosition | undefined => {
  if (!isRecord(toolUseResult) || !Array.isArray(toolUseResult.structuredPatch) || toolUseResult.structuredPatch.length !== 1) {
    return undefined
  }
  const [hunk] = toolUseResult.structuredPatch
  if (!isRecord(hunk) || typeof hunk.oldStart !== 'number' || !Array.isArray(hunk.lines)) {
    return undefined
  }
  const lines = hunk.lines.filter((line: unknown): line is string => typeof line === 'string')
  const contextCount = lines.findIndex((line) => line.startsWith('-') || line.startsWith('+'))
  const lineNumber = hunk.oldStart + contextCount
  if (contextCount === -1 || !Number.isSafeInteger(lineNumber) || lineNumber < 1) {
    return undefined
  }
  if (contextCount === 0) {
    return { lineNumber }
  }
  return { contextText: lines[contextCount - 1].slice(1), lineNumber }
}
