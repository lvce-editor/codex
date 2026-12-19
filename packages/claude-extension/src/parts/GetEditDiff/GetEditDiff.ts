import type { DiffHunk } from '../GetMultiEditDiff/GetMultiEditDiff.ts'
import { getEditHunk } from '../GetMultiEditDiff/GetMultiEditDiff.ts'
import { parseInput } from '../ParseInput/ParseInput.ts'

export interface EditDiff {
  readonly added: number
  readonly hunks: readonly DiffHunk[]
  readonly removed: number
  // Whether the edit replaced every occurrence of old_string.
  readonly replaceAll: boolean
}

/**
The change of an Edit tool call: the lines of old_string that it removed and
the lines of new_string that it added, without the lines that both share at
their start and end. Input that is still streaming, or that has no
old_string or new_string, gives no diff.
*/
export const getEditDiff = (input: string): EditDiff | undefined => {
  const record = parseInput(input)
  const oldString = record.old_string
  const newString = record.new_string
  if (typeof oldString !== 'string' || typeof newString !== 'string') {
    return undefined
  }
  const hunk = getEditHunk(oldString, newString)
  const hunks = hunk.lines.length > 0 ? [hunk] : []
  return {
    added: hunk.lines.filter((line) => line.type === 'added').length,
    hunks,
    removed: hunk.lines.filter((line) => line.type === 'removed').length,
    replaceAll: record.replace_all === true,
  }
}
