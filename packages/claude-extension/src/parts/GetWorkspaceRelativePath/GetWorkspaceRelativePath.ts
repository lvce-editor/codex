const filePrefix = 'file://'

// A file uri as a path, such as file:///home/a.js as /home/a.js. Other uris
// and paths stay unchanged.
const toPath = (uri: string): string => {
  if (!uri.startsWith(filePrefix)) {
    return uri
  }
  try {
    return decodeURIComponent(uri.slice(filePrefix.length))
  } catch {
    return uri.slice(filePrefix.length)
  }
}

const trimTrailingSeparator = (path: string): string => (path.endsWith('/') || path.endsWith('\\') ? path.slice(0, -1) : path)

/**
The path of a file relative to the workspace folder, such as src/a.js, for the
uri of an editor. Returns an empty string for files outside of the workspace
folder and for editors without a file, such as untitled:///1, because the
Claude CLI cannot read them.
*/
export const getWorkspaceRelativePath = (uri: string, workspaceFolder: string): string => {
  if (!uri || !workspaceFolder) {
    return ''
  }
  const root = trimTrailingSeparator(toPath(workspaceFolder))
  const path = toPath(uri)
  if (!root || !path.startsWith(root)) {
    return ''
  }
  const separator = path.charAt(root.length)
  if (separator !== '/' && separator !== '\\') {
    return ''
  }
  const relative = path.slice(root.length + 1).replaceAll('\\', '/')
  return relative.endsWith('/') ? '' : relative
}
