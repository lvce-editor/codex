import { formatLineRange } from '../FormatLineRange/FormatLineRange.ts'
import { getSelectionLines } from '../GetSelectionLines/GetSelectionLines.ts'

/**
The lines of the first selection of an editor as the #L suffix of an @
mention, see getSelectionLines and formatLineRange: #L5 for one line and
#L5-10 for several. Returns an empty string when nothing is selected.
*/
export const getSelectionLineRange = (selections: readonly number[]): string => {
  const lines = getSelectionLines(selections)
  return lines.length === 0 ? '' : formatLineRange(lines[0], lines[1])
}
