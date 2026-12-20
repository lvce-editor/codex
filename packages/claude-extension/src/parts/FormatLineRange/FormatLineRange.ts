/**
The lines from first to last, counted from one, as the #L suffix of an @
mention, like the Claude Code VS Code extension adds it: #L5 for one line and
#L5-10 for several. Returns an empty string when first is zero, for no lines.
*/
export const formatLineRange = (first: number, last: number): string => {
  if (first <= 0) {
    return ''
  }
  return last <= first ? `#L${first}` : `#L${first}-${last}`
}
