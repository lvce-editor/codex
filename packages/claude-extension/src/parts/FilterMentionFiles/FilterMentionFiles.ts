import { mentionMenuLimit } from '../MentionMenu/MentionMenu.ts'

// Files whose name starts with the query come first, then the paths that
// start with it, then the other matches. Files of the same rank keep the
// sorted order of the paths.
const getRank = (path: string, query: string): number => {
  const lowerPath = path.toLowerCase()
  const name = lowerPath.slice(lowerPath.lastIndexOf('/') + 1)
  if (name.startsWith(query)) {
    return 0
  }
  return lowerPath.startsWith(query) ? 1 : 2
}

// Code point order, so README.md comes before math.js, as in the VS Code
// Claude Code extension.
const comparePaths = (a: string, b: string): number => {
  if (a < b) {
    return -1
  }
  return a > b ? 1 : 0
}

/**
The workspace files that contain the query, ignoring case. An empty query lists
the first files of the workspace. The files are sorted before the limit is
applied.
*/
export const filterMentionFiles = (files: readonly string[], query: string): readonly string[] => {
  const sorted = files.toSorted(comparePaths)
  const lowerQuery = query.toLowerCase()
  if (!lowerQuery) {
    return sorted.slice(0, mentionMenuLimit)
  }
  const matches = sorted.filter((path) => path.toLowerCase().includes(lowerQuery))
  const ranked = [0, 1, 2].flatMap((rank) => matches.filter((path) => getRank(path, lowerQuery) === rank))
  return ranked.slice(0, mentionMenuLimit)
}
