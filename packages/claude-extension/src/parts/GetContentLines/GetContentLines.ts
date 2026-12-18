const lineBreakRegex = /\r?\n/

/**
The lines of a file, like an editor counts them: a line break at the end of
the file does not start another line, and an empty file has no lines.
*/
export const getContentLines = (content: string): readonly string[] => {
  if (!content) {
    return []
  }
  const lines = content.split(lineBreakRegex)
  if (lines.length > 1 && lines.at(-1) === '') {
    lines.pop()
  }
  return lines
}
