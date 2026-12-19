import type { PendingPermission } from '../ClaudeTypes/ClaudeTypes.ts'
import type { DiffHunk } from '../GetMultiEditDiff/GetMultiEditDiff.ts'
import { getEditHunk, getMultiEditDiff } from '../GetMultiEditDiff/GetMultiEditDiff.ts'

export interface PermissionDiff {
  readonly added: number
  readonly hunks: readonly DiffHunk[]
  readonly removed: number
}

const getString = (input: Readonly<Record<string, unknown>>, key: string): string => {
  const value = input[key]
  return typeof value === 'string' ? value : ''
}

const countLines = (hunks: readonly DiffHunk[], type: 'added' | 'removed'): number =>
  hunks.reduce((count, hunk) => count + hunk.lines.filter((line) => line.type === type).length, 0)

const toDiff = (hunks: readonly DiffHunk[]): PermissionDiff => ({
  added: countLines(hunks, 'added'),
  hunks,
  removed: countLines(hunks, 'removed'),
})

/**
The change that an edit tool call would make, as hunks. Edit replaces its
old_string, MultiEdit applies each of its edits, Write adds the whole content
of a file and NotebookEdit adds its new source. Other tools make no change to
show.
*/
export const getPermissionDiff = (permission: Readonly<PendingPermission>): PermissionDiff => {
  const { input, toolName } = permission
  switch (toolName) {
    case 'Edit':
      return toDiff([getEditHunk(getString(input, 'old_string'), getString(input, 'new_string'))].filter((hunk) => hunk.lines.length > 0))
    case 'MultiEdit':
      return toDiff(getMultiEditDiff(JSON.stringify(input)).hunks)
    case 'NotebookEdit':
      return toDiff([getEditHunk('', getString(input, 'new_source'))].filter((hunk) => hunk.lines.length > 0))
    case 'Write':
      return toDiff([getEditHunk('', getString(input, 'content'))].filter((hunk) => hunk.lines.length > 0))
    default:
      return toDiff([])
  }
}
