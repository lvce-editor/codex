import { parseInput } from '../ParseInput/ParseInput.ts'

export interface DiffLine {
  // The line number in the file, when the position of the edit is known. A
  // removed line has its number before the edit, an added line after it.
  readonly lineNumber?: number
  readonly text: string
  // A context line is unchanged and only shown with the numbered lines of an edit.
  readonly type: 'added' | 'context' | 'removed'
}

// The changed lines of one edit. Context lines that both strings share are
// not part of the hunk.
export interface DiffHunk {
  readonly lines: readonly DiffLine[]
}

export interface MultiEditDiff {
  readonly added: number
  readonly hunks: readonly DiffHunk[]
  readonly removed: number
}

interface EditInput {
  readonly new_string: string
  readonly old_string: string
}

const splitLines = (text: string): readonly string[] => (text === '' ? [] : text.split('\n'))

const isEditInput = (value: unknown): value is EditInput =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as Readonly<Record<string, unknown>>).old_string === 'string' &&
  typeof (value as Readonly<Record<string, unknown>>).new_string === 'string'

/**
Builds the hunk of one edit. Lines at the start and end that both strings
share are skipped, so replacing one line of three shows one removed and one
added line.
*/
export const getEditHunk = (oldString: string, newString: string): DiffHunk => {
  const oldLines = splitLines(oldString)
  const newLines = splitLines(newString)
  let start = 0
  while (start < oldLines.length && start < newLines.length && oldLines[start] === newLines[start]) {
    start++
  }
  let oldEnd = oldLines.length
  let newEnd = newLines.length
  while (oldEnd > start && newEnd > start && oldLines[oldEnd - 1] === newLines[newEnd - 1]) {
    oldEnd--
    newEnd--
  }
  const removed: DiffLine[] = oldLines.slice(start, oldEnd).map((text) => ({ text, type: 'removed' }))
  const added: DiffLine[] = newLines.slice(start, newEnd).map((text) => ({ text, type: 'added' }))
  return { lines: [...removed, ...added] }
}

const getEditHunks = (edits: unknown): readonly DiffHunk[] => {
  if (!Array.isArray(edits)) {
    return []
  }
  return edits
    .filter(isEditInput)
    .map((edit) => getEditHunk(edit.old_string, edit.new_string))
    .filter((hunk) => hunk.lines.length > 0)
}

const countLines = (hunks: readonly DiffHunk[], type: DiffLine['type']): number =>
  hunks.reduce((count, hunk) => count + hunk.lines.filter((line) => line.type === type).length, 0)

/**
Builds one hunk per entry of the edits of a MultiEdit tool call, with the
total number of added and removed lines. Malformed entries and a missing or
empty edits list give no hunks. Input that is still streaming gives no hunks
either.
*/
export const getMultiEditDiff = (input: string): MultiEditDiff => {
  const hunks = getEditHunks(parseInput(input).edits)
  return { added: countLines(hunks, 'added'), hunks, removed: countLines(hunks, 'removed') }
}
