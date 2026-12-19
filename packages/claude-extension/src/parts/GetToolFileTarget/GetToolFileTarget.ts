import { parseInput } from '../ParseInput/ParseInput.ts'

/**
The file that a file tool call works on, such as the file of a Read or Edit
card, and where in it the card points.
*/
export interface ToolFileTarget {
  // The 1-based line that the card reads from, or 0 for the top of the file.
  readonly line: number
  // The file_path of the tool input, absolute or relative to the workspace.
  readonly path: string
  // The text that the edit wrote. Its line in the file is the edited line; it
  // is empty when the card has no edit.
  readonly searchText: string
}

const fileToolNames: readonly string[] = ['Read', 'Edit', 'MultiEdit', 'Write']

const getString = (record: Readonly<Record<string, unknown>>, key: string): string => {
  const value = record[key]
  return typeof value === 'string' ? value : ''
}

/**
The file of a Read, Edit, MultiEdit or Write card, or undefined for other tools
and for input that has no file_path yet, such as input that is still streaming.
A Read starts at its offset. An Edit or MultiEdit points at its new text.
*/
export const getToolFileTarget = (name: string, input: string): ToolFileTarget | undefined => {
  if (!fileToolNames.includes(name)) {
    return undefined
  }
  const record = parseInput(input)
  const path = getString(record, 'file_path')
  if (!path) {
    return undefined
  }
  if (name === 'Read') {
    const { offset } = record
    const line = typeof offset === 'number' && Number.isSafeInteger(offset) && offset > 0 ? offset : 0
    return { line, path, searchText: '' }
  }
  if (name === 'Edit') {
    return { line: 0, path, searchText: getString(record, 'new_string') }
  }
  if (name === 'MultiEdit') {
    const { edits }: { edits?: unknown } = record
    const first: unknown = Array.isArray(edits) ? edits[0] : undefined
    const searchText = first && typeof first === 'object' ? getString(first as Readonly<Record<string, unknown>>, 'new_string') : ''
    return { line: 0, path, searchText }
  }
  return { line: 0, path, searchText: '' }
}
