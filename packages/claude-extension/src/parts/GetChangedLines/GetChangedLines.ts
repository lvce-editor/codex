import type { ClaudeEntry, ToolBlock } from '../ClaudeTypes/ClaudeTypes.ts'
import { getContentLines } from '../GetContentLines/GetContentLines.ts'
import { getEditDiff } from '../GetEditDiff/GetEditDiff.ts'
import { getMultiEditDiff } from '../GetMultiEditDiff/GetMultiEditDiff.ts'
import { getWriteContent } from '../GetWriteContent/GetWriteContent.ts'
import { parseInput } from '../ParseInput/ParseInput.ts'

/**
The lines that the file edits of a chat added and removed, and the number of
distinct files that they changed.
*/
export interface ChangedLines {
  readonly added: number
  readonly files: number
  readonly removed: number
}

interface ToolChange {
  readonly added: number
  readonly path: string
  readonly removed: number
}

/**
The change of one successful Edit, MultiEdit or Write call, or undefined for
other tools, failed or denied calls and input without a file_path. A Write
counts every line of its content as added: the content of a file that it
overwrites is not known here, so an overwrite can count more than its real
change.
*/
const getToolChange = (block: Readonly<ToolBlock>): ToolChange | undefined => {
  if (block.status !== 'done') {
    return undefined
  }
  const path = parseInput(block.input).file_path
  if (typeof path !== 'string' || !path) {
    return undefined
  }
  switch (block.name) {
    case 'Edit': {
      const diff = getEditDiff(block.input)
      return diff && { added: diff.added, path, removed: diff.removed }
    }
    case 'MultiEdit': {
      const diff = getMultiEditDiff(block.input)
      return { added: diff.added, path, removed: diff.removed }
    }
    case 'Write': {
      const content = getWriteContent(block)
      return content === undefined ? undefined : { added: getContentLines(content).length, path, removed: 0 }
    }
    default:
      return undefined
  }
}

/**
Sums the lines that the successful file edits of the entries added and
removed. A file counts once, however many edits changed it, and only edits
that changed lines count toward the files.
*/
export const getChangedLines = (entries: readonly ClaudeEntry[]): ChangedLines => {
  let added = 0
  let removed = 0
  const files = new Set<string>()
  for (const entry of entries) {
    for (const block of entry.blocks) {
      if (block.type !== 'tool') {
        continue
      }
      const change = getToolChange(block)
      if (!change || (change.added === 0 && change.removed === 0)) {
        continue
      }
      added += change.added
      removed += change.removed
      files.add(change.path)
    }
  }
  return { added, files: files.size, removed }
}

const pluralize = (count: number, singular: string, plural: string): string => (count === 1 ? singular : plural)

/**
The tooltip of the changed lines, such as "Review changes: 1 file, 12 lines
added, 3 lines removed."
*/
export const getChangedLinesTitle = (changes: Readonly<ChangedLines>): string => {
  const fileCount = `${changes.files} ${pluralize(changes.files, 'file', 'files')}`
  const added = `${changes.added} ${pluralize(changes.added, 'line', 'lines')} added`
  const removed = changes.removed > 0 ? `, ${changes.removed} ${pluralize(changes.removed, 'line', 'lines')} removed` : ''
  return `Review changes: ${fileCount}, ${added}${removed}. May miss changes made outside this session.`
}
