// Returns the text of a blockquote line without its `>` marker and one optional space,
// or undefined when the line is not quoted. `>>` yields `> ...`, which nests another quote.
export const getQuoteText = (line: string): string | undefined => {
  const trimmed = line.trimStart()
  if (!trimmed.startsWith('>')) {
    return undefined
  }
  const rest = trimmed.slice(1)
  return rest.startsWith(' ') ? rest.slice(1) : rest
}
