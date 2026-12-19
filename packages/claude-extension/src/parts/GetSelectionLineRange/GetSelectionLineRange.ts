/**
The lines of the first selection of an editor as the #L suffix of an @
mention, like the Claude Code VS Code extension adds it: #L5 for one line and
#L5-10 for several. The selections are the start row, start column, end row
and end column of each selection, counted from zero. Returns an empty string
when nothing is selected. A selection that ends at the start of a line does
not include that line.
*/
export const getSelectionLineRange = (selections: readonly number[]): string => {
  if (selections.length < 4) {
    return ''
  }
  const [startRow, startColumn, endRow, endColumn] = selections
  if (startRow === endRow && startColumn === endColumn) {
    return ''
  }
  // Selections made backwards start after they end.
  const backwards = startRow > endRow || (startRow === endRow && startColumn > endColumn)
  const [firstRow, lastRow, lastColumn] = backwards ? [endRow, startRow, startColumn] : [startRow, endRow, endColumn]
  const last = lastColumn === 0 && lastRow > firstRow ? lastRow - 1 : lastRow
  return last === firstRow ? `#L${firstRow + 1}` : `#L${firstRow + 1}-${last + 1}`
}
