// A complete JSON string after the key, such as "file_path": "/src/a.ts".
const getPattern = (key: string): RegExp => new RegExp(String.raw`"${key}"\s*:\s*("(?:[^"\\]|\\.)*")`)

/**
The string value of a key of tool input that is still streaming, once the
whole value has arrived. The Claude CLI streams the input as JSON in parts,
so the file of an Edit is known before its old_string and new_string are.
*/
export const getPartialInputString = (input: string, key: string): string => {
  const match = getPattern(key).exec(input)
  if (!match) {
    return ''
  }
  try {
    const value: unknown = JSON.parse(match[1])
    return typeof value === 'string' ? value : ''
  } catch {
    return ''
  }
}
