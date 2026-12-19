// The value of a string field of a parsed tool input, or an empty string.
export const getInputString = (record: Readonly<Record<string, unknown>>, key: string): string => {
  const value = record[key]
  return typeof value === 'string' ? value : ''
}
