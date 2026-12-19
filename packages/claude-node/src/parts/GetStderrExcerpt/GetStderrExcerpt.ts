/**
The most characters of the CLI's stderr that an error banner shows.
*/
export const maximumStderrExcerptCharacters = 4000

/**
Returns the end of the CLI's stderr that fits into an error banner. A crash
usually reports its cause last, so longer output keeps its end and starts at
a whole line.
*/
export const getStderrExcerpt = (stderr: string): string => {
  const text = stderr.trim()
  if (text.length <= maximumStderrExcerptCharacters) {
    return text
  }
  const tail = text.slice(-maximumStderrExcerptCharacters)
  const firstLineEnd = tail.indexOf('\n')
  return `…${firstLineEnd === -1 ? tail : tail.slice(firstLineEnd)}`
}
