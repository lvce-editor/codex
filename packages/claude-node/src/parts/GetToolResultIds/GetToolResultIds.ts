import type { JsonRecord } from '../StreamJsonParser/StreamJsonParser.ts'
import { parseJsonLine } from '../ParseJsonLine/ParseJsonLine.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

/**
The ids of the tool calls that a stream-json user event has tool results for.
*/
export const getEventToolResultIds = (event: unknown): readonly string[] => {
  if (!isRecord(event) || event.type !== 'user' || !isRecord(event.message) || !Array.isArray(event.message.content)) {
    return []
  }
  return event.message.content
    .filter((block: unknown) => isRecord(block) && block.type === 'tool_result' && typeof block.tool_use_id === 'string')
    .map((block: JsonRecord) => block.tool_use_id as string)
}

/**
The ids of the tool calls that the scripted lines of a mock turn write a tool
result for, such as the output of a Bash command. The mock CLI writes no
result of its own for them after their permission was granted.
*/
export const getToolResultIds = (lines: readonly string[]): ReadonlySet<string> =>
  new Set(lines.flatMap((line) => getEventToolResultIds(parseJsonLine(line))))

/**
Whether an event only has tool results of the given tool calls, such as the
scripted result of a tool call that the user denied.
*/
export const hasOnlyToolResultsOf = (event: unknown, ids: readonly string[]): boolean => {
  const resultIds = getEventToolResultIds(event)
  return resultIds.length > 0 && resultIds.every((id) => ids.includes(id))
}
