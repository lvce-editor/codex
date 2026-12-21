export interface ToolResultRow {
  readonly key: string
  readonly value: string
}

/**
The key/value rows of a tool result that is a flat JSON object, such as the
result of an MCP tool. String values are shown as they are, and other values
(numbers, booleans, null, nested objects and arrays) as JSON text. Anything else,
including text that is not JSON, arrays, primitives and an empty object, has no
table and returns undefined.
*/
export const getToolResultTable = (result: string): readonly ToolResultRow[] | undefined => {
  let parsed: unknown
  try {
    parsed = JSON.parse(result.trim())
  } catch {
    return undefined
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return undefined
  }
  const entries = Object.entries(parsed)
  if (entries.length === 0) {
    return undefined
  }
  return entries.map((entry: Readonly<[string, unknown]>) => ({
    key: entry[0],
    value: typeof entry[1] === 'string' ? entry[1] : JSON.stringify(entry[1]),
  }))
}
