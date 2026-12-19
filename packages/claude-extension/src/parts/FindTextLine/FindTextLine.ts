/**
The 1-based line of the first occurrence of text in content, or 0 when the text
is empty or does not occur. The line of a position is the number of line feeds
before it plus one, so CRLF files give the same lines.
*/
export const findTextLine = (content: string, text: string): number => {
  if (!text) {
    return 0
  }
  const index = content.indexOf(text)
  if (index === -1) {
    return 0
  }
  return content.slice(0, index).split('\n').length
}
