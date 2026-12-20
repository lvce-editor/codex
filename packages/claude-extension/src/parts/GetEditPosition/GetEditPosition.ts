import type { EditPosition } from '../ClaudeTypes/ClaudeTypes.ts'

const countLeadingSharedLines = (oldLines: readonly string[], newLines: readonly string[]): number => {
  let count = 0
  while (count < oldLines.length && count < newLines.length && oldLines[count] === newLines[count]) {
    count++
  }
  return count
}

/**
The position of an edit in a file that still has the old_string, such as the
file of an Edit permission before the edit. The position is only known when
old_string occurs exactly once, so that the edit cannot be matched to another
place. Lines that old_string and new_string share at their start are not
changed, so the first changed line is that many lines after the line of the
occurrence.
*/
export const getEditPosition = (fileText: string, oldString: string, newString: string): EditPosition | undefined => {
  if (!oldString) {
    return undefined
  }
  const index = fileText.indexOf(oldString)
  if (index === -1 || fileText.slice(index + 1).includes(oldString)) {
    return undefined
  }
  const occurrenceLine = fileText.slice(0, index).split('\n').length
  const lineNumber = occurrenceLine + countLeadingSharedLines(oldString.split('\n'), newString.split('\n'))
  if (lineNumber === 1) {
    return { lineNumber }
  }
  const contextText = fileText.split('\n')[lineNumber - 2]
  return { contextText, lineNumber }
}
