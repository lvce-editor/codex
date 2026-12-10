/**
Where the claude CLI runs for a workspace:

- `local`: a folder on this computer.
- `remote`: a folder on another machine, such as remote-ssh://user@host/path.
  Lvce Editor starts the node process on that machine.
- `unsupported`: a virtual file system, such as memfs://, without a folder that
  the claude CLI could open.
*/
export type WorkspaceKind = 'local' | 'remote' | 'unsupported'

const schemeRegex = /^([a-z][a-z\d+.-]*):\/\//i

// File systems of Lvce Editor that exist only in the editor or the browser.
const virtualSchemes: ReadonlySet<string> = new Set([
  'app',
  'data',
  'debug',
  'extension-host',
  'fetch',
  'html',
  'http',
  'https',
  'live-component-state',
  'memfs',
  'web',
])

/**
The lowercase scheme of a workspace uri, or an empty string for a path.
*/
export const getWorkspaceScheme = (uri: string): string => {
  const match = schemeRegex.exec(uri)
  return match ? match[1].toLowerCase() : ''
}

export const getWorkspaceKind = (uri: string): WorkspaceKind => {
  const scheme = getWorkspaceScheme(uri)
  if (!scheme || scheme === 'file') {
    return 'local'
  }
  if (virtualSchemes.has(scheme)) {
    return 'unsupported'
  }
  return 'remote'
}

/**
The host of a remote workspace, for example "example.com" for
remote-ssh://user@example.com/home/user.
*/
export const getWorkspaceHost = (uri: string): string => {
  try {
    return new URL(uri).hostname
  } catch {
    return ''
  }
}

export const unsupportedWorkspaceCode = 'CLAUDE_UNSUPPORTED_WORKSPACE'

/**
Thrown instead of starting the node process for a virtual workspace.
*/
export class UnsupportedWorkspaceError extends Error {
  readonly code = unsupportedWorkspaceCode
  readonly scheme: string

  constructor(scheme: string) {
    super(`Claude Code does not support ${scheme}:// workspaces`)
    this.name = 'UnsupportedWorkspaceError'
    this.scheme = scheme
  }
}
