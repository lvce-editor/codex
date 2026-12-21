export const maximumOutputStyles = 100

/**
Reads the output style names of the initialize control response of the Claude
CLI, such as `["default", "Explanatory", "Learning"]`. Entries that are not
non-empty strings are skipped, and each name is listed once.
*/
export const parseOutputStyles = (styles: unknown): readonly string[] => {
  if (!Array.isArray(styles)) {
    return []
  }
  const result: string[] = []
  for (const style of styles) {
    if (typeof style !== 'string') {
      continue
    }
    const name = style.trim()
    if (!name || result.includes(name)) {
      continue
    }
    result.push(name)
    if (result.length === maximumOutputStyles) {
      break
    }
  }
  return result
}
