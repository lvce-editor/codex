export type DiffLineType = 'added' | 'context' | 'header' | 'removed'

// File headers (+++, ---) and hunk headers (@@) are not changes, even though
// they start with + or -.
export const getDiffLineType = (line: string): DiffLineType => {
  if (line.startsWith('+++') || line.startsWith('---') || line.startsWith('@@')) {
    return 'header'
  }
  if (line.startsWith('+')) {
    return 'added'
  }
  if (line.startsWith('-')) {
    return 'removed'
  }
  return 'context'
}
