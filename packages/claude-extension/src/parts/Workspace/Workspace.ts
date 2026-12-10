/**
Where the claude CLI runs for a workspace:

- `local`: a folder on this computer.
- `remote`: a folder on another machine, such as remote-ssh://user@host/path.
  Lvce Editor starts the node process on that machine.
- `unsupported`: a virtual file system, such as memfs://, without a folder that
  the claude CLI could open.
*/
export type WorkspaceKind = 'local' | 'remote' | 'unsupported'

export const schemeRegex = /^([a-z][a-z\d+.-]*):\/\//i

// File systems of Lvce Editor that exist only in the editor or the browser.
export const virtualSchemes: ReadonlySet<string> = new Set([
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
