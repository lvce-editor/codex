import { mentionMenuLimit } from '../MentionMenu/MentionMenu.ts'

// Files whose name starts with the query come first, then the paths that
// start with it, then the other matches. Files of the same rank keep the order
// of the workspace.
const getRank = (path: string, query: string): number => {
  const lowerPath = path.toLowerCase()
  const name = lowerPath.slice(lowerPath.lastIndexOf('/') + 1)
  if (name.startsWith(query)) {
    return 0
  }
  return lowerPath.startsWith(query) ? 1 : 2
}

/**
The workspace files that contain the query, ignoring case. An empty query lists
the first files of the workspace.
*/
export const filterMentionFiles = (files: readonly string[], query: string): readonly string[] => {
  const lowerQuery = query.toLowerCase()
  if (!lowerQuery) {
    return files.slice(0, mentionMenuLimit)
  }
  const matches = files.filter((path) => path.toLowerCase().includes(lowerQuery))
  const ranked = [0, 1, 2].flatMap((rank) => matches.filter((path) => getRank(path, lowerQuery) === rank))
  return ranked.slice(0, mentionMenuLimit)
}
