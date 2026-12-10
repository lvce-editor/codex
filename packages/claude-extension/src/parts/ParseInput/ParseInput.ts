export const parseInput = (
  input: string,
): Readonly<Record<string, unknown>> => {
  if (!input) {
    return {}
  }
  try {
    const value: unknown = JSON.parse(input)
    return value && typeof value === 'object' && !Array.isArray(value)
      ? (value as Readonly<Record<string, unknown>>)
      : {}
  } catch {
    // The input is still streaming.
    return {}
  }
}
