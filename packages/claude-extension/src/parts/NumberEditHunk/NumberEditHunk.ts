import type { EditPosition } from '../ClaudeTypes/ClaudeTypes.ts'
import type { DiffHunk, DiffLine } from '../GetMultiEditDiff/GetMultiEditDiff.ts'

/**
Gives the lines of the hunk of an edit their numbers in the file. Removed lines
are counted from the first changed line before the edit, added lines from the
same line after it, because the lines before the change are the same in both.
The unchanged line above the change is added as a context line, when the
position has its text.
*/
export const numberEditHunk = (hunk: Readonly<DiffHunk>, position: Readonly<EditPosition>): DiffHunk => {
  let removedCount = 0
  let addedCount = 0
  const numbered: DiffLine[] = hunk.lines.map((line): DiffLine => {
    if (line.type === 'removed') {
      return { ...line, lineNumber: position.lineNumber + removedCount++ }
    }
    if (line.type === 'added') {
      return { ...line, lineNumber: position.lineNumber + addedCount++ }
    }
    return line
  })
  if (position.contextText === undefined) {
    return { lines: numbered }
  }
  const context: DiffLine = { lineNumber: position.lineNumber - 1, text: position.contextText, type: 'context' }
  return { lines: [context, ...numbered] }
}
