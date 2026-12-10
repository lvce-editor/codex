const errorPrefixRegex = /^Error:\s*/

/**
The message of a failed `claude --rewind-files`, such as `Failed to rewind: No
file checkpoint found for this message.` The CLI writes it to stdout.
*/
export const getRewindError = (output: string): string => {
  const lines = output
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
  const error = lines.find((line) => errorPrefixRegex.test(line))
  if (error) {
    return error.replace(errorPrefixRegex, '')
  }
  return lines.at(-1) || 'Could not rewind code.'
}
