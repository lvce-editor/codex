const filePrefix = 'file://'

const driveLetterPathRegex = /^\/[a-z]:\//i

const driveLetterRegex = /^[a-z]:\//i

const decode = (value: string): string => {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

// A uri or path in one form for comparison, like Lvce Editor turns a file uri
// into the workspace path: file:///C:/a.js becomes c:/a.js, C:\a.js becomes
// c:/a.js and file:///home/a.js becomes /home/a.js. Other uris stay unchanged.
const normalize = (uri: string): string => {
  let path = uri.startsWith(filePrefix) ? decode(uri.slice(filePrefix.length)) : uri
  path = path.replaceAll('\\', '/')
  if (driveLetterPathRegex.test(path)) {
    path = path.slice(1)
  }
  if (driveLetterRegex.test(path)) {
    path = path.charAt(0).toLowerCase() + path.slice(1)
  }
  return path
}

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
  const normalizedRoot = normalize(workspaceFolder)
  const root = normalizedRoot.endsWith('/') ? normalizedRoot.slice(0, -1) : normalizedRoot
  const path = normalize(uri)
  if (!root || !path.startsWith(`${root}/`)) {
    return ''
  }
  const relative = path.slice(root.length + 1)
  return relative.endsWith('/') ? '' : relative
}
