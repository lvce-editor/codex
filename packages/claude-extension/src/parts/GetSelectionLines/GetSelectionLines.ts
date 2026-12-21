/**
The first and last line of the first selection of an editor, counted from
one, or an empty array when nothing is selected. The selections are the start
row, start column, end row and end column of each selection, counted from
zero. Like the Claude Code VS Code extension, only the first selection counts
when there are several. A selection that ends at the start of a line does not
include that line.
*/
export const getSelectionLines = (selections: readonly number[]): readonly [] | readonly [number, number] => {
  if (selections.length < 4) {
    return []
  }
  const [startRow, startColumn, endRow, endColumn] = selections
  if (startRow === endRow && startColumn === endColumn) {
    return []
  }
  // Selections made backwards start after they end.
  const backwards = startRow > endRow || (startRow === endRow && startColumn > endColumn)
  const [firstRow, lastRow, lastColumn] = backwards ? [endRow, startRow, startColumn] : [startRow, endRow, endColumn]
  const last = lastColumn === 0 && lastRow > firstRow ? lastRow - 1 : lastRow
  return [firstRow + 1, last + 1]
}
