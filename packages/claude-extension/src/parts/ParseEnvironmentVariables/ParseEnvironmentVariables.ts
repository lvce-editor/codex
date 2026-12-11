const isValidName = (name: unknown): name is string =>
  typeof name === 'string' &&
  name !== '' &&
  !name.includes('=') &&
  !name.includes('\0')

/**
Reads the `claude.environmentVariables` setting, a list of `{ name, value }`
like `claudeCode.environmentVariables`. Invalid items are ignored, and a later
item with the same name wins.
*/
export const parseEnvironmentVariables = (
  value: unknown,
): Readonly<Record<string, string>> => {
  const variables: Record<string, string> = {}
  if (!Array.isArray(value)) {
    return variables
  }
  for (const item of value) {
    if (!item || typeof item !== 'object') {
      continue
    }
    const { name, value: variableValue } = item as Record<string, unknown>
    if (typeof variableValue !== 'string' || !isValidName(name)) {
      continue
    }
    variables[name] = variableValue
  }
  return variables
}
