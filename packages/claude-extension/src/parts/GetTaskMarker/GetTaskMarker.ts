export interface TaskMarker {
  readonly checked: boolean
  readonly text: string
}

const taskMarkerPattern = /^\[([ xX])\](?:\s+|$)/

// Reads a GitHub-style task marker such as `[ ] open` or `[x] done` at the start of a list item.
export const getTaskMarker = (text: string): TaskMarker | undefined => {
  const match = taskMarkerPattern.exec(text)
  if (!match) {
    return undefined
  }
  return { checked: match[1] !== ' ', text: text.slice(match[0].length) }
}
