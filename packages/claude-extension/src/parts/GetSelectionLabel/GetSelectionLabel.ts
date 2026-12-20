/**
The label of the chip of the selected lines, like the Claude Code VS Code
extension shows it: 1 line selected, or 5 lines selected. Returns an empty
string when first is zero, for no selection.
*/
export const getSelectionLabel = (first: number, last: number): string => {
  if (first <= 0) {
    return ''
  }
  const count = Math.max(last - first + 1, 1)
  return count === 1 ? '1 line selected' : `${count} lines selected`
}
