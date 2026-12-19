/**
The JSON value of a stream-json line, or undefined when the line is not JSON.
*/
export const parseJsonLine = (line: string): unknown => {
  try {
    return JSON.parse(line)
  } catch {
    return undefined
  }
}
