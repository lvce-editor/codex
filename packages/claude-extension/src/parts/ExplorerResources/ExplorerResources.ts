// The Explorer passes only the uri of the clicked file or folder to the
// command of a context menu entry. Its menu provider receives whether it is a
// folder just before, so remember that for the command.

const maxEntries = 20

const directories = new Map<string, boolean>()

export const rememberExplorerResource = (uri: string, isDirectory: boolean): void => {
  directories.delete(uri)
  directories.set(uri, isDirectory)
  if (directories.size <= maxEntries) {
    return
  }
  const [oldest] = directories.keys()
  directories.delete(oldest)
}

/**
Whether the Explorer reported the uri as a folder; false for unknown uris.
*/
export const isExplorerDirectory = (uri: string): boolean => directories.get(uri) === true

export const resetExplorerResources = (): void => {
  directories.clear()
}
